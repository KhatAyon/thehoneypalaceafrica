import crypto from 'crypto';

// Authoritative fallback catalog prices (used only when a product/bundle ID isn't in Firestore)
const FALLBACK_CATALOG_PRICES = {
  'sachet': 225.00,
  'gallon-4.5l': 300.00,
  'gallon-2.5l': 170.00,
  'bottle-1l': 80.00,
  'bottle-500ml': 45.00,
  'bottle-250ml': 25.00,
  'jar-380ml': 65.00,
  'jar-500ml': 70.00,
  'gallon-25l': 1380.00,
  'acacia': 95.00,
  'moringa': 90.00,
  'neem': 90.00,
  'baobab': 95.00,
  'mango': 85.00,
  'cashew': 85.00,
  'pkg-bf-artisanal-duo': 121.50,
  'pkg-bf-family-value': 265.50,
  'pkg-bf-mega-family': 535.50,
  'pkg-bf-ultimate-reserve': 657.00,
  'pkg-bf-25l-gallon': 1380.00,
  'bundle-pkg-bf-artisanal-duo': 121.50,
  'bundle-pkg-bf-family-value': 265.50,
  'bundle-pkg-bf-mega-family': 535.50,
  'bundle-pkg-bf-ultimate-reserve': 657.00,
  'bundle-pkg-bf-25l-gallon': 1380.00,
  'pkg-xmas-artisanal-duo': 121.50,
  'pkg-xmas-family-value': 265.50,
  'pkg-xmas-mega-family': 535.50,
  'pkg-xmas-ultimate-reserve': 657.00,
  'pkg-xmas-25l-gallon': 1380.00,
  'bundle-pkg-xmas-artisanal-duo': 121.50,
  'bundle-pkg-xmas-family-value': 265.50,
  'bundle-pkg-xmas-mega-family': 535.50,
  'bundle-pkg-xmas-ultimate-reserve': 657.00,
  'bundle-pkg-xmas-25l-gallon': 1380.00,
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isValidPaystackRef(ref) {
  return typeof ref === 'string' && /^[A-Za-z0-9._-]{3,120}$/.test(ref.trim());
}

/**
 * Prevents Firestore document path traversal ('/', '..', null bytes) and NoSQL type injection.
 */
export function assertSafeDocId(value, label = 'ID') {
  if (typeof value !== 'string') {
    return { ok: false, error: `${label} must be a string.` };
  }
  const trimmed = value.trim();
  if (
    trimmed.length === 0 ||
    trimmed.length > 128 ||
    trimmed.includes('..') ||
    trimmed.includes('/') ||
    trimmed.includes('\\') ||
    trimmed.includes('\0') ||
    !/^[A-Za-z0-9._@+-]+$/.test(trimmed)
  ) {
    return { ok: false, error: `Invalid ${label} format.` };
  }
  return { ok: true, value: trimmed };
}

export function assertSafeEmail(value) {
  if (typeof value !== 'string') {
    return { ok: false, error: 'Email must be a string.' };
  }
  const clean = value.trim().toLowerCase();
  if (
    clean.length < 3 ||
    clean.length > 254 ||
    clean.includes('/') ||
    clean.includes('..') ||
    !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)
  ) {
    return { ok: false, error: 'Invalid email address format.' };
  }
  return { ok: true, value: clean };
}

export function normalizeRefKey(ref) {
  return String(ref || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function internalPushHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const secret = (process.env.INTERNAL_API_SECRET || '').trim();
  if (secret) {
    headers['x-internal-secret'] = secret;
  }
  return headers;
}

export async function verifyPaystackTransaction(reference) {
  if (!isValidPaystackRef(reference)) {
    return { ok: false, status: 400, error: 'Invalid payment reference format.' };
  }

  const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  if (!secretKey) {
    return { ok: false, status: 500, error: 'Payment gateway is not configured.' };
  }

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference.trim())}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await res.json();
  if (!data?.status || data?.data?.status !== 'success') {
    return { ok: false, status: 400, error: 'Payment verification failed on Paystack.' };
  }

  const currency = (data.data.currency || '').toUpperCase();
  if (currency && currency !== 'GHS') {
    return { ok: false, status: 400, error: `Unsupported payment currency: ${currency}` };
  }

  return {
    ok: true,
    amountGhs: Number(data.data.amount || 0) / 100,
    currency: currency || 'GHS',
    metadata: data.data.metadata || {},
    paidAt: data.data.paid_at || new Date().toISOString(),
    reference: data.data.reference || reference.trim(),
  };
}

/**
 * Computes authoritative cart subtotal and promo discount from Firestore catalog.
 * Prevents browser price tampering on checkout.
 */
export async function computeServerCartTotal(db, cartItems, promoId = null, exhibitionId = null) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return { ok: false, error: 'Cart is empty.' };
  }

  const priceMap = new Map(Object.entries(FALLBACK_CATALOG_PRICES));

  if (db) {
    try {
      const [productsSnap, packagesSnap] = await Promise.all([
        db.collection('products').get(),
        db.collection('promo_packages').get(),
      ]);
      productsSnap.forEach((doc) => {
        const d = doc.data();
        const p = Number(d.sellingPrice ?? d.price ?? 0);
        if (p > 0) priceMap.set(doc.id, p);
      });
      packagesSnap.forEach((doc) => {
        const d = doc.data();
        const p = Number(d.package_price ?? d.promoPrice ?? d.price ?? 0);
        if (p > 0) {
          priceMap.set(doc.id, p);
          priceMap.set(`bundle-${doc.id}`, p);
        }
      });
      if (exhibitionId) {
        const exSnap = await db.collection('exhibitions').doc(String(exhibitionId)).get();
        if (exSnap.exists) {
          const ex = exSnap.data();
          for (const item of [...(ex.products || []), ...(ex.packages || [])]) {
            const p = Number(item.boothPrice ?? item.price ?? 0);
            if (item.id && p > 0) priceMap.set(item.id, p);
          }
        }
      }
    } catch (err) {
      console.warn('[Security] Catalog lookup fallback:', err.message);
    }
  }

  let serverSubtotal = 0;
  for (const item of cartItems) {
    const qty = Number(item?.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 1000) {
      return { ok: false, error: 'Invalid item quantity.' };
    }
    const id = String(item?.id || '');
    const authoritativePrice = priceMap.get(id);
    if (authoritativePrice === undefined) {
      // Unknown catalog item — require positive finite price >= 1 GHS
      const rawPrice = Number(item?.price);
      if (!Number.isFinite(rawPrice) || rawPrice < 1) {
        return { ok: false, error: `Invalid item price for ${id || 'item'}.` };
      }
      serverSubtotal += rawPrice * qty;
    } else {
      serverSubtotal += authoritativePrice * qty;
    }
  }

  let serverDiscount = 0;
  if (promoId && db) {
    try {
      const promoSnap = await db.collection('promos').doc(String(promoId)).get();
      if (promoSnap.exists) {
        const promo = promoSnap.data();
        const now = new Date();
        const isValid =
          promo.isActive === true &&
          (!promo.minOrder || serverSubtotal >= Number(promo.minOrder)) &&
          (!promo.maxUses || (promo.usesCount || 0) < Number(promo.maxUses)) &&
          (!promo.validFrom || new Date(promo.validFrom) <= now) &&
          (!promo.validUntil || new Date(promo.validUntil) >= now);

        if (isValid) {
          const dtype = promo.type || promo.discountType;
          const dval = Number(promo.value ?? promo.discountValue ?? 0);
          if (dtype === 'percentage' || dtype === 'percent') {
            serverDiscount = Math.min(serverSubtotal, (serverSubtotal * Math.min(dval, 100)) / 100);
          } else if (dtype === 'fixed') {
            serverDiscount = Math.min(serverSubtotal, Math.max(0, dval));
          }
        }
      }
    } catch (err) {
      console.warn('[Security] Promo calculation warning:', err.message);
    }
  }

  const serverTotal = Math.max(0, Number((serverSubtotal - serverDiscount).toFixed(2)));
  return {
    ok: true,
    serverSubtotal: Number(serverSubtotal.toFixed(2)),
    serverDiscount: Number(serverDiscount.toFixed(2)),
    serverTotal,
  };
}

export function signAccessToken(id) {
  const secret = (process.env.RECEIPT_SIGNING_SECRET || '').trim();
  if (!secret || !id) return '';
  return crypto.createHmac('sha256', secret).update(String(id)).digest('hex').slice(0, 24);
}

export function verifyAccessToken(id, token) {
  if (!token || !id) return false;
  const expected = signAccessToken(id);
  if (!expected) return false;
  return timingSafeEqualStr(String(token).trim(), expected);
}

export function maskEmail(email) {
  if (!email || typeof email !== 'string' || !email.includes('@')) return '';
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export function maskPhone(phone) {
  if (!phone || typeof phone !== 'string') return '';
  const clean = phone.trim();
  if (clean.length <= 4) return '****';
  return `${'*'.repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
}

export function maskAddress(addr) {
  if (!addr || typeof addr !== 'string') return '';
  if (addr.toLowerCase().includes('pickup')) return addr;
  return 'Delivery address on file';
}
