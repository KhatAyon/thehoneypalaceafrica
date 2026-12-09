import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';
import { verifyAccessToken, maskEmail, maskPhone, assertSafeDocId } from '@/lib/security';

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

    const decodedId = id ? decodeURIComponent(id) : '';
    const idCheck = assertSafeDocId(decodedId, 'Receipt ID');
    if (!idCheck.ok) {
      return NextResponse.json(
        { success: false, message: idCheck.error },
        { status: 400 }
      );
    }

    const cleanId = idCheck.value;

    let docSnap = null;
    let data = null;
    let type = 'receipt';

    // 1. Check receipts collection (official in-app & POS receipts)
    docSnap = await db.collection('receipts').doc(cleanId).get();
    if (docSnap.exists) {
      data = docSnap.data();
      type = 'receipt';
    } else {
      const qReceipt = await db.collection('receipts').where('receiptNumber', '==', cleanId).limit(1).get();
      if (!qReceipt.empty) {
        docSnap = qReceipt.docs[0];
        data = docSnap.data();
        type = 'receipt';
      }
    }

    // 2. Check sales collection (POS in-shop checkouts)
    if (!data) {
      docSnap = await db.collection('sales').doc(cleanId).get();
      if (docSnap.exists) {
        data = docSnap.data();
        type = 'sale';
      } else {
        const qSale = await db.collection('sales').where('sale_id', '==', cleanId).limit(1).get();
        if (!qSale.empty) {
          docSnap = qSale.docs[0];
          data = docSnap.data();
          type = 'sale';
        }
      }
    }

    // 3. Check orders collection (Online checkout orders)
    if (!data) {
      docSnap = await db.collection('orders').doc(cleanId).get();
      if (docSnap.exists) {
        data = docSnap.data();
        type = 'order';
      } else {
        const qOrder = await db.collection('orders').where('order_number', '==', cleanId).limit(1).get();
        if (!qOrder.empty) {
          docSnap = qOrder.docs[0];
          data = docSnap.data();
          type = 'order';
        } else {
          const qOrderAlt = await db.collection('orders').where('orderNumber', '==', cleanId).limit(1).get();
          if (!qOrderAlt.empty) {
            docSnap = qOrderAlt.docs[0];
            data = docSnap.data();
            type = 'order';
          }
        }
      }
    }

    // 4. Check invoices collection
    if (!data) {
      docSnap = await db.collection('invoices').doc(cleanId).get();
      if (docSnap.exists) {
        data = docSnap.data();
        type = 'invoice';
      } else {
        const qInv = await db.collection('invoices').where('invoiceNumber', '==', cleanId).limit(1).get();
        if (!qInv.empty) {
          docSnap = qInv.docs[0];
          data = docSnap.data();
          type = 'invoice';
        }
      }
    }

    if (!data) {
      return NextResponse.json(
        { success: false, message: 'Receipt or Order not found.' },
        { status: 404 }
      );
    }

    // Format the items to a unified format
    const rawItems = data.cartItems || data.items || [];
    const items = rawItems.map(item => ({
      name: item.name || item.description || 'Honey Product',
      quantity: Number(item.quantity) || 1,
      price: Number(item.unitPrice ?? item.price ?? 0)
    }));

    const resolvedSubtotal = Number(data.subtotal) || Number(data.total || 0);
    const resolvedTotal = Number(data.actualAmountPaid ?? data.totalAmount ?? data.total ?? data.invoiceValue ?? 0);
    const resolvedDiscount = Number(data.discountAmount || data.discount || 0);
    const resolvedTax = Number(data.deliveryFee || data.tax || data.vat || 0);

    const resolvedReceiptId = data.receiptNumber || data.receipt_number || data.orderNumber || data.order_number || data.saleId || data.sale_id || data.invoiceNumber || docSnap.id;
    const hasValidToken = verifyAccessToken(docSnap.id, token) || verifyAccessToken(resolvedReceiptId, token);
    const rawEmail = data.customerEmail || data.email || '';
    const rawPhone = data.customerPhone || data.phone || '';

    return NextResponse.json({
      success: true,
      receipt: {
        id: docSnap.id,
        receiptId: resolvedReceiptId,
        customerName: data.customerName || data.customer_name || 'Walk-in Customer',
        customerEmail: hasValidToken ? rawEmail : maskEmail(rawEmail),
        customerPhone: hasValidToken ? rawPhone : maskPhone(rawPhone),
        paymentMethod: data.paymentMethod || data.payment_method || 'Cash',
        saleDate: data.paymentDate || data.receiptDate || data.placed_at || data.createdAt || data.sale_date || null,
        items: items,
        subtotal: resolvedSubtotal,
        discount: resolvedDiscount,
        tax: resolvedTax,
        total: resolvedTotal,
        notes: data.notes || '',
        type: type
      }
    });

  } catch (err) {
    console.error('Error fetching receipt data:', err);
    return NextResponse.json(
      { success: false, message: 'An error occurred while fetching receipt data.' },
      { status: 500 }
    );
  }
}
