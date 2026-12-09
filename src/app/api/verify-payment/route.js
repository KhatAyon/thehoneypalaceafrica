import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { db } from '@/lib/firebaseAdmin';
import { sendSMS } from '@/lib/sms';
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
  try {
    const body = await request.json();
    const { reference, customerName, customerEmail, customerPhone, cartItems, totalAmount, promoId, promoCode } = body;

    if (promoId && !assertSafeDocId(promoId, 'promoId').ok) {
      return NextResponse.json({ success: false, message: 'Invalid promoId format.' }, { status: 400 });
    }

    // ====================================================================
    // STEP 1: Verify the Paystack transaction server-to-server + server pricing
    // ====================================================================
    const paystackCheck = await verifyPaystackTransaction(reference);
    if (!paystackCheck.ok) {
      return NextResponse.json(
        { success: false, message: paystackCheck.error },
        { status: paystackCheck.status || 400 }
      );
    }

    const paidAmount = paystackCheck.amountGhs;
    if (Array.isArray(cartItems) && cartItems.length > 0) {
      const pricing = await computeServerCartTotal(db, cartItems, promoId);
      if (!pricing.ok) {
        return NextResponse.json({ success: false, message: pricing.error }, { status: 400 });
      }
      if (pricing.serverTotal > 0 && paidAmount + 0.01 < pricing.serverTotal) {
        return NextResponse.json(
          { success: false, message: 'Verified payment amount does not match cart total.' },
          { status: 400 }
        );
      }
    }

    const refKey = normalizeRefKey(reference);
    const orderDate = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const orderNumber = `THP-${Date.now().toString(36).toUpperCase()}`;

    let savedToFirestore = false;

    // 1. Write order details to Firestore inside transaction with anti-replay lock
    if (db) {
      try {
        await db.runTransaction(async (transaction) => {
          const paymentRefDoc = db.collection('payment_references').doc(refKey);
          const refSnap = await transaction.get(paymentRefDoc);
          if (refSnap.exists) {
            throw new Error('REPLAY_CONFLICT');
          }

          // If a promo was applied, update its usesCount first (reads must be before writes)
          if (promoId) {
            const promoRef = db.collection('promos').doc(promoId);
            const promoSnap = await transaction.get(promoRef);
            if (promoSnap.exists) {
              const promoData = promoSnap.data();
              // Safety validation checks
              const now = new Date();
              if (promoData.isActive !== true) {
                throw new Error('Promo code is no longer active.');
              }
              if (promoData.maxUses > 0 && (promoData.usesCount || 0) >= promoData.maxUses) {
                throw new Error('Promo code usage limit has been reached.');
              }
              if (promoData.validUntil && new Date(promoData.validUntil) < now) {
                throw new Error('Promo code has expired.');
              }

              const currentUses = promoData.usesCount || 0;
              transaction.update(promoRef, { usesCount: currentUses + 1 });
            }
          }

          // Write order details
          const orderRef = db.collection('orders').doc(orderNumber);
          transaction.set(orderRef, {
            orderId: orderNumber,
            reference: reference,
            customerName: customerName,
            customerEmail: (customerEmail || '').toLowerCase(),
            customerPhone: customerPhone || '',
            deliveryAddress: body.deliveryAddress || '',
            cartItems: cartItems || [],
            subtotal: body.subtotal || (totalAmount - (body.deliveryFee || 0)),
            deliveryFee: body.deliveryFee || 0,
            discountAmount: body.discountAmount || 0,
            totalAmount: paidAmount,
            status: 'paid',
            promoCode: promoCode || null,
            createdAt: new Date().toISOString(),
          });

          transaction.set(paymentRefDoc, {
            reference,
            targetId: orderNumber,
            amountPaid: paidAmount,
            currency: paystackCheck.currency,
            source: 'storefront_verify_payment',
            recordedAt: new Date().toISOString(),
          });

          // Write dashboard notification document for payment
          const notificationRef = db.collection('notifications').doc();
          transaction.set(notificationRef, {
            title: 'Payment Received',
            message: `Payment of GHS ${paidAmount.toFixed(2)} verified for Order ${orderNumber} (${customerName})`,
            time: new Date().toISOString(),
            unread: true,
            link: '/orders'
          });
        });
        savedToFirestore = true;

        // Trigger real-time background push notifications via inventory broadcaster
        try {
          await fetch('https://inventory.thehoneypalaceafrica.com/api/send-push-notification', {
            method: 'POST',
            headers: internalPushHeaders(),
            body: JSON.stringify({
              title: '💰 Payment Received',
              body: `Payment of ₵${paidAmount.toFixed(2)} verified for Order ${orderNumber} (${customerName})`,
              url: '/orders',
              orderId: orderNumber
            })
          });
        } catch (pushErr) {
          console.error("Failed to trigger payment verification push notification:", pushErr.message);
        }
      } catch (dbErr) {
        if (dbErr.message === 'REPLAY_CONFLICT') {
          return NextResponse.json(
            { success: false, message: 'This payment reference has already been processed.' },
            { status: 409 }
          );
        }
        console.error("Failed to save order details to Firestore in transaction:", dbErr);
      }
    }

    // 2. Securely forward order details to Google Sheets
    let savedToSheets = false;
    const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
    if (scriptUrl) {
      try {
        const itemsSummary = (cartItems || [])
          .map((item) => `${item.quantity}x ${item.name}`)
          .join(', ');

        const response = await fetch(scriptUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'order',
            orderId: orderNumber,
            name: customerName,
            email: customerEmail,
            amount: `₵${paidAmount.toFixed(2)}`,
            reference: reference,
            items: itemsSummary,
          }),
        });
        if (response.ok) {
          savedToSheets = true;
        }
      } catch (err) {
        console.error("Failed to forward order details to Google Sheet:", err);
      }
    }

    // ====================================================================
    // STEP 2: Build the item rows HTML for the receipt
    // ====================================================================
    const itemRowsHtml = (cartItems || [])
      .map(
        (item) => `
        <tr>
          <td style="padding:16px 0; border-bottom:1px solid #f4f4f5; color:#141006; font-family: 'Segoe UI', Arial, sans-serif;">${escapeHtml(item.name)} <span style="color:#888;">x${Number(item.quantity) || 1}</span></td>
          <td align="right" style="padding:16px 0; border-bottom:1px solid #f4f4f5; color:#141006; text-align:right; font-weight:600; font-family: 'Segoe UI', Arial, sans-serif;">₵${((Number(item.price) || 0) * (Number(item.quantity) || 1)).toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    // ====================================================================
    // STEP 3: Send beautiful HTML receipt to CUSTOMER
    // ====================================================================
    const customerReceiptHtml = `
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f4f4f5; width: 100%; font-family: 'Segoe UI', Arial, sans-serif;">
        <tr>
          <td align="center" style="padding: 20px 10px;">
            <!-- Card Container Table -->
            <table align="center" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: 600px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px; border-collapse: separate; border-spacing: 0; mso-table-lspace: 0pt; mso-table-rspace: 0pt; box-shadow: 0 4px 20px rgba(0,0,0,0.05); text-align: left;">
              <!-- Header -->
              <tr>
                <td align="center" style="padding: 24px; background-color: #ffffff; border-top-left-radius: 16px; border-top-right-radius: 16px;">
                  <img src="https://thehoneypalaceafrica.com/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png" alt="The Honey Palace" width="141" height="50" style="display: block; margin: 0 auto; width: 141px; height: 50px; border: none;" />
                </td>
              </tr>

              <!-- Hero Section -->
              <tr>
                <td align="center" style="background-color: #141006; padding: 50px 20px; color: #ffffff;">
                  <div style="margin-bottom: 20px; text-align: center;">
                    <img src="https://raw.githubusercontent.com/khatayondev/thehoneypalaceafrica/main/public/assets/success-check.png" alt="✓" width="54" height="54" style="display: block; margin: 0 auto; width: 54px; height: 54px; border: none;" />
                  </div>
                  <p style="margin: 0 0 12px 0; font-size: 16px; color: #ffa200; font-weight: 600; letter-spacing: 0.5px; font-family: 'Segoe UI', Arial, sans-serif;">RECEIPT</p>
                  <h1 style="margin: 0 0 16px 0; font-size: 46px; font-weight: 700; color: #ffffff; line-height: 1.1; font-family: 'Segoe UI', Arial, sans-serif;">₵${paidAmount.toFixed(2)}</h1>
                  <p style="margin: 0; font-size: 13px; color: #acacac; max-width: 400px; display: inline-block; line-height: 1.6; font-family: 'Segoe UI', Arial, sans-serif;">Thank you for your purchase, <strong style="color: #ffa200;">${customerName}</strong>. Your premium honey package processing has begun.</p>
                </td>
              </tr>

              <!-- Inverted Scalloped/Wavy Ticket Edge -->
              <tr>
                <td style="background-color: #ffffff; line-height: 0; font-size: 0; padding: 0; margin: 0;">
                  <img src="https://raw.githubusercontent.com/khatayondev/thehoneypalaceafrica/main/public/assets/scallop-border.png" alt="" width="600" style="display: block; width: 100%; max-width: 600px; height: auto; border: none; margin: 0; padding: 0;" />
                </td>
              </tr>

              <!-- Details Section -->
              <tr>
                <td style="background-color: #ffffff; padding: 40px 30px;">
                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="font-size: 13px; margin-bottom: 20px;">
                    <tr>
                      <td style="color: #888888; padding-bottom: 6px; font-family: 'Segoe UI', Arial, sans-serif;">Order Ref:</td>
                      <td align="right" style="color: #888888; padding-bottom: 6px; font-family: 'Segoe UI', Arial, sans-serif;">Date:</td>
                    </tr>
                    <tr>
                      <td style="color: #141006; font-weight: 700; font-size: 15px; font-family: 'Segoe UI', Arial, sans-serif;">${orderNumber}</td>
                      <td align="right" style="color: #141006; font-weight: 700; font-size: 15px; font-family: 'Segoe UI', Arial, sans-serif;">${orderDate}</td>
                    </tr>
                  </table>

                  <hr style="border: none; border-top: 1px solid #eeeeee; margin: 0 0 30px 0;" />

                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="font-size: 14px; margin-bottom: 30px; border-collapse: collapse;">
                    <thead>
                      <tr>
                        <th align="left" style="color: #888888; font-size: 12px; text-transform: uppercase; padding-bottom: 12px; border-bottom: 1px solid #eeeeee; font-weight: 600; letter-spacing: 0.5px; font-family: 'Segoe UI', Arial, sans-serif;">Requested Item</th>
                        <th align="right" style="color: #888888; font-size: 12px; text-transform: uppercase; padding-bottom: 12px; border-bottom: 1px solid #eeeeee; font-weight: 600; letter-spacing: 0.5px; font-family: 'Segoe UI', Arial, sans-serif;">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemRowsHtml}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td style="padding-top: 20px; font-weight: 700; color: #141006; font-size: 15px; font-family: 'Segoe UI', Arial, sans-serif;">Total Paid</td>
                        <td align="right" style="padding-top: 20px; font-weight: 700; color: #141006; font-size: 15px; text-align: right; font-family: 'Segoe UI', Arial, sans-serif;">₵${paidAmount.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>

                  <table cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td align="center" style="padding-top: 20px;">
                        <a href="https://thehoneypalaceafrica.com/shop" style="display: inline-block; background-color: #ffa200; color: #141006; text-decoration: none; padding: 16px 32px; border-radius: 6px; font-weight: 700; font-size: 15px; font-family: 'Segoe UI', Arial, sans-serif;">Continue Shopping</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td align="center" style="background-color: #f9fafb; padding: 30px; border-top: 1px solid #eeeeee; border-bottom-left-radius: 16px; border-bottom-right-radius: 16px;">
                  <p style="margin: 0 0 10px 0; font-size: 12px; color: #888888; font-family: 'Segoe UI', Arial, sans-serif;">© ${new Date().getFullYear()} The Honey Palace Africa Ltd. All rights reserved.</p>
                  <p style="margin: 0; font-size: 12px; color: #888888; font-family: 'Segoe UI', Arial, sans-serif;">Inside Greenfield Estate, Amrahia - Accra, Ghana</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;

    await resend.emails.send({
      from: 'The Honey Palace <purchases@thehoneypalaceafrica.com>',
      to: [customerEmail],
      subject: `Order Confirmed! Receipt #${orderNumber} — The Honey Palace Africa`,
      html: customerReceiptHtml
    });

    // ====================================================================
    // STEP 3.5: Send SMS confirmation receipt to CUSTOMER
    // ====================================================================
    if (customerPhone) {
      try {
        const smsContent = `Hi ${customerName}, thank you for shopping at The Honey Palace! Your payment of GHS ${paidAmount.toFixed(2)} was received successfully. Order Ref: ${orderNumber}. We are preparing it for delivery.`;
        await sendSMS(customerPhone, smsContent);
      } catch (smsErr) {
        console.error("SMS notification dispatch failed:", smsErr);
      }
    }

    // Mark receipt_sent: true on order document to prevent duplicate dispatch from webhooks
    try {
      await orderRef.update({ receipt_sent: true });
    } catch (e) {
      console.warn("Failed to set receipt_sent on order document:", e.message);
    }

    // ====================================================================
    // STEP 4: Send order notification email to ADMIN
    // ====================================================================
    // ====================================================================
    // STEP 4: Send order notification email to ADMIN
    // ====================================================================
    const deliveryAddress = body.deliveryAddress || 'Local pickup or delivery';
    const deliveryFee = body.deliveryFee || 0;
    const discountAmount = body.discountAmount || 0;

    const paymentChannel = verifyData.data.channel === 'card' 
      ? `PAID • ${verifyData.data.authorization.brand.toUpperCase()} •••• ${verifyData.data.authorization.last4}`
      : `PAID • ${verifyData.data.channel.toUpperCase()}`;

    const itemRowsHtmlAdmin = (cartItems || [])
      .map(
        (item) => `
        <tr>
          <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0;">${item.name}</td>
          <td style="font-size:14px; color:#6b7178; padding:12px 0 0 0; text-align:center;">${item.quantity}</td>
          <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0; text-align:right;">₵${(item.price * item.quantity).toFixed(2)}</td>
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

    const deliveryRowHtmlAdmin = deliveryFee > 0
      ? `
        <tr>
          <td style="font-size:14px; color:#1a1a1a; padding:12px 0 12px 0;">Delivery Fee</td>
          <td style="font-size:14px; color:#6b7178; padding:12px 0 12px 0; text-align:center;">&mdash;</td>
          <td style="font-size:14px; color:#1a1a1a; padding:12px 0 12px 0; text-align:right;">₵${deliveryFee.toFixed(2)}</td>
        </tr>
      `
      : '';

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
              ACTION REQUIRED
            </div>

            <p style="color:#c9cfcb; font-size:14px; margin:16px 0 6px 0;">New order received</p>
            <p style="color:#ffffff; font-size:44px; font-weight:700; margin:0 0 14px 0;">₵${paidAmount.toFixed(2)}</p>
            <p style="color:#a9b0ac; font-size:13px; line-height:1.5; margin:0;">
              Order <span style="color:#ffa200; font-weight:600;">#${orderNumber}</span> is paid and awaiting fulfillment.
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
                  <div style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:7px;">Customer</div>
                  <div style="font-size:14px; color:#1a1a1a; font-weight:600; margin-bottom:4px;">${customerName}</div>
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
              ${deliveryRowHtmlAdmin}

              <tr>
                <td style="border-top:1px solid #eceeef; padding-top:14px; font-size:14px; color:#1a1a1a; font-weight:700;">Order Total</td>
                <td style="border-top:1px solid #eceeef; padding-top:14px;"></td>
                <td style="border-top:1px solid #eceeef; padding-top:14px; font-size:14px; color:#1a1a1a; font-weight:700; text-align:right;">₵${paidAmount.toFixed(2)}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Payment status row -->
        <tr>
          <td style="padding:16px 28px 0 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:13px; color:#6b7178;">Payment</td>
                <td style="text-align:right;">
                  <span style="display:inline-block; padding:4px 10px; background-color:#e8f6ea; border-radius:12px; font-size:11px; font-weight:700; color:#2f9e41; letter-spacing:0.3px;">${paymentChannel}</span>
                </td>
              </tr>
              <tr>
                <td style="font-size:13px; color:#6b7178; padding-top:8px;">Fulfillment</td>
                <td style="text-align:right; padding-top:8px;">
                  <span style="display:inline-block; padding:4px 10px; background-color:#fdeee2; border-radius:12px; font-size:11px; font-weight:700; color:#ffa200; letter-spacing:0.3px;">PENDING</span>
                </td>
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
                  <a href="https://inventorythehoneypalaceafrica.vercel.app/orders" style="display:block; padding:14px 24px; color:#000000; font-size:14px; font-weight:700; text-decoration:none;">Fulfill This Order</a>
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
                  <a href="https://inventorythehoneypalaceafrica.vercel.app" style="display:block; padding:13px 24px; color:#1a1a1a; font-size:14px; font-weight:600; text-decoration:none;">View in Dashboard</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color:#f4f5f6; padding:26px 24px; text-align:center;">
            <p style="font-size:11px; color:#b0b5bb; margin:0 0 6px 0;">&copy; ${new Date().getFullYear()} The Honey Palace Africa. All rights reserved.</p>
            <p style="font-size:11px; color:#b0b5bb; margin:0;">
              <a href="https://inventorythehoneypalaceafrica.vercel.app/orders" style="color:#b0b5bb; text-decoration:underline;">Admin Panel</a> &bull;
              <a href="https://thehoneypalaceafrica.com/contact" style="color:#b0b5bb; text-decoration:underline;">Support</a>
            </p>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>

</body>
</html>
    `;


    await resend.emails.send({
      from: 'THP Orders <purchases@thehoneypalaceafrica.com>',
      to: [process.env.ADMIN_EMAIL],
      subject: `🍯 New Order #${orderNumber} — GHS ${paidAmount.toFixed(2)} from ${customerName}`,
      html: adminNotificationHtml
    });

    // ====================================================================
    // STEP 5: Return success response
    // ====================================================================
    return NextResponse.json({
      success: true,
      message: 'Payment verified and receipts sent successfully.',
      orderNumber,
      paidAmount
    });
  } catch (error) {
    console.error('Verify-payment API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error during payment verification.' },
      { status: 500 }
    );
  }
}
