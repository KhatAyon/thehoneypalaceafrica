import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  // Dynamically import so a firebase init error never crashes the module
  let db = null;
  try {
    const admin = await import('@/lib/firebaseAdmin');
    db = admin.db;
  } catch {
    // Firebase unavailable – return empty product list
    return NextResponse.json({ success: true, products: [] });
  }

  try {
    if (!db) {
      return NextResponse.json({ success: true, products: [] });
    }

    const snapshot = await db.collection('products').get();
    const products = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      products.push({
        id: doc.id,
        ...data,
        isActive: data.isActive !== false, // default to true
      });
    });

    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('Failed to fetch products from Firestore:', error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
