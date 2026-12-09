import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';
import { PRODUCTS } from '@/context/CartContext';
import { assertSafeDocId } from '@/lib/security';

export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    const slugCheck = assertSafeDocId(slug, 'Exhibition slug');
    if (!slugCheck.ok) {
      return NextResponse.json({ success: false, message: slugCheck.error }, { status: 400 });
    }
    const safeSlug = slugCheck.value;

    if (!db) {
      return NextResponse.json({ success: false, message: 'Database is not initialized' }, { status: 500 });
    }

    // 1. Find Exhibition by Doc ID or Slug
    let exDoc = await db.collection('exhibitions').doc(safeSlug).get();
    if (!exDoc.exists) {
      const snap = await db.collection('exhibitions').where('slug', '==', safeSlug).limit(1).get();
      if (!snap.empty) {
        exDoc = snap.docs[0];
      }
    }

    if (!exDoc || !exDoc.exists) {
      return NextResponse.json({ success: false, message: 'Exhibition not found' }, { status: 404 });
    }

    const exData = exDoc.data();
    const discountPercent = Number(exData.discount_percent) || 0;

    // Check dates if present
    const now = new Date();
    const isClosed = exData.status === 'closed' || (exData.end_date && new Date(exData.end_date + 'T23:59:59') < now);

    // 2. Fetch products from Firestore with fallback to default catalog
    const productsMap = {};

    // Seed with standard products
    Object.values(PRODUCTS).forEach(p => {
      productsMap[p.id] = {
        id: p.id,
        name: p.name,
        price: p.price,
        category: p.category,
        image: p.image,
        spec: p.spec,
        isActive: true
      };
    });

    try {
      const prodSnap = await db.collection('products').get();
      prodSnap.forEach(d => {
        const data = d.data();
        const base = productsMap[d.id] || {};
        productsMap[d.id] = {
          id: d.id,
          name: data.name || base.name || d.id,
          price: data.sellingPrice !== undefined ? Number(data.sellingPrice) : (data.price !== undefined ? Number(data.price) : (base.price || 0)),
          category: data.category || base.category || 'Multifloral (raw honey)',
          image: data.image || base.image || '',
          spec: data.spec || base.spec || '',
          isActive: data.isActive !== undefined ? data.isActive : true,
          stockLevel: data.stockLevel !== undefined ? Number(data.stockLevel) : null
        };
      });
    } catch (prodErr) {
      console.warn('[API Expo] Could not read live products collection:', prodErr.message);
    }

    // Filter active products and calculate booth special pricing
    const catalogList = Object.values(productsMap)
      .filter(p => p.isActive !== false && p.id !== 'test-product')
      .map(p => {
        const regularPrice = p.price;
        const savings = (regularPrice * (discountPercent / 100));
        const boothPrice = Math.max(0, Math.round((regularPrice - savings) * 100) / 100);

        return {
          id: p.id,
          name: p.name,
          category: p.category,
          image: p.image,
          spec: p.spec,
          regularPrice: regularPrice,
          boothPrice: discountPercent > 0 ? boothPrice : regularPrice,
          savings: discountPercent > 0 ? Math.round(savings * 100) / 100 : 0
        };
      });

    // Check if exhibition has specific allocated stock items to highlight
    const allocatedStock = exData.allocated_stock || [];
    const allocatedIds = new Set(allocatedStock.map(i => i.product_id));

    // Sort: allocated booth items first, then others
    const sortedProducts = [...catalogList].sort((a, b) => {
      const aAlloc = allocatedIds.has(a.id) ? 1 : 0;
      const bAlloc = allocatedIds.has(b.id) ? 1 : 0;
      return bAlloc - aAlloc;
    });

    return NextResponse.json({
      success: true,
      exhibition: {
        id: exDoc.id,
        name: exData.name,
        slug: exData.slug || exDoc.id,
        venue: exData.venue || '',
        startDate: exData.start_date || '',
        endDate: exData.end_date || '',
        discountPercent: discountPercent,
        status: exData.status || 'active',
        isClosed: isClosed,
        allocatedStockCount: allocatedStock.length,
        packages: (exData.packages || []).filter(p => p.isActive !== false)
      },
      products: sortedProducts
    });
  } catch (error) {
    console.error('[API Expo] Error fetching exhibition:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
