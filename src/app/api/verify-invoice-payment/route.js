import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';

export async function POST(req) {
  try {
    const { reference, orderId } = await req.json();

    if (!reference || !orderId) {
      return NextResponse.json({ success: false, error: 'Missing reference or orderId.' }, { status: 400 });
    }

    if (!db) {
      return NextResponse.json({ success: false, error: 'Database connection missing' }, { status: 500 });
    }

    // 1. Verify the transaction with Paystack
    const paystackRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const paystackData = await paystackRes.json();
    if (!paystackData.status || paystackData.data.status !== 'success') {
      return NextResponse.json({ success: false, error: 'Payment verification failed on Paystack.' }, { status: 400 });
    }

    const paidAmount = paystackData.data.amount / 100; // convert to GHS
    
    // 2. Fetch the existing order document
    const orderRef = db.collection('orders').doc(orderId);
    const orderSnap = await orderRef.get();
    
    if (!orderSnap.exists) {
      return NextResponse.json({ success: false, error: `Order ${orderId} not found.` }, { status: 404 });
    }

    const orderData = orderSnap.data();

    // 3. Update the order status to paid
    await orderRef.update({
      paymentStatus: 'paid',
      status: 'paid',
      paystackReference: reference,
      updatedAt: new Date().toISOString()
    });

    // 4. Create real-time notification on the admin dashboard
    const notifRef = db.collection('notifications').doc();
    await notifRef.set({
      title: 'Payment Received (Invoice)',
      message: `Invoice payment of GHS ${paidAmount.toFixed(2)} verified for Order ${orderData.order_number || orderId} (${orderData.customerName || 'Customer'})`,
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
          title: '💰 Payment Received (Invoice)',
          body: `Invoice payment of ₵${paidAmount.toFixed(2)} verified for Order ${orderData.order_number || orderId}`,
          url: '/orders',
          orderId: orderData.order_number || orderId
        })
      });
    } catch (pushErr) {
      console.error("Failed to trigger invoice payment verification push notification:", pushErr.message);
    }

    // 5. Send automated receipt to customer
    const { sendFinalReceipt } = require('@/lib/receipt');
    await sendFinalReceipt({ ...orderData, orderId });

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
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
