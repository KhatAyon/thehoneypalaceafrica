import { NextResponse } from 'next/server';

export async function GET() {
  // Dynamically import so a firebase init error never crashes the module
  let db = null;
  try {
    const admin = await import('@/lib/firebaseAdmin');
    db = admin.db;
  } catch {
    // Firebase unavailable – return safe defaults
    return NextResponse.json({ isStoreOpen: true, isBusyMode: false });
  }

  try {
    if (!db) {
      return NextResponse.json({ isStoreOpen: true, isBusyMode: false });
    }

    const docSnap = await db.collection('store_settings').doc('main').get();
    if (docSnap.exists) {
      const data = docSnap.data();
      return NextResponse.json({
        isStoreOpen: data.isStoreOpen !== undefined ? data.isStoreOpen : true,
        isBusyMode: data.isBusyMode !== undefined ? data.isBusyMode : false,
      });
    }

    return NextResponse.json({ isStoreOpen: true, isBusyMode: false });
  } catch (error) {
    console.error('Failed to fetch store settings from Firestore:', error.message);
    return NextResponse.json({ isStoreOpen: true, isBusyMode: false });
  }
}
