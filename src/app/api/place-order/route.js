import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { db } from '@/lib/firebaseAdmin';
import { sendSMS } from '@/lib/sms';
import { checkRateLimit } from '@/lib/rateLimit';
import {
  verifyPaystackTransaction,
  computeServerCartTotal,
  normalizeRefKey,
  internalPushHeaders,
  escapeHtml,
  assertSafeDocId,
} from '@/lib/security';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function POST(request) {
  const limited = checkRateLimit(request, { key: 'place-order', limit: 10, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await request.json();
    const { 
      customerName, 
      customerEmail, 
      customerPhone, 
      deliveryAddress,
      deliveryType,
      cartItems, 
      promoId, 
      promoCode,
      paymentMethod,
      paystackReference,
      exhibitionId,
      exhibitionName,
      exhibitionSlug
    } = body;

    if (!customerName || typeof customerName !== 'string' || !Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Customer name and at least one cart item are required.' },
        { status: 400 }
      );
    }

    if (promoId && !assertSafeDocId(promoId, 'promoId').ok) {
      return NextResponse.json({ success: false, message: 'Invalid promoId format.' }, { status: 400 });
    }
    if (exhibitionId && !assertSafeDocId(exhibitionId, 'exhibitionId').ok) {
      return NextResponse.json({ success: false, message: 'Invalid exhibitionId format.' }, { status: 400 });
    }

    // 0A. Recompute authoritative subtotal & discount server-side from Firestore catalog
    const pricing = await computeServerCartTotal(db, cartItems, promoId, exhibitionId);
    if (!pricing.ok) {
      return NextResponse.json({ success: false, message: pricing.error }, { status: 400 });
    }
    const subtotal = pricing.serverSubtotal;
    const discountAmount = pricing.serverDiscount;
    const expectedPayable = pricing.serverTotal;

    // 0B. Verify Paystack payment server-to-server (NEVER trust client paymentStatus)
    if (!paystackReference) {
      return NextResponse.json(
        { success: false, message: 'A verified Paystack payment reference is required to place an order.' },
        { status: 400 }
      );
    }

    const paystackCheck = await verifyPaystackTransaction(paystackReference);
    if (!paystackCheck.ok) {
      return NextResponse.json(
        { success: false, message: paystackCheck.error },
        { status: paystackCheck.status || 400 }
      );
    }

    if (expectedPayable > 0 && paystackCheck.amountGhs + 0.01 < expectedPayable) {
      return NextResponse.json(
        { success: false, message: `Verified payment (GHS ${paystackCheck.amountGhs.toFixed(2)}) is less than order total (GHS ${expectedPayable.toFixed(2)}).` },
        { status: 400 }
      );
    }

    const finalPaidAmount = paystackCheck.amountGhs;
    const verifiedPaymentStatus = 'paid';
    const refKey = normalizeRefKey(paystackReference);

    const orderDate = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const orderNumber = `THP-${Date.now().toString(36).toUpperCase()}`;

    // 1. Write order details to Firestore with atomic anti-replay reference lock
    if (db) {
      try {
        // First check if the store is open
        const storeSnap = await db.collection('store_settings').doc('main').get();
        if (storeSnap.exists) {
          const storeData = storeSnap.data();
          if (storeData.isStoreOpen === false && deliveryType !== 'booth_pickup') {
            return NextResponse.json({ 
              success: false, 
              message: 'We are currently not accepting online orders at this time. Please check back later!' 
            }, { status: 400 });
          }
        }

        await db.runTransaction(async (transaction) => {
          // Anti-replay lock: ensure this Paystack reference has not already been used
          const paymentRefDoc = db.collection('payment_references').doc(refKey);
          const refSnap = await transaction.get(paymentRefDoc);
          if (refSnap.exists) {
            throw new Error('This payment reference has already been used for an order.');
          }

          // If a promo was applied, update its usesCount
          if (promoId) {
            const promoRef = db.collection('promos').doc(promoId);
            const promoSnap = await transaction.get(promoRef);
            if (promoSnap.exists) {
              const promoData = promoSnap.data();
              const now = new Date();
              if (promoData.isActive !== true) throw new Error('Promo code is no longer active.');
              if (promoData.maxUses > 0 && (promoData.usesCount || 0) >= promoData.maxUses) throw new Error('Promo code usage limit has been reached.');
              if (promoData.validUntil && new Date(promoData.validUntil) < now) throw new Error('Promo code has expired.');

              const currentUses = promoData.usesCount || 0;
              transaction.update(promoRef, { usesCount: currentUses + 1 });
            }
          }

          const paidAmount = finalPaidAmount;

          // If this is an exhibition purchase, atomically increment the exhibition's sales total
          if (exhibitionId) {
            try {
              const exRef = db.collection('exhibitions').doc(exhibitionId);
              const exSnap = await transaction.get(exRef);
              if (exSnap.exists) {
                const curSales = Number(exSnap.data().sales_total) || 0;
                transaction.update(exRef, { sales_total: curSales + paidAmount });
              }
            } catch (exErr) {
              console.warn('[Place Order] Could not update exhibition sales_total:', exErr.message);
            }
          }

          const orderRef = db.collection('orders').doc(orderNumber);
          transaction.set(orderRef, {
            orderId: orderNumber,
            order_number: orderNumber,
            customerName: String(customerName).trim(),
            customerEmail: customerEmail ? customerEmail.toLowerCase().trim() : '',
            email: customerEmail ? customerEmail.toLowerCase().trim() : '',
            customerPhone: customerPhone || '',
            phone: customerPhone || '',
            deliveryAddress: deliveryAddress || '',
            deliveryType: deliveryType || 'delivery',
            orderType: deliveryType || 'delivery', // dashboard uses orderType
            exhibitionId: exhibitionId || null,
            exhibitionName: exhibitionName || null,
            exhibitionSlug: exhibitionSlug || null,
            cartItems: cartItems || [],
            items: (cartItems || []).map(item => ({
              id: item.id,
              name: item.name,
              quantity: Number(item.quantity) || 1,
              price: Number(item.price) || 0
            })),
            subtotal: subtotal,
            deliveryFee: 0, 
            discountAmount: discountAmount,
            discount: discountAmount,
            totalAmount: paidAmount,
            // Delivery orders need a fee quoted; pickup orders go straight to confirmed
            status: (deliveryType === 'pickup' || deliveryType === 'booth_pickup') ? 'confirmed' : 'PENDING_DELIVERY_COST',
            channel: deliveryType === 'booth_pickup' ? 'booth_qr' : 'website',
            promoCode: promoCode || null,
            placed_at: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            paymentMethod: paymentMethod || 'Paystack',
            paymentStatus: verifiedPaymentStatus,
            paystackReference: paystackReference,
            receipt_sent: (deliveryType === 'pickup' || deliveryType === 'booth_pickup'),
            receiptSent: (deliveryType === 'pickup' || deliveryType === 'booth_pickup'),
          });

          transaction.set(paymentRefDoc, {
            reference: paystackReference,
            targetId: orderNumber,
            amountPaid: paidAmount,
            currency: paystackCheck.currency,
            source: 'storefront_place_order',
            recordedAt: new Date().toISOString(),
          });

          // Write dashboard notification document
          const notificationRef = db.collection('notifications').doc();
          transaction.set(notificationRef, {
            title: deliveryType === 'booth_pickup' ? '🎪 New Exhibition Booth Order!' : 'New Order Received',
            message: `New order ${orderNumber} placed by ${customerName} (GHS ${paidAmount.toFixed(2)})${exhibitionName ? ` at ${exhibitionName}` : ''}`,
            time: new Date().toISOString(),
            unread: true,
            link: '/orders'
          });
        });

        // Trigger real-time background push notifications via inventory broadcaster
        try {
          const paidAmount = finalPaidAmount;
          await fetch('https://inventory.thehoneypalaceafrica.com/api/send-push-notification', {
            method: 'POST',
            headers: internalPushHeaders(),
            body: JSON.stringify({
              title: '🛒 New Order Received!',
              body: `Order #${orderNumber} placed by ${customerName} • Total: ₵${paidAmount.toFixed(2)}`,
              url: '/orders',
              orderId: orderNumber
            })
          });
        } catch (pushErr) {
          console.error("Failed to trigger background push notification:", pushErr.message);
        }
      } catch (dbErr) {
        console.error("Failed to save order request to Firestore:", dbErr);
        const status = dbErr.message?.includes('already been used') ? 409 : 400;
        return NextResponse.json({ success: false, message: dbErr.message }, { status });
      }
    }

    // 2. Send order request notification email to ADMIN
    const itemRowsHtmlAdmin = (cartItems || [])
      .map(
        (item) => `
        <tr>
          <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0;">${escapeHtml(item.name)}</td>
          <td style="font-size:14px; color:#6b7178; padding:12px 0 0 0; text-align:center;">${Number(item.quantity) || 1}</td>
          <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0; text-align:right;">₵${((Number(item.price) || 0) * (Number(item.quantity) || 1)).toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    const discountRowHtmlAdmin = discountAmount > 0 
      ? `
        <tr>
          <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0;">Discount Applied</td>
          <td style="font-size:14px; color:#6b7178; padding:12px 0 0 0; text-align:center;">&mdash;</td>
          <td style="font-size:14px; color:#c2410c; padding:12px 0 0 0; text-align:right;">-₵${discountAmount.toFixed(2)}</td>
        </tr>
      `
      : '';

    const paidAmount = Number(subtotal) - (Number(discountAmount) || 0);

    const adminNotificationHtml = `
<!DOCTYPE html>
<html lang="en">
<head>

<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<style>
  :root { color-scheme: light; }
  @media (prefers-color-scheme: dark) {
    body, table, td, p, a, span { color-scheme: light !important; }
  }
</style>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>New Order Received</title>
</head>
<body style="margin:0; padding:0; background-color:#e9eaec; font-family:'Helvetica Neue', Helvetica, Arial, sans-serif;">

<!-- Preheader (hidden preview text in inbox) -->
<div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent; height:0; width:0;">
  New order ${orderNumber} &mdash; ₵${paidAmount.toFixed(2)} from ${customerName}. ${cartItems ? cartItems.length : 0} items awaiting fulfillment.
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#e9eaec; padding:32px 0;">
  <tr>
    <td align="center">
      <table role="presentation" width="380" cellpadding="0" cellspacing="0" style="max-width:380px; background-color:#ffffff; border-radius:6px; overflow:hidden;">

        <!-- Logo -->
        <tr>
          <td align="center" style="padding:28px 24px 20px 24px;">
            <img src="https://thehoneypalaceafrica.com/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png" alt="The Honey Palace" width="141" height="50" style="display: block; margin: 0 auto; width: 141px; height: 50px; border: none;" />
          </td>
        </tr>

        <!-- Dark hero -->
        <tr>
          <td style="background-color:#0a0803; padding:34px 24px 38px 24px;" align="center">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="width:58px; height:58px; border-radius:50%; border:2px solid rgba(255,255,255,0.45); text-align:center; vertical-align:middle; background-color:rgba(255,255,255,0.15);" align="center">
                  <span style="font-size:28px; line-height:58px; color:#ffffff; font-weight:bold; font-family:'Segoe UI',Arial,sans-serif;">✓</span>
                </td>
              </tr>
            </table>

            <!-- Gold status pill -->
            <div style="display:inline-block; margin-top:18px; padding:5px 12px; background-color:#ffa200; border-radius:20px; font-size:10px; font-weight:700; color:#000000; letter-spacing:1.2px;">
              ${deliveryType === 'pickup' ? 'NEW PICKUP ORDER' : 'ACTION REQUIRED (DELIVERY FEE)'}
            </div>

            <p style="color:#c9cfcb; font-size:14px; margin:16px 0 6px 0;">New order received</p>
            <p style="color:#ffffff; font-size:44px; font-weight:700; margin:0 0 14px 0;">₵${paidAmount.toFixed(2)}</p>
            <p style="color:#a9b0ac; font-size:13px; line-height:1.5; margin:0;">
              Order <span style="color:#ffa200; font-weight:600;">#${orderNumber}</span> is paid and awaiting ${deliveryType === 'pickup' ? 'pickup' : 'delivery fee calculation'}.
            </p>
          </td>
        </tr>

        <!-- Perforation -->
        <tr>
          <td style="padding:0; line-height:0; font-size:0; background-color:#ffffff;">
            <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAvgAAAAUCAIAAAB3Wd5kAAAA3UlEQVR4nO3aMQrCUBBFUROstdRO978qS1tXEIuAdgOS+SqPcxq7ycXqETIdLqcdAECi+dcBAACjGDoAQCxDBwCIZegAALH268/jdt9y5Xg9d8S86anpqemp6anpqemp6al9v2fe/tSWC73X9Iy+0HtNz+gLvdf0jL7Qe03P6Au91/S0X5iWZdn41JeW3df4n+qp6anpqemp6anpqempfdTjGx0AIJahAwDEMnQAgFid3+gAAPwVb3QAgFiGDgAQy9ABAGIZOgBALEMHAIhl6AAAsQwdACCWoQMAxHoCY/q6zZhJLo8AAAAASUVORK5CYII=" width="380" alt="" style="display:block; width:100%; height:auto; border:0;">
          </td>
        </tr>

        <!-- Order meta -->
        <tr>
          <td style="padding:22px 28px 4px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:6px;">Order ID:</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:6px; text-align:right;">Placed:</td>
              </tr>
              <tr>
                <td style="font-size:14px; color:#1a1a1a; font-weight:600;">${orderNumber}</td>
                <td style="font-size:14px; color:#1a1a1a; font-weight:600; text-align:right;">${orderDate}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Customer block -->
        <tr>
          <td style="padding:18px 28px 0 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f7f8f9; border-radius:6px;">
              <tr>
                <td style="padding:14px 16px;">
                  <div style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:7px;">Customer (${deliveryType.toUpperCase()})</div>
                  <div style="font-size:14px; color:#1a1a1a; font-weight:600; margin-bottom:4px;">${customerName} - ${customerPhone || 'No Phone'}</div>
                  <div style="font-size:13px; color:#6b7178; line-height:1.45;">
                    ${deliveryAddress.replace(/\n/g, '<br>')}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Items -->
        <tr>
          <td style="padding:22px 28px 8px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef;">Item</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef; text-align:center;">Qty</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef; text-align:right;">Amount</td>
              </tr>

              ${itemRowsHtmlAdmin}
              ${discountRowHtmlAdmin}

              <tr>
                <td style="border-top:1px solid #eceeef; padding-top:14px; font-size:14px; color:#1a1a1a; font-weight:700;">Order Total</td>
                <td style="border-top:1px solid #eceeef; padding-top:14px;"></td>
                <td style="border-top:1px solid #eceeef; padding-top:14px; font-size:14px; color:#1a1a1a; font-weight:700; text-align:right;">₵${paidAmount.toFixed(2)}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- CTAs -->
        <tr>
          <td align="center" style="padding:24px 28px 10px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td align="center" style="background-color:#ffa200; border-radius:6px;">
                  <a href="https://inventory.thehoneypalaceafrica.com/orders" style="display:block; padding:14px 24px; color:#000000; font-size:14px; font-weight:700; text-decoration:none;">Fulfill This Order</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:0 28px 28px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td align="center" style="background-color:#ffffff; border:1px solid #d9dcdf; border-radius:6px;">
                  <a href="https://inventory.thehoneypalaceafrica.com" style="display:block; padding:13px 24px; color:#1a1a1a; font-size:14px; font-weight:600; text-decoration:none;">View in Dashboard</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color:#f4f5f6; padding:26px 24px; text-align:center;">
            <p style="font-size:11px; color:#b0b5bb; margin:0 0 6px 0;">&copy; ${new Date().getFullYear()} The Honey Palace Africa. All rights reserved.</p>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
`;

    try {
      await resend.emails.send({
        from: 'THP Orders <purchases@thehoneypalaceafrica.com>',
        to: [process.env.ADMIN_EMAIL || 'purchases@thehoneypalaceafrica.com'],
        subject: `⚠️ Action Required: New Order Request #${orderNumber}`,
        html: adminNotificationHtml
      });
    } catch (e) {
      console.error('Failed to send admin email', e);
    }

    // 3. Send acknowledgment to Customer
    const customerAckHtml = deliveryType === 'pickup' ? `
      <div style="font-family:'Segoe UI',Arial,sans-serif; max-width:600px; margin:0 auto; background:#ffffff; color:#333;">
        <div style="padding:24px; text-align:center;">
          <h2 style="color:#0a5c36;">Order Confirmed!</h2>
          <p>Hi ${customerName},</p>
          <p>Thank you for shopping at The Honey Palace. We have received your payment of GHS ${(Number(subtotal) - (Number(discountAmount) || 0)).toFixed(2)} and your order (<strong>#${orderNumber}</strong>) is confirmed.</p>
          <p>Your items will be prepared for <strong>Self Pickup</strong> at our Amrahia Warehouse. We will notify you as soon as your order is ready for collection.</p>
          <hr style="border:none; border-top:1px solid #eee; margin:20px 0;" />
          <h3 style="color:#d07b00; text-align:left;">Order Details:</h3>
          <ul style="padding-left:20px; text-align:left;">
            ${(cartItems || []).map((item) => `<li><strong>${item.quantity}x</strong> ${item.name} — GHS ${(item.price * item.quantity).toFixed(2)}</li>`).join('')}
          </ul>
          <p style="text-align:left; font-weight:bold;">Total Paid: GHS ${(Number(subtotal) - (Number(discountAmount) || 0)).toFixed(2)}</p>
          <p>Thank you for your business!</p>
        </div>
      </div>
    ` : `
      <div style="font-family:'Segoe UI',Arial,sans-serif; max-width:600px; margin:0 auto; background:#ffffff; color:#333;">
        <div style="padding:24px; text-align:center;">
          <h2 style="color:#0a5c36;">Order Request Received!</h2>
          <p>Hi ${customerName},</p>
          <p>Thank you for shopping at The Honey Palace. We have received your product payment and your order request (<strong>#${orderNumber}</strong>).</p>
          <p>We are currently calculating the best delivery rate for your location. You will receive an SMS and Email shortly with your final invoice and payment link for the delivery fee.</p>
          <p>Thank you for your patience!</p>
        </div>
      </div>
    `;

    try {
      await resend.emails.send({
        from: 'The Honey Palace <purchases@thehoneypalaceafrica.com>',
        to: [customerEmail],
        subject: deliveryType === 'pickup' ? `Order Confirmed! Receipt #${orderNumber}` : `Order Request Received #${orderNumber}`,
        html: customerAckHtml
      });
    } catch (e) {
      console.error('Failed to send customer email', e);
    }

    if (customerPhone && (deliveryType === 'pickup' || deliveryType === 'booth_pickup')) {
      try {
        const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || 'https://thehoneypalaceafrica.com';
        const receiptLink = `${shopUrl}/receipt/${orderNumber}`;
        const itemsSummary = (cartItems || []).map(i => `${i.quantity}x ${i.name}`).join(', ');

        let smsContent = '';
        if (deliveryType === 'booth_pickup') {
          smsContent = `The Honey Palace Receipt\nTotal: GHS ${finalPaidAmount.toFixed(2)}\nItems: ${itemsSummary}\nOrder: #${orderNumber}\nView & Download PDF Receipt: ${receiptLink}\nShow this receipt at our booth to collect your honey. Thank you!`;
        } else {
          smsContent = `The Honey Palace Receipt\nTotal: GHS ${finalPaidAmount.toFixed(2)}\nItems: ${itemsSummary}\nOrder: #${orderNumber}\nView & Download PDF Receipt: ${receiptLink}\nThank you for choosing The Honey Palace!`;
        }
        await sendSMS(customerPhone, smsContent);
        console.log(`[Place Order] Sent SMS receipt to ${customerPhone} for ${orderNumber}`);
      } catch (smsErr) {
        console.error("SMS notification dispatch failed:", smsErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Order request submitted successfully.',
      orderNumber,
    });
  } catch (error) {
    console.error('place-order API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error.' },
      { status: 500 }
    );
  }
}
