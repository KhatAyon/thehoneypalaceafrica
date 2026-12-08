import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(request) {
  const limited = checkRateLimit(request, { key: 'validate-promo', limit: 15, windowMs: 60_000 });
  if (limited) return limited;

  try {
    if (!db) {
      return NextResponse.json(
        { success: false, message: 'Database connection is unavailable.' },
        { status: 500 }
      );
    }

    const { code, subtotal } = await request.json();

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Promo code is required.' },
        { status: 400 }
      );
    }

    const cleanCode = code.trim().toUpperCase();

    // Query promos collection for active code
    const promosRef = db.collection('promos');
    const snapshot = await promosRef
      .where('code', '==', cleanCode)
      .where('isActive', '==', true)
      .get();

    if (snapshot.empty) {
      return NextResponse.json(
        { success: false, message: 'Invalid or inactive promo code.' },
        { status: 400 }
      );
    }

    const promoDoc = snapshot.docs[0];
    const promo = { id: promoDoc.id, ...promoDoc.data() };
    const now = new Date();

    // Validate minimum order
    if (promo.minOrder > 0 && subtotal < promo.minOrder) {
      return NextResponse.json(
        { success: false, message: `Minimum order value of GHS ${promo.minOrder} required.` },
        { status: 400 }
      );
    }

    // Validate usage limits
    if (promo.maxUses > 0 && (promo.usesCount || 0) >= promo.maxUses) {
      return NextResponse.json(
        { success: false, message: 'This promo code has reached its maximum uses.' },
        { status: 400 }
      );
    }

    // Validate start date (validFrom)
    if (promo.validFrom && new Date(promo.validFrom) > now) {
      return NextResponse.json(
        { success: false, message: 'This promo code is not active yet.' },
        { status: 400 }
      );
    }

    // Validate expiration date (validUntil)
    if (promo.validUntil && new Date(promo.validUntil) < now) {
      return NextResponse.json(
        { success: false, message: 'This promo code has expired.' },
        { status: 400 }
      );
    }    // Promo is valid! Return details (map type/value to discountType/discountValue)
    return NextResponse.json({
      success: true,
      promo: {
        id: promo.id,
        code: promo.code,
        discountType: promo.type || promo.discountType,
        discountValue: promo.value !== undefined ? promo.value : promo.discountValue,
      }
    });
  } catch (error) {
    console.error('Validate-promo API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error while validating promo code.' },
      { status: 500 }
    );
  }
}
