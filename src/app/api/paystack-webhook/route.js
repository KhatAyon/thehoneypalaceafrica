import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/firebaseAdmin';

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

    // Verify Paystack signature
    const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
    if (hash !== signature) {
      console.warn('[Webhook] Invalid signature match.');
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    console.log(`[Webhook] Received verified Paystack event: ${payload.event}`);

    if (payload.event === 'charge.success') {
      const data = payload.data;
      const reference = data.reference;
      const metadata = data.metadata || {};
      
      // Resolve order ID from metadata, or fall back to parsing reference (format: orderId_timestamp)
      let orderId = metadata.order_id || metadata.orderId;
      if (!orderId && reference && reference.includes('_')) {
        orderId = reference.split('_')[0];
      }

      if (!orderId) {
        console.warn(`[Webhook] No orderId found in transaction reference ${reference} or metadata.`);
        return NextResponse.json({ success: true, message: 'No order ID mapped. Ignored.' });
      }

      if (!db) {
        console.error('[Webhook] Database connection missing');
        return NextResponse.json({ success: false, error: 'DB missing' }, { status: 500 });
      }

      // Fetch the order document
      const orderRef = db.collection('orders').doc(orderId);
      const orderSnap = await orderRef.get();

      if (!orderSnap.exists) {
        console.warn(`[Webhook] Order ${orderId} not found in Firestore. Skipping.`);
        return NextResponse.json({ success: true, message: 'Order not found in database. Ignored.' });
      }

      const orderData = orderSnap.data();

      // Only update if not already marked paid or confirmed to avoid double-processing
      if (orderData.paymentStatus !== 'paid' || orderData.status === 'AWAITING_PAYMENT') {
        const paidAmount = data.amount / 100; // convert to GHS
        
        await orderRef.update({
          paymentStatus: 'paid',
          status: 'paid',
          paystackReference: reference,
          updatedAt: new Date().toISOString()
        });

        console.log(`[Webhook] Order ${orderId} successfully marked as paid and confirmed.`);

        // Create notification on admin dashboard
        const notifRef = db.collection('notifications').doc();
        await notifRef.set({
          title: 'Payment Received (Webhook)',
          message: `Invoice payment of GHS ${paidAmount.toFixed(2)} verified via Webhook for Order ${orderData.order_number || orderId} (${orderData.customerName || 'Customer'})`,
          time: new Date().toISOString(),
          unread: true,
          link: '/orders'
        });

        // Trigger real-time background push notifications via inventory broadcaster
        try {
          await fetch('https://inventory.thehoneypalaceafrica.com/api/send-push-notification', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: '💰 Payment Received (Webhook)',
              body: `Invoice payment of ₵${paidAmount.toFixed(2)} verified via Webhook for Order ${orderData.order_number || orderId}`,
              url: '/orders',
              orderId: orderData.order_number || orderId
            })
          });
        } catch (pushErr) {
          console.error("Failed to trigger webhook push notification:", pushErr.message);
        }

        // Send automated receipt to customer ONLY IF NOT YET SENT (prevents duplicate email/SMS spam)
        if (!orderData.receipt_sent && !orderData.receiptSent) {
          const { sendFinalReceipt } = require('@/lib/receipt');
          await sendFinalReceipt({ ...orderData, orderId });
          await orderRef.update({ receipt_sent: true });
        } else {
          console.log('[Webhook] Receipt already sent for order. Skipping duplicate email/SMS.');
        }
      } else {
        console.log(`[Webhook] Order ${orderId} is already marked paid. Skipping redundant update.`);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Webhook] Error handling Paystack webhook:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
