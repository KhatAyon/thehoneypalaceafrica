import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  let db = null;
  try {
    const admin = await import("@/lib/firebaseAdmin");
    db = admin.db;
  } catch {
    return NextResponse.json({ success: true, bundles: [] });
  }

  try {
    if (!db) {
      return NextResponse.json({ success: true, bundles: [] });
    }

    const prodsSnap = await db.collection("products").get();
    const prodsMap = new Map();
    prodsSnap.forEach(doc => {
      prodsMap.set(doc.id, { id: doc.id, ...doc.data() });
    });

    const pkgSnap = await db.collection("promo_packages").get();
    const bundles = [];
    const now = new Date();

    pkgSnap.forEach(doc => {
      const data = doc.data();
      if (data.isActive === false || data.showOnline === false) {
        return;
      }
      if (data.validUntil && new Date(data.validUntil) < now) {
        return;
      }

      let minPossible = 9999;
      const items = (data.items || []).map(item => {
        const prod = prodsMap.get(item.product_id);
        const stock = prod ? (prod.stockLevel || 0) : 0;
        const reqQty = parseInt(item.quantity) || 1;
        const possible = Math.floor(stock / reqQty);
        if (possible < minPossible) minPossible = possible;

        return {
          product_id: item.product_id,
          product_name: prod ? prod.name : (item.product_name || "Honey Product"),
          quantity: reqQty,
          unit_price: prod ? (prod.sellingPrice || item.unit_price || 0) : (item.unit_price || 0),
          image: prod?.image || item.image || null,
          spec: prod?.spec || item.spec || ""
        };
      });

      const inStock = minPossible > 0;
      const regularTotal = Number(data.regular_total || 0);
      const packagePrice = Number(data.package_price || 0);
      const savings = Math.max(0, regularTotal - packagePrice);
      const discountPercent = regularTotal > 0 ? Math.round((savings / regularTotal) * 100) : 0;

      bundles.push({
        id: doc.id,
        name: data.name,
        badge: data.badge || (savings > 0 ? `Save ₵${savings.toFixed(0)}` : null),
        description: data.description || "",
        campaign: data.campaign || null,
        validFrom: data.validFrom || null,
        validUntil: data.validUntil || null,
        package_price: packagePrice,
        regular_total: regularTotal,
        savings,
        discount_percent: discountPercent,
        inStock,
        availableStock: inStock ? minPossible : 0,
        items,
        createdAt: data.createdAt || null
      });
    });

    return NextResponse.json({ success: true, count: bundles.length, bundles });
  } catch (err) {
    console.error("Failed to fetch bundles:", err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
