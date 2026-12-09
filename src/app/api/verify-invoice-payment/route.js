import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';
import { verifyPaystackTransaction, internalPushHeaders, normalizeRefKey, assertSafeDocId } from '@/lib/security';

export async function POST(req) {
  try {
    const { reference, orderId } = await req.json();

    const idCheck = assertSafeDocId(orderId, 'Order ID');
    if (!reference || !idCheck.ok) {
      return NextResponse.json({ success: false, error: idCheck.ok ? 'Missing payment reference.' : idCheck.error }, { status: 400 });
    }

    if (!db) {
      return NextResponse.json({ success: false, error: 'Database connection missing' }, { status: 500 });
    }

    // 1. Verify the transaction with Paystack (format, status, GHS currency)
    const paystackCheck = await verifyPaystackTransaction(reference);
    if (!paystackCheck.ok) {
      return NextResponse.json({ success: false, error: paystackCheck.error }, { status: paystackCheck.status || 400 });
    }

    const paidAmount = paystackCheck.amountGhs;
    const refKey = normalizeRefKey(reference);
    let orderData = null;
    let alreadyPaid = false;

    // 2. Atomic anti-replay + amount check + update inside transaction
    try {
      await db.runTransaction(async (tx) => {
        const paymentRefDoc = db.collection('payment_references').doc(refKey);
        const orderRef = db.collection('orders').doc(orderId);
        const [refSnap, orderSnap] = await Promise.all([tx.get(paymentRefDoc), tx.get(orderRef)]);

        if (refSnap.exists && refSnap.data()?.targetId && refSnap.data().targetId !== orderId) {
          throw new Error('REPLAY_CONFLICT');
        }

        if (!orderSnap.exists) {
          throw new Error('ORDER_NOT_FOUND');
        }

        orderData = orderSnap.data();
        if (orderData.paymentStatus === 'paid' && orderData.status !== 'AWAITING_PAYMENT') {
          alreadyPaid = true;
          return;
        }

        const expectedTotal = Number(orderData.totalAmount || orderData.subtotal || 0);
        if (expectedTotal > 0 && paidAmount + 0.01 < expectedTotal) {
          throw new Error(`AMOUNT_MISMATCH:${expectedTotal}`);
        }

        tx.update(orderRef, {
          paymentStatus: 'paid',
          status: 'paid',
          paystackReference: reference,
          updatedAt: new Date().toISOString()
        });

        const notifRef = db.collection('notifications').doc();
        tx.set(notifRef, {
          title: 'Payment Received (Invoice)',
          message: `Invoice payment of GHS ${paidAmount.toFixed(2)} verified for Order ${orderData.order_number || orderId} (${orderData.customerName || 'Customer'})`,
          time: new Date().toISOString(),
          unread: true,
          link: '/orders'
        });

        if (!refSnap.exists) {
          tx.set(paymentRefDoc, {
            reference,
            targetId: orderId,
            amountPaid: paidAmount,
            currency: paystackCheck.currency,
            source: 'storefront_verify_invoice',
            recordedAt: new Date().toISOString()
          });
        }
      });
    } catch (txErr) {
      if (txErr.message === 'REPLAY_CONFLICT') {
        return NextResponse.json({ success: false, error: 'This payment reference has already been redeemed.' }, { status: 409 });
      }
      if (txErr.message === 'ORDER_NOT_FOUND') {
        return NextResponse.json({ success: false, error: `Order ${orderId} not found.` }, { status: 404 });
      }
      if (txErr.message?.startsWith('AMOUNT_MISMATCH:')) {
        return NextResponse.json({ success: false, error: 'Payment amount does not cover the order total.' }, { status: 400 });
      }
      throw txErr;
    }

    if (!alreadyPaid) {
      // Trigger real-time background push notifications via inventory broadcaster
      try {
        await fetch('https://inventory.thehoneypalaceafrica.com/api/send-push-notification', {
          method: 'POST',
          headers: internalPushHeaders(),
          body: JSON.stringify({
            title: '💰 Payment Received (Invoice)',
            body: `Invoice payment of ₵${paidAmount.toFixed(2)} verified for Order ${orderData.order_number || orderId}`,
            url: '/orders',
            orderId: orderData.order_number || orderId
          })
        });
      } catch (pushErr) {
        console.error("Failed to trigger invoice payment verification push notification:", pushErr.message);
      }

      // Send automated receipt to customer
      if (!orderData.receipt_sent && !orderData.receiptSent) {
        const { sendFinalReceipt } = require('@/lib/receipt');
        await sendFinalReceipt({ ...orderData, orderId });
        await db.collection('orders').doc(orderId).update({ receipt_sent: true });
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Payment verified and order updated successfully.',
      order: {
        orderNumber: orderData.order_number || orderId,
        customerName: orderData.customerName,
        total: paidAmount
      }
    });

  } catch (error) {
    console.error('Verify invoice payment error:', error);
    return NextResponse.json({ success: false, error: 'Payment verification error' }, { status: 500 });
  }
}
