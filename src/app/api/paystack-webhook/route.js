import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/firebaseAdmin';
import { timingSafeEqualStr, internalPushHeaders, normalizeRefKey, assertSafeDocId } from '@/lib/security';

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-paystack-signature');

    if (!signature) {
      console.warn('[Webhook] Missing x-paystack-signature header.');
      return NextResponse.json({ success: false, error: 'Signature missing' }, { status: 401 });
    }

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      console.error('[Webhook] Missing PAYSTACK_SECRET_KEY in environment variables.');
      return NextResponse.json({ success: false, error: 'Server configuration error' }, { status: 500 });
    }

    // Verify Paystack signature using constant-time comparison
    const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
    if (!timingSafeEqualStr(hash, signature)) {
      console.warn('[Webhook] Invalid signature match.');
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    console.log(`[Webhook] Received verified Paystack event: ${payload.event}`);

    if (payload.event === 'charge.success') {
      const data = payload.data;
      const reference = data.reference;
      const currency = (data.currency || '').toUpperCase();
      if (currency && currency !== 'GHS') {
        console.warn(`[Webhook] Unsupported currency ${currency} for ref ${reference}`);
        return NextResponse.json({ success: false, error: 'Unsupported currency' }, { status: 400 });
      }
      const metadata = data.metadata || {};
      
      // Resolve order ID from metadata, or fall back to parsing reference (format: orderId_timestamp)
      let orderId = metadata.order_id || metadata.orderId;
      if (!orderId && reference && reference.includes('_')) {
        orderId = reference.split('_')[0];
      }

      if (!orderId || !assertSafeDocId(String(orderId), 'orderId').ok) {
        console.warn(`[Webhook] No valid orderId found in transaction reference ${reference} or metadata.`);
        return NextResponse.json({ success: true, message: 'No valid order ID mapped. Ignored.' });
      }

      if (!db) {
        console.error('[Webhook] Database connection missing');
        return NextResponse.json({ success: false, error: 'DB missing' }, { status: 500 });
      }

      const paidAmount = (data.amount || 0) / 100; // convert to GHS
      const refKey = normalizeRefKey(reference);
      let processedOrderData = null;

      await db.runTransaction(async (tx) => {
        const paymentRefDoc = db.collection('payment_references').doc(refKey);
        const orderRef = db.collection('orders').doc(orderId);
        const [refSnap, orderSnap] = await Promise.all([tx.get(paymentRefDoc), tx.get(orderRef)]);

        if (refSnap.exists && refSnap.data()?.targetId && refSnap.data().targetId !== orderId) {
          throw new Error(`Payment reference ${reference} already used for another order`);
        }

        if (!orderSnap.exists) {
          return;
        }

        const orderData = orderSnap.data();
        if (orderData.paymentStatus !== 'paid' || orderData.status === 'AWAITING_PAYMENT') {
          const expectedTotal = Number(orderData.totalAmount || orderData.subtotal || 0);
          if (expectedTotal > 0 && paidAmount + 0.01 < expectedTotal) {
            throw new Error(`Underpayment for order ${orderId}: paid ${paidAmount}, expected ${expectedTotal}`);
          }

          tx.update(orderRef, {
            paymentStatus: 'paid',
            status: 'paid',
            paystackReference: reference,
            updatedAt: new Date().toISOString()
          });

          const notifRef = db.collection('notifications').doc();
          tx.set(notifRef, {
            title: 'Payment Received (Webhook)',
            message: `Invoice payment of GHS ${paidAmount.toFixed(2)} verified via Webhook for Order ${orderData.order_number || orderId} (${orderData.customerName || 'Customer'})`,
            time: new Date().toISOString(),
            unread: true,
            link: '/orders'
          });

          if (!refSnap.exists) {
            tx.set(paymentRefDoc, {
              reference,
              targetId: orderId,
              amountPaid: paidAmount,
              currency: currency || 'GHS',
              source: 'storefront_webhook',
              recordedAt: new Date().toISOString()
            });
          }

          processedOrderData = orderData;
        }
      });

      if (processedOrderData) {
        const orderRef = db.collection('orders').doc(orderId);
        // Trigger real-time background push notifications via inventory broadcaster
        try {
          await fetch('https://inventory.thehoneypalaceafrica.com/api/send-push-notification', {
            method: 'POST',
            headers: internalPushHeaders(),
            body: JSON.stringify({
              title: '💰 Payment Received (Webhook)',
              body: `Invoice payment of ₵${paidAmount.toFixed(2)} verified via Webhook for Order ${processedOrderData.order_number || orderId}`,
              url: '/orders',
              orderId: processedOrderData.order_number || orderId
            })
          });
        } catch (pushErr) {
          console.error("Failed to trigger webhook push notification:", pushErr.message);
        }

        // Send automated receipt to customer ONLY IF NOT YET SENT
        if (!processedOrderData.receipt_sent && !processedOrderData.receiptSent) {
          const { sendFinalReceipt } = require('@/lib/receipt');
          await sendFinalReceipt({ ...processedOrderData, orderId });
          await orderRef.update({ receipt_sent: true });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Webhook] Error handling Paystack webhook:', error);
    return NextResponse.json({ success: false, error: 'Webhook error' }, { status: 500 });
  }
}
