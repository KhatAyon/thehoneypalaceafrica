import { db } from '@/lib/firebaseAdmin';
import { HONEY_PALACE_KNOWLEDGE } from '@/data/honeyPalaceKnowledge';
import { computeServerCartTotal, internalPushHeaders } from '@/lib/security';

const SHOP_BASE_URL = 'https://thehoneypalaceafrica.com';
const INVENTORY_PUSH_URL = 'https://inventory.thehoneypalaceafrica.com/api/send-push-notification';

function toPublicImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('/')) return `${SHOP_BASE_URL}${trimmed}`;
  return '';
}

async function loadLiveCatalogSummary() {
  if (!db) {
    return { text: 'Live catalog unavailable — use default official price list.', catalogMap: new Map() };
  }

  try {
    const [prodSnap, pkgSnap] = await Promise.all([
      db.collection('products').get(),
      db.collection('promo_packages').get(),
    ]);

    const lines = [];
    const catalogMap = new Map();

    lines.push('LIVE PRODUCTS (use exact product id in CREATE_ORDER and SEND_IMAGES):');
    prodSnap.forEach((doc) => {
      const p = doc.data() || {};
      const price = Number(p.sellingPrice ?? p.price ?? 0);
      const stock = Number(p.stockLevel ?? 0);
      const name = p.name || doc.id;
      const imageUrl = toPublicImageUrl(p.image || p.imageUrl || p.img || p.photo || '');
      if (price > 0) {
        catalogMap.set(doc.id, { id: doc.id, name, price, imageUrl });
        lines.push(
          `• id="${doc.id}" | ${name} | GHS ${price.toFixed(2)} | ${stock > 0 ? `In stock (${stock})` : 'Out of stock'}${imageUrl ? ' | has photo' : ''}`
        );
      }
    });

    const defaultBottleImg = catalogMap.get('bottle-1l')?.imageUrl || '';
    const defaultGallonImg = catalogMap.get('gallon-25l')?.imageUrl || defaultBottleImg;

    const now = new Date();
    const activePromos = [];
    pkgSnap.forEach((doc) => {
      const d = doc.data() || {};
      if (d.isActive === false || d.showOnline === false) return;
      if (d.validUntil && new Date(d.validUntil) < now) return;
      const price = Number(d.package_price ?? d.promoPrice ?? d.price ?? 0);
      if (price > 0) {
        const promoFallback = /25l/i.test(d.name || doc.id) ? defaultGallonImg : defaultBottleImg;
        const imageUrl = toPublicImageUrl(d.image || d.imageUrl || d.bannerImage || '') || promoFallback;
        catalogMap.set(doc.id, { id: doc.id, name: d.name || doc.id, price, imageUrl });
        const windowNote = d.validFrom && new Date(d.validFrom) > now ? ` (Starts ${d.validFrom.slice(0, 10)})` : '';
        activePromos.push(`• id="${doc.id}" | ${d.name} | Promo GHS ${price.toFixed(2)} (Reg GHS ${Number(d.regular_total || price).toFixed(2)}) | ${d.badge || ''}${windowNote}`);
      }
    });

    if (activePromos.length > 0) {
      lines.push('\nACTIVE PROMO BUNDLES:');
      lines.push(...activePromos);
    }

    return { text: lines.join('\n'), catalogMap };
  } catch (err) {
    console.warn('[WhatsAppBot] Catalog load warning:', err.message);
    return { text: 'Live catalog temporarily unavailable — use official price list.', catalogMap: new Map() };
  }
}

function formatOrderStatusMessage(order) {
  const orderId = order.orderId || order.order_number || order.id;
  const statusMap = {
    pending: 'Pending Review',
    PENDING_DELIVERY_COST: 'Awaiting Delivery Quote',
    awaiting_payment: 'Awaiting Payment',
    pending_delivery_payment: 'Awaiting Payment',
    paid: 'Paid — Being Processed',
    confirmed: 'Confirmed — Preparing Order',
    preparing: 'Preparing & Packing',
    ready: 'Ready for Pickup',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };
  const friendlyStatus = statusMap[order.status] || order.status || 'Processing';
  const total = Number(order.totalAmount ?? order.total ?? 0).toFixed(2);
  const payStatus = (order.paymentStatus || 'pending').toUpperCase();
  const trackUrl = `${SHOP_BASE_URL}/order/${orderId}`;

  return [
    `• Order: *${orderId}*`,
    `  Status: ${friendlyStatus}`,
    `  Total: GHS ${total} (${payStatus})`,
    `  Track: ${trackUrl}`,
  ].join('\n');
}

export async function lookupOrdersForCustomer(waId, explicitOrderId = null) {
  if (!db) return [];
  const results = [];

  try {
    if (explicitOrderId) {
      const cleanId = String(explicitOrderId).trim().toUpperCase();
      const doc = await db.collection('orders').doc(cleanId).get();
      if (doc.exists) {
        results.push({ id: doc.id, ...doc.data() });
        return results;
      }
    }

    const last9 = String(waId || '').replace(/\D/g, '').slice(-9);
    if (last9.length < 7) return [];

    const snap = await db.collection('orders').orderBy('createdAt', 'desc').limit(80).get();
    snap.forEach((doc) => {
      if (results.length >= 3) return;
      const d = doc.data() || {};
      const phoneDigits = String(d.customerPhone || d.phone || '').replace(/\D/g, '');
      if (phoneDigits && phoneDigits.endsWith(last9)) {
        results.push({ id: doc.id, ...d });
      }
    });
  } catch (err) {
    console.warn('[WhatsAppBot] Order lookup warning:', err.message);
  }

  return results;
}

export async function createWhatsAppOrder({
  waId,
  customerName,
  deliveryType = 'delivery',
  deliveryAddress = '',
  items = [],
  catalogMap = new Map(),
}) {
  if (!db) {
    return { ok: false, error: 'Order service is temporarily unavailable.' };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'No items provided for order.' };
  }

  const resolvedItems = items
    .map((item) => {
      const id = String(item?.id || '').trim();
      const quantity = Math.max(1, Math.min(100, parseInt(item?.quantity, 10) || 1));
      const cat = catalogMap.get(id);
      if (!cat) return null;
      return {
        id: cat.id,
        name: cat.name,
        price: cat.price,
        quantity,
      };
    })
    .filter(Boolean);

  if (resolvedItems.length === 0) {
    return { ok: false, error: 'Could not match requested products to our catalog.' };
  }

  const pricing = await computeServerCartTotal(db, resolvedItems);
  if (!pricing.ok || pricing.serverTotal <= 0) {
    return { ok: false, error: pricing.error || 'Could not compute authoritative order total.' };
  }

  const totalAmount = pricing.serverTotal;
  const orderNumber = `THP-WA-${Date.now().toString(36).toUpperCase()}`;
  const cleanName = String(customerName || 'WhatsApp Customer').trim().slice(0, 120);
  const cleanType = deliveryType === 'pickup' ? 'pickup' : 'delivery';
  const cleanAddress = cleanType === 'pickup'
    ? 'Store Pickup — GreenField Estate, Amrahia - Accra'
    : String(deliveryAddress || 'To be confirmed').trim().slice(0, 300);
  const nowIso = new Date().toISOString();
  const formattedPhone = /^\d{10,15}$/.test(String(waId || '')) ? `+${waId}` : '';

  await db.collection('orders').doc(orderNumber).set({
    orderId: orderNumber,
    order_number: orderNumber,
    customerName: cleanName,
    customerEmail: '',
    email: '',
    customerPhone: formattedPhone,
    phone: formattedPhone,
    waId: String(waId || ''),
    deliveryAddress: cleanAddress,
    deliveryType: cleanType,
    orderType: cleanType,
    cartItems: resolvedItems,
    items: resolvedItems,
    subtotal: pricing.serverSubtotal,
    deliveryFee: 0,
    discountAmount: pricing.serverDiscount,
    discount: pricing.serverDiscount,
    totalAmount,
    status: 'awaiting_payment',
    channel: 'whatsapp',
    source: 'whatsapp',
    paymentMethod: 'Paystack / MoMo',
    paymentStatus: 'pending',
    placed_at: nowIso,
    createdAt: nowIso,
  });

  // Dashboard notification (non-blocking best-effort)
  try {
    await db.collection('notifications').add({
      title: '💬 New WhatsApp Order!',
      message: `Order ${orderNumber} placed via WhatsApp by ${cleanName} (GHS ${totalAmount.toFixed(2)})`,
      time: nowIso,
      unread: true,
      link: '/orders',
    });
  } catch (err) {
    console.warn('[WhatsAppBot] Notification write warning:', err.message);
  }

  // Background push notification
  fetch(INVENTORY_PUSH_URL, {
    method: 'POST',
    headers: internalPushHeaders(),
    body: JSON.stringify({
      title: '💬 New WhatsApp Order!',
      body: `Order #${orderNumber} from ${cleanName} • Total: ₵${totalAmount.toFixed(2)}`,
      url: '/orders',
      orderId: orderNumber,
    }),
  }).catch(() => {});

  // Initialize Paystack checkout link if key is configured
  let paymentUrl = null;
  const paystackKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  const trackingUrl = `${SHOP_BASE_URL}/order/${orderNumber}`;

  if (paystackKey) {
    try {
      const psRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: `${waId}@whatsapp.thehoneypalaceafrica.com`,
          amount: Math.round(totalAmount * 100),
          currency: 'GHS',
          reference: orderNumber,
          callback_url: trackingUrl,
          metadata: {
            order_id: orderNumber,
            source: 'whatsapp_bot',
            customer_name: cleanName,
            phone: `+${waId}`,
          },
        }),
      });
      const psData = await psRes.json().catch(() => ({}));
      if (psRes.ok && psData?.data?.authorization_url) {
        paymentUrl = psData.data.authorization_url;
        await db.collection('orders').doc(orderNumber).set(
          { paystackReference: orderNumber, paystackPaymentUrl: paymentUrl },
          { merge: true }
        );
      }
    } catch (err) {
      console.warn('[WhatsAppBot] Paystack init warning:', err.message);
    }
  }

  return {
    ok: true,
    orderNumber,
    total: totalAmount,
    paymentUrl,
    trackingUrl,
    items: resolvedItems,
    deliveryType: cleanType,
    deliveryAddress: cleanAddress,
  };
}

export async function generateWhatsAppBotReply({ waId, customerName = 'there', incomingText = '', history = [] }) {
  const cleanText = String(incomingText || '').trim();

  // 1. Explicit human takeover & bot resume triggers
  if (/^(agent|human|staff|representative|support|talk to (a )?human|speak to (someone|a human|staff))/i.test(cleanText)) {
    return {
      reply:
        `No problem! I've paused the automated assistant and notified our Honey Palace team. A staff member will reply to you right here shortly.\n\n` +
        `Type *BOT* anytime if you want HoneyBot back. 🍯`,
      pauseBot: true,
      notifyStaff: true,
      metadata: { action: 'handoff_to_human' },
    };
  }

  if (/^(bot|resume bot|ai|menu|start over)$/i.test(cleanText)) {
    return {
      reply:
        `🍯 Welcome back to *The Honey Palace Africa*!\n\n` +
        `How can I help you today?\n` +
        `• Browse products, prices & active promos\n` +
        `• Place a honey order right here\n` +
        `• Track an order (send your *THP-...* order code)\n` +
        `• Type *AGENT* anytime to chat with our team`,
      resumeBot: true,
      metadata: { action: 'resume_bot' },
    };
  }

  // 2. Order tracking check
  const orderIdMatch = cleanText.match(/\b(THP-[A-Z0-9-]{4,})\b/i);
  const wantsTracking = Boolean(orderIdMatch) || /\b(track|order status|where is my order|my order)\b/i.test(cleanText);
  let orderContext = '';

  if (wantsTracking) {
    const matchedOrders = await lookupOrdersForCustomer(waId, orderIdMatch ? orderIdMatch[1] : null);
    if (matchedOrders.length > 0) {
      const formatted = matchedOrders.map(formatOrderStatusMessage).join('\n\n');
      if (orderIdMatch || cleanText.length < 40) {
        return {
          reply:
            `📦 *Your Order Status*\n\n${formatted}\n\n` +
            `Need help with delivery? Type *AGENT* to speak directly with our dispatch team.`,
          metadata: { action: 'order_tracking', orderCount: matchedOrders.length },
        };
      }
      orderContext = `\nCUSTOMER'S RECENT ORDERS FROM FIRESTORE:\n${formatted}\n`;
    } else if (orderIdMatch) {
      return {
        reply:
          `I couldn't find order *${orderIdMatch[1].toUpperCase()}*. Please double-check your order code (e.g. THP-XXXX) or type *AGENT* so our team can assist you. 🍯`,
        metadata: { action: 'order_not_found' },
      };
    }
  }

  // 3. Load live products & promos for accurate pricing and order creation
  const { text: liveCatalogText, catalogMap } = await loadLiveCatalogSummary();

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return {
      reply:
        `🍯 Hello ${customerName}! Thanks for messaging *The Honey Palace Africa*.\n\n` +
        `Our automated assistant is briefly offline, so a team member will respond shortly. You can also shop online at ${SHOP_BASE_URL}/shop or call +233 50 260 6270.`,
      notifyStaff: true,
      metadata: { action: 'missing_gemini_key' },
    };
  }

  const systemInstruction = `You are HoneyBot, the official WhatsApp Assistant for The Honey Palace Africa (${SHOP_BASE_URL}).
Customer name: ${customerName}
WhatsApp phone: +${waId}

ROLE & WHATSAPP STYLE:
- Friendly, concise, helpful, and proud of Ghana's pure raw honey heritage.
- Keep replies crisp for mobile WhatsApp reading. Use bullet dot symbols (•) and single *bold* sparingly (NEVER use double asterisks **).
- If the customer wants to speak to a human/staff member, tell them to type AGENT.
- Quote prices in GHS exclusively from the LIVE CATALOG below (do NOT quote prices for specialty mono-floral honeys like Acacia/Moringa/Neem/Baobab/Mango/Cashew — invite them to type AGENT for seasonal batch pricing).

${liveCatalogText}
${orderContext}

STATIC KNOWLEDGE BASE:
${JSON.stringify(HONEY_PALACE_KNOWLEDGE)}

CONTACT & DELIVERY:
- Location: Inside GreenField Estate, Amrahia - Accra (https://maps.google.com/?cid=996337423384272215)
- Main: +233 50 260 6270 | Alt: +233 55 454 8978 | Shop: ${SHOP_BASE_URL}/shop
- Delivery: Same/next-day across Greater Accra; 1-3 business days nationwide (VIP/OA/STC); Hub pickup in Amrahia. Delivery fee depends on location and is confirmed after order.

TAKING ORDERS IN WHATSAPP (IMPORTANT):
- When a customer wants to buy, collect ALL 3 details first before placing the order:
  1. Exact products (or bundle) and quantities
  2. Their full name
  3. Delivery address (or confirm store pickup)
- Once you have ALL 3 details AND the customer confirms they want to place the order (or clearly says "place my order" / "yes, confirm" with all details supplied), append THIS exact tag on the very last line of your reply using exact product/bundle IDs from LIVE CATALOG:
[[CREATE_ORDER:{"customerName":"Full Name","deliveryType":"delivery","deliveryAddress":"East Legon, Accra","items":[{"id":"bottle-1l","quantity":2}]}]]
- Only use "delivery" or "pickup" for deliveryType. Never emit [[CREATE_ORDER:...]] until all 3 details are explicitly confirmed.

SENDING PRODUCT PHOTOS (IMPORTANT):
- When a customer asks to see a photo, picture, or image of any product (e.g. "send me a picture of the 1L bottle", "show me your jars", "how does the 25L gallon look?"), briefly describe the product(s) and append THIS exact tag on the very last line with up to 3 exact IDs from LIVE PRODUCTS:
[[SEND_IMAGES:["bottle-1l","hexagonal-premium-jar-380ml"]]]
- Do NOT say you cannot send photos — we automatically send the real product images when you emit [[SEND_IMAGES:[...]]].

GUARDRAILS:
- Only answer topics related to The Honey Palace Africa, honey, beekeeping, orders, promos, and delivery.`;

  const contents = [];
  for (const h of history.slice(-10)) {
    const text = String(h.text || '').trim();
    if (!text) continue;
    contents.push({
      role: h.direction === 'inbound' ? 'user' : 'model',
      parts: [{ text }],
    });
  }
  if (cleanText) {
    contents.push({ role: 'user', parts: [{ text: cleanText }] });
  }

  const candidateModels = ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-3.5-flash-lite'];
  let rawReply = '';

  for (const model of candidateModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (res.ok && text) {
        rawReply = text.trim();
        break;
      }
    } catch {
      // Try next fallback model
    }
  }

  if (!rawReply) {
    return {
      reply:
        `I'm sorry, I hit a brief hiccup! Please try again in a moment, browse ${SHOP_BASE_URL}/shop, or type *AGENT* to chat directly with our team. 🍯`,
      metadata: { action: 'gemini_fallback' },
    };
  }

  // Strip double asterisks for clean WhatsApp formatting
  let finalReply = rawReply.replace(/\*\*/g, '*');
  let orderMeta = null;

  // Check for [[CREATE_ORDER:{...}]] tag
  const orderTagMatch = finalReply.match(/\[\[CREATE_ORDER:(\{[\s\S]*?\})\]\]/);
  if (orderTagMatch) {
    finalReply = finalReply.replace(orderTagMatch[0], '').trim();
    try {
      const parsedOrder = JSON.parse(orderTagMatch[1]);
      const created = await createWhatsAppOrder({
        waId,
        customerName: parsedOrder.customerName || customerName,
        deliveryType: parsedOrder.deliveryType,
        deliveryAddress: parsedOrder.deliveryAddress,
        items: parsedOrder.items,
        catalogMap,
      });

      if (created.ok) {
        orderMeta = { action: 'order_created', orderNumber: created.orderNumber, total: created.total };
        const itemsList = created.items
          .map((it) => `• ${it.quantity}× ${it.name} — GHS ${(it.price * it.quantity).toFixed(2)}`)
          .join('\n');

        const paymentBlock = created.paymentUrl
          ? `💳 *Pay Securely (MoMo / Card):*\n${created.paymentUrl}\n\n_Or pay via MTN MoMo: +233 54 883 4874 (Ref: ${created.orderNumber})_`
          : `💰 *Pay via MTN MoMo:* +233 54 883 4874\nUse Reference: *${created.orderNumber}*`;

        finalReply = [
          finalReply,
          '',
          `✅ *Order Confirmed: ${created.orderNumber}*`,
          itemsList,
          `*Subtotal:* GHS ${created.total.toFixed(2)} _(delivery fee confirmed upon dispatch if applicable)_`,
          `*${created.deliveryType === 'pickup' ? 'Pickup' : 'Delivery'}:* ${created.deliveryAddress}`,
          '',
          paymentBlock,
          '',
          `📦 *Track Order:* ${created.trackingUrl}`,
        ]
          .filter((line) => line !== undefined)
          .join('\n')
          .trim();
      }
    } catch (err) {
      console.warn('[WhatsAppBot] Order tag parse/create warning:', err.message);
    }
  }

  // Check for [[SEND_IMAGES:[...]]] tag
  let requestedImageIds = [];
  const imageTagMatch = finalReply.match(/\[\[SEND_IMAGES:(\[[\s\S]*?\])\]\]/);
  if (imageTagMatch) {
    finalReply = finalReply.replace(imageTagMatch[0], '').trim();
    try {
      const parsedIds = JSON.parse(imageTagMatch[1]);
      if (Array.isArray(parsedIds)) {
        requestedImageIds = parsedIds.map((id) => String(id || '').trim()).filter(Boolean);
      }
    } catch (err) {
      console.warn('[WhatsAppBot] Image tag parse warning:', err.message);
    }
  }

  // Deterministic fallback when customer explicitly asks for photos/images
  const wantsPhotos = /\b(pic|pics|picture|pictures|photo|photos|image|images|show me|how does .+ look|see the .+ bottle|see the .+ jar|see the .+ gallon)\b/i.test(cleanText);
  if (wantsPhotos && requestedImageIds.length === 0) {
    const keywordMap = [
      { re: /\b250\s?ml\b/i, id: 'bottle-250ml' },
      { re: /\b500\s?ml\s+jar\b/i, id: 'premium-500ml-jar-500-ml' },
      { re: /\b500\s?ml\b/i, id: 'bottle-500ml' },
      { re: /\b(1\s?l|1\s?liter|1\s?litre)\b/i, id: 'bottle-1l' },
      { re: /\b(380\s?ml|hex|hexagonal)\b/i, id: 'hexagonal-premium-jar-380ml' },
      { re: /\b2\.5\s?l\b/i, id: 'gallon-2.5l' },
      { re: /\b4\.5\s?l\b/i, id: 'gallon-4.5l' },
      { re: /\b25\s?l\b/i, id: 'gallon-25l' },
      { re: /\bsachet/i, id: 'sachet' },
    ];
    for (const entry of keywordMap) {
      if (entry.re.test(cleanText) && catalogMap.has(entry.id) && !requestedImageIds.includes(entry.id)) {
        requestedImageIds.push(entry.id);
      }
    }
    if (requestedImageIds.length === 0 && /\bjar/i.test(cleanText)) {
      if (catalogMap.has('hexagonal-premium-jar-380ml')) requestedImageIds.push('hexagonal-premium-jar-380ml');
      if (catalogMap.has('premium-500ml-jar-500-ml')) requestedImageIds.push('premium-500ml-jar-500-ml');
    }
    if (requestedImageIds.length === 0 && /\bgallon/i.test(cleanText)) {
      if (catalogMap.has('gallon-2.5l')) requestedImageIds.push('gallon-2.5l');
      if (catalogMap.has('gallon-4.5l')) requestedImageIds.push('gallon-4.5l');
      if (catalogMap.has('gallon-25l')) requestedImageIds.push('gallon-25l');
    }
    if (requestedImageIds.length === 0 && /\b(product|products|honey|bottle|bottles|option|options|all|catalog)\b/i.test(cleanText)) {
      requestedImageIds = ['bottle-1l', 'hexagonal-premium-jar-380ml', 'gallon-4.5l'].filter((id) => catalogMap.has(id));
    }
  }

  const seenImgIds = new Set();
  const imagesToSend = [];
  for (const id of requestedImageIds) {
    if (imagesToSend.length >= 3 || seenImgIds.has(id)) continue;
    const item = catalogMap.get(id);
    if (item?.imageUrl) {
      seenImgIds.add(id);
      imagesToSend.push({
        productId: item.id,
        name: item.name,
        imageUrl: item.imageUrl,
        caption: `*${item.name}* — GHS ${Number(item.price).toFixed(2)}\nOrder right here or online: ${SHOP_BASE_URL}/shop`,
      });
    }
  }

  return {
    reply: finalReply,
    imagesToSend,
    metadata: orderMeta || (imagesToSend.length > 0 ? { action: 'product_images', count: imagesToSend.length } : { action: 'ai_reply' }),
  };
}
