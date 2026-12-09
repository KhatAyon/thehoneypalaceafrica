import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';
import { verifyAccessToken, maskEmail, maskPhone, maskAddress, assertSafeDocId } from '@/lib/security';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('t') || '';

    if (!db) {
      return NextResponse.json(
        { success: false, message: 'Database connection is unavailable.' },
        { status: 500 }
      );
    }

    const idCheck = assertSafeDocId(id, 'Order ID');
    if (!idCheck.ok) {
      return NextResponse.json(
        { success: false, message: idCheck.error },
        { status: 400 }
      );
    }

    const orderDoc = await db.collection('orders').doc(idCheck.value).get();

    if (!orderDoc.exists) {
      return NextResponse.json(
        { success: false, message: 'Order not found.' },
        { status: 404 }
      );
    }

    const orderData = orderDoc.data();
    const hasValidToken = verifyAccessToken(orderDoc.id, token) || verifyAccessToken(orderData.orderNumber || orderData.order_number, token);
    const rawEmail = orderData.customerEmail || orderData.email || '';
    const rawPhone = orderData.customerPhone || orderData.phone || '';
    const rawAddress = orderData.deliveryAddress || '';

    return NextResponse.json({
      success: true,
      order: {
        id: orderDoc.id,
        orderNumber: orderData.orderNumber || orderData.order_number || orderDoc.id,
        customerName: orderData.customerName || '',
        customerEmail: hasValidToken ? rawEmail : maskEmail(rawEmail),
        customerPhone: hasValidToken ? rawPhone : maskPhone(rawPhone),
        deliveryAddress: hasValidToken ? rawAddress : maskAddress(rawAddress),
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
