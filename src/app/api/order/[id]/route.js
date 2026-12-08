import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!db) {
      return NextResponse.json(
        { success: false, message: 'Database connection is unavailable.' },
        { status: 500 }
      );
    }

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Order ID is required.' },
        { status: 400 }
      );
    }

    const orderDoc = await db.collection('orders').doc(id).get();

    if (!orderDoc.exists) {
      return NextResponse.json(
        { success: false, message: 'Order not found.' },
        { status: 404 }
      );
    }

    const orderData = orderDoc.data();

    return NextResponse.json({
      success: true,
      order: {
        id: orderDoc.id,
        orderNumber: orderData.orderNumber || orderData.order_number || orderDoc.id,
        customerName: orderData.customerName || '',
        customerEmail: orderData.customerEmail || orderData.email || '',
        customerPhone: orderData.customerPhone || orderData.phone || '',
        deliveryAddress: orderData.deliveryAddress || '',
        deliveryType: orderData.deliveryType || 'delivery',
        cartItems: orderData.cartItems || orderData.items || [],
        subtotal: orderData.subtotal || 0,
        deliveryFee: orderData.deliveryFee || 0,
        discountAmount: orderData.discountAmount || orderData.discount || 0,
        totalAmount: orderData.totalAmount || 0,
        status: orderData.status || 'PENDING_DELIVERY_COST',
        createdAt: orderData.placed_at || orderData.createdAt || null,
        paymentStatus: orderData.paymentStatus || 'unpaid',
      }
    });

  } catch (err) {
    console.error('Error fetching order:', err);
    return NextResponse.json(
      { success: false, message: 'An error occurred while fetching the order.' },
      { status: 500 }
    );
  }
}
