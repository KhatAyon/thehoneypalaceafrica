'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import {
  Sparkles,
  ShoppingBag,
  Phone,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Truck,
  ShieldCheck,
  Award,
  ArrowRight,
  MessageCircle,
  QrCode,
  X,
  Printer,
  Gift,
  Snowflake
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const PROMO_START_MS = new Date('2026-12-19T00:00:00Z').getTime();
const PROMO_END_MS = new Date('2026-12-31T23:59:59Z').getTime();

/* ───── Christmas Mega Sale Packages (Exact Black Friday Rates) ───── */
const CHRISTMAS_PACKAGES = [
  {
    id: 'pkg-xmas-artisanal-duo',
    name: 'The Artisanal Duo',
    badge: '10% OFF • Save ₵13.50',
    tagline: 'Best Seller • Festive Gift Pairing',
    description: 'Our signature artisan honey pairing featuring the Premium 500ml Jar and Hexagonal Premium 380ml Jar. Crafted for Christmas gifting, gourmet dining, and daily wellness.',
    items: [
      { product_id: 'premium-500ml-jar-500-ml', product_name: 'Premium 500ml Jar', quantity: 1, unit_price: 70, image: '/assets/cloud/jar-500ml.jpg', spec: '500 ml glass jar' },
      { product_id: 'hexagonal-premium-jar-380ml', product_name: 'Hexagonal Premium Jar', quantity: 1, unit_price: 65, image: '/assets/cloud/8_vpcun9.jpg', spec: '380 ml hexagonal jar' }
    ],
    regular_total: 135.00,
    package_price: 121.50,
    savings: 13.50,
    discount_percent: 10,
    highlight: true,
  },
  {
    id: 'pkg-xmas-family-value',
    name: 'Family Value Pack',
    badge: '10% OFF • Save ₵29.50',
    tagline: 'Most Popular Household Bundle',
    description: 'High-value household stock pairing a 2.5L gallon with essential 1L and 500ml family bottles for everyday dining, festive baking, and natural remedies.',
    items: [
      { product_id: 'gallon-2.5l', product_name: '2.5L Honey Gallon', quantity: 1, unit_price: 170, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg', spec: '2.5 Liters Gallon' },
      { product_id: 'bottle-1l', product_name: '1L Honey Bottle', quantity: 1, unit_price: 80, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg', spec: '1000 ml Bottle' },
      { product_id: 'bottle-500ml', product_name: '500ml Honey Bottle', quantity: 1, unit_price: 45, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg', spec: '500 ml Bottle' }
    ],
    regular_total: 295.00,
    package_price: 265.50,
    savings: 29.50,
    discount_percent: 10,
    highlight: false,
  },
  {
    id: 'pkg-xmas-mega-family',
    name: 'The Mega Family Bundle',
    badge: '10% OFF • Save ₵59.50',
    tagline: 'Large Household Bulk Reserve',
    description: 'Ultimate bulk reserve featuring 4.5L & 2.5L gallons alongside 1L & 500ml daily bottles. Zero compromise on volume and raw unheated purity.',
    items: [
      { product_id: 'gallon-4.5l', product_name: '4.5L Honey Gallon', quantity: 1, unit_price: 300, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg', spec: '4.5 Liters Big Gallon' },
      { product_id: 'gallon-2.5l', product_name: '2.5L Honey Gallon', quantity: 1, unit_price: 170, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg', spec: '2.5 Liters Gallon' },
      { product_id: 'bottle-1l', product_name: '1L Honey Bottle', quantity: 1, unit_price: 80, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg', spec: '1000 ml Bottle' },
      { product_id: 'bottle-500ml', product_name: '500ml Honey Bottle', quantity: 1, unit_price: 45, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg', spec: '500 ml Bottle' }
    ],
    regular_total: 595.00,
    package_price: 535.50,
    savings: 59.50,
    discount_percent: 10,
    highlight: false,
  },
  {
    id: 'pkg-xmas-ultimate-reserve',
    name: 'Ultimate Honey Reserve',
    badge: '10% OFF • Save ₵73',
    tagline: 'The Complete Connoisseur Suite',
    description: 'The definitive all-in-one Honey Palace collection. Includes luxury glass jars, daily pour bottles, and bulk culinary gallons for home or hospitality.',
    items: [
      { product_id: 'premium-500ml-jar-500-ml', product_name: 'Premium 500ml Jar', quantity: 1, unit_price: 70, image: '/assets/cloud/jar-500ml.jpg', spec: '500 ml glass jar' },
      { product_id: 'hexagonal-premium-jar-380ml', product_name: 'Hexagonal Premium Jar', quantity: 1, unit_price: 65, image: '/assets/cloud/8_vpcun9.jpg', spec: '380 ml hexagonal jar' },
      { product_id: 'gallon-4.5l', product_name: '4.5L Honey Gallon', quantity: 1, unit_price: 300, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg', spec: '4.5 Liters Gallon' },
      { product_id: 'gallon-2.5l', product_name: '2.5L Honey Gallon', quantity: 1, unit_price: 170, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg', spec: '2.5 Liters Gallon' },
      { product_id: 'bottle-1l', product_name: '1L Honey Bottle', quantity: 1, unit_price: 80, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg', spec: '1000 ml Bottle' },
      { product_id: 'bottle-500ml', product_name: '500ml Honey Bottle', quantity: 1, unit_price: 45, image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg', spec: '500 ml Bottle' }
    ],
    regular_total: 730.00,
    package_price: 657.00,
    savings: 73.00,
    discount_percent: 10,
    highlight: false,
  },
  {
    id: 'pkg-xmas-25l-gallon',
    name: '25L Honey Gallon (Wholesale)',
    badge: '8% OFF • Save ₵120',
    tagline: 'Commercial & Bulk Reserve • 8% OFF',
    description: '25-Litre food-grade jerrican of 100% raw, unadulterated Ghanaian multifloral honey. Ideal for commercial kitchens, bakeries, hotels, and bulk buyers.',
    items: [
      { product_id: 'gallon-25l', product_name: '25L Honey Gallon', quantity: 1, unit_price: 1500, image: '/assets/cloud/gallon-25l.jpg', spec: '25 Liters Jerrycan' }
    ],
    regular_total: 1500.00,
    package_price: 1380.00,
    savings: 120.00,
    discount_percent: 8,
    highlight: false,
  }
];

function computeCountdownState() {
  const now = Date.now();
  let phase = 'live';
  let diff = 0;

  if (now < PROMO_START_MS) {
    phase = 'upcoming';
    diff = PROMO_START_MS - now;
  } else if (now <= PROMO_END_MS) {
    phase = 'live';
    diff = PROMO_END_MS - now;
  } else {
    phase = 'ended';
    diff = 0;
  }

  return {
    phase,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function ChristmasPublicPage() {
  const { addToCart, setCartOpen } = useCart();
  const [packages, setPackages] = useState(CHRISTMAS_PACKAGES);
  const [copiedId, setCopiedId] = useState(null);
  const [qrModalPkg, setQrModalPkg] = useState(null);
  const [timeState, setTimeState] = useState({ phase: 'upcoming', days: 0, hours: 0, minutes: 0, seconds: 0 });

  const WHATSAPP_PHONE = '233502606270';

  useEffect(() => {
    const updateCountdown = () => setTimeState(computeCountdownState());
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch('/api/bundles')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.bundles) && data.bundles.length > 0) {
          const xmas = data.bundles.filter(
            (b) => b.campaign === 'Christmas Sales' || b.id?.startsWith('pkg-xmas-')
          );
          if (xmas.length > 0) {
            const fbMap = new Map(CHRISTMAS_PACKAGES.map((p) => [p.id, p]));
            const merged = xmas.map((b) => {
              const fb = fbMap.get(b.id);
              const mergedItems = (b.items || fb?.items || []).map((item, idx) => {
                const fbItem = fb?.items?.find((f) => f.product_id === item.product_id) || fb?.items?.[idx];
                return {
                  ...item,
                  image: item.image || fbItem?.image || '/assets/cloud/jar-500ml.jpg',
                  spec: item.spec || fbItem?.spec || '',
                };
              });
              return {
                ...fb,
                ...b,
                tagline: b.tagline || fb?.tagline || '',
                items: mergedItems,
                highlight: b.id === 'pkg-xmas-artisanal-duo',
              };
            });
            merged.sort((a, b) => (a.package_price || 0) - (b.package_price || 0));
            setPackages(merged);
          }
        }
      })
      .catch(() => {});
  }, []);

  const isUpcoming = timeState.phase === 'upcoming';
  const isEnded = timeState.phase === 'ended';
  const canPurchaseOnline = timeState.phase === 'live';

  const handleAddToCart = (pkg) => {
    if (!canPurchaseOnline) return;
    addToCart(`bundle-${pkg.id}`, {
      id: `bundle-${pkg.id}`,
      name: pkg.name,
      price: Number(pkg.package_price),
      image: pkg.items?.[0]?.image || '/assets/cloud/jar-500ml.jpg',
      spec: `${pkg.items?.length || 2} Products Christmas Bundle`
    });
    if (setCartOpen) setCartOpen(true);
  };

  const handleCopy = (pkg) => {
    const itemsText = (pkg.items || [])
      .map(it => `• ${it.quantity}x ${it.product_name} (GHS ${it.unit_price})`)
      .join('\n');
    const text = `🎄 *The Honey Palace - Christmas Deal*\n*Package:* ${pkg.name}\n*Christmas Price:* GHS ${Number(pkg.package_price).toFixed(2)} (Regular: GHS ${Number(pkg.regular_total).toFixed(2)} | Save GHS ${Number(pkg.savings).toFixed(2)})\n\n*Included Items:*\n${itemsText}\n\nOrder online: https://thehoneypalaceafrica.com/christmas\nOr via WhatsApp: https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(`I would like to order the Christmas deal: ${pkg.name}`)}`;
    navigator.clipboard.writeText(text);
    setCopiedId(pkg.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const getWhatsAppLink = (pkg) => {
    const verb = isUpcoming ? 'pre-order' : 'order';
    const msg = `Hello The Honey Palace! 🎄🍯\nI want to ${verb} your Christmas deal: *${pkg.name}* for *GHS ${Number(pkg.package_price).toFixed(2)}* (Save GHS ${Number(pkg.savings).toFixed(2)}).\nPlease confirm stock availability and delivery to my location.`;
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
  };

  const pad = (n) => String(n).padStart(2, '0');

  const pillText = isUpcoming
    ? 'Christmas Mega Sale • Starts Sat, 19th Dec • 10% OFF Bundles & 8% OFF 25L'
    : isEnded
      ? 'Christmas Mega Sale • Ended 31st Dec 2026'
      : 'Christmas Mega Sale Live • 10% OFF Bundles & 8% OFF 25L';

  const countdownCaption = isUpcoming
    ? 'Starts Saturday, 19th December 2026 — Runs through Thursday, 31st December 2026'
    : timeState.phase === 'live'
      ? 'Live Now — Ends Thursday, 31st December 2026'
      : 'Christmas Sale Ended on 31st December 2026';

  return (
    <div style={{ minHeight: '100vh', background: '#fdfbf6', color: '#18181b', fontFamily: "'Poppins', sans-serif" }}>
      {/* ── DARK LUXURY HERO (Matches Homepage & Shop Aesthetics) ── */}
      <section
        className="theme-dark-section"
        style={{
          background: 'linear-gradient(160deg, #161004 0%, #09090b 65%, #1c1205 100%)',
          color: '#ffffff',
          paddingTop: '124px',
          paddingBottom: '64px',
          position: 'relative',
          overflow: 'hidden',
          borderBottom: '3px solid #ffa200',
        }}
      >
        {/* Subtle golden ambient glow */}
        <div
          style={{
            position: 'absolute',
            top: '-60px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '720px',
            height: '360px',
            background: 'radial-gradient(circle, rgba(255,162,0,0.22) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', maxWidth: '960px', margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          {/* Event Pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '7px 18px',
              borderRadius: '999px',
              background: 'rgba(220, 38, 38, 0.16)',
              border: '1px solid rgba(255, 162, 0, 0.55)',
              color: '#fbbf24',
              fontSize: '0.72rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1.2px',
              marginBottom: '22px',
            }}
          >
            <Snowflake style={{ width: 14, height: 14, color: '#ffa200' }} />
            <span>{pillText}</span>
          </div>

          <h1
            style={{
              fontFamily: "'Syne', 'Poppins', sans-serif",
              fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              margin: '0 0 18px',
              color: '#ffffff',
            }}
          >
            Golden Harvest<br />
            <span
              style={{
                background: 'linear-gradient(90deg, #ffa200 0%, #fde047 50%, #ffa200 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Christmas Bundles
            </span>
          </h1>

          <p
            style={{
              fontSize: '1.05rem',
              color: '#d4d4d8',
              maxWidth: '640px',
              margin: '0 auto 36px',
              lineHeight: 1.65,
              fontWeight: 400,
            }}
          >
            Pure, raw, unadulterated Ghanaian honey curated into festive gift duos, family value gallons, and commercial reserves — at our Black Friday rates for the holidays.
          </p>

          {/* Glassmorphic Countdown Timer */}
          <div
            style={{
              maxWidth: '480px',
              margin: '0 auto',
              background: 'rgba(255, 255, 255, 0.04)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 162, 0, 0.35)',
              borderRadius: '22px',
              padding: '20px 24px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              {[
                { val: pad(timeState.days), label: 'Days', color: '#ffa200' },
                { val: pad(timeState.hours), label: 'Hours', color: '#ffffff' },
                { val: pad(timeState.minutes), label: 'Mins', color: '#ffffff' },
                { val: pad(timeState.seconds), label: 'Secs', color: '#fde047' },
              ].map((unit, idx) => (
                <React.Fragment key={unit.label}>
                  {idx > 0 && <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'rgba(255,162,0,0.4)' }}>:</span>}
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div
                      style={{
                        fontSize: 'clamp(1.6rem, 3.2vw, 2.2rem)',
                        fontWeight: 800,
                        color: unit.color,
                        fontVariantNumeric: 'tabular-nums',
                        lineHeight: 1.1,
                      }}
                    >
                      {unit.val}
                    </div>
                    <div
                      style={{
                        fontSize: '0.65rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        color: '#a1a1aa',
                        fontWeight: 700,
                        marginTop: '4px',
                      }}
                    >
                      {unit.label}
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div
              style={{
                marginTop: '14px',
                paddingTop: '12px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.72rem',
                color: '#d4d4d8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Clock style={{ width: 14, height: 14, color: '#ffa200', flexShrink: 0 }} />
              <span>{countdownCaption}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST BAR ON WARM CREAM ── */}
      <section style={{ background: '#ffffff', borderBottom: '1px solid #f1ead8', padding: '28px 24px' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
          }}
        >
          {[
            { icon: <ShieldCheck style={{ width: 22, height: 22, color: '#d07b00' }} />, title: '100% Raw & Unheated', sub: 'Zero added sugars or syrups' },
            { icon: <Award style={{ width: 22, height: 22, color: '#d07b00' }} />, title: 'FDA Certified Quality', sub: 'Lab tested Ghanaian apiculture' },
            { icon: <Truck style={{ width: 22, height: 22, color: '#d07b00' }} />, title: 'Nationwide Delivery', sub: 'Fast doorstep dispatch' },
            { icon: <CheckCircle2 style={{ width: 22, height: 22, color: '#d07b00' }} />, title: 'Purity Guaranteed', sub: 'Sealed at source in Ghana' },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '10px 14px',
                borderRadius: '14px',
                background: '#fdfbf6',
                border: '1px solid #f3ebd3',
              }}
            >
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  background: '#fef3c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </div>
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#18181b' }}>{item.title}</div>
                <div style={{ fontSize: '0.72rem', color: '#71717a' }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CURATED PACKAGES SHOWCASE ── */}
      <section style={{ padding: '72px 24px 90px', maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 52px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.72rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              color: '#b91c1c',
              background: '#fee2e2',
              padding: '6px 14px',
              borderRadius: '999px',
              marginBottom: '14px',
            }}
          >
            <Gift style={{ width: 13, height: 13 }} />
            Curated Christmas Combos
          </span>
          <h2
            style={{
              fontFamily: "'Syne', 'Poppins', sans-serif",
              fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)',
              fontWeight: 800,
              color: '#18181b',
              margin: '0 0 12px',
              lineHeight: 1.15,
            }}
          >
            Choose Your Christmas Package
          </h2>
          <p style={{ fontSize: '0.95rem', color: '#52525b', lineHeight: 1.6, margin: 0 }}>
            {isUpcoming
              ? 'Preview our festive bundles now — online checkout opens Saturday, 19th December 2026, or pre-order today via WhatsApp.'
              : 'Add directly to your shopping cart for instant online checkout, or order in one tap via WhatsApp.'}
          </p>
        </div>

        {/* 2-Column Responsive Bundle Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))',
            gap: '32px',
          }}
        >
          {packages.map((pkg) => {
            const isHighlight = pkg.highlight || pkg.id === 'pkg-xmas-artisanal-duo';
            return (
              <div
                key={pkg.id}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  background: '#ffffff',
                  borderRadius: '28px',
                  border: isHighlight ? '2px solid #ffa200' : '1px solid #ece3cb',
                  boxShadow: isHighlight
                    ? '0 24px 60px rgba(208, 123, 0, 0.14), 0 4px 16px rgba(0, 0, 0, 0.04)'
                    : '0 12px 35px rgba(26, 18, 4, 0.05)',
                  overflow: 'visible',
                }}
              >
                {isHighlight && (
                  <div
                    className="theme-dark-section"
                    style={{
                      position: 'absolute',
                      top: '-14px',
                      right: '24px',
                      background: 'linear-gradient(90deg, #991b1b 0%, #18181b 100%)',
                      color: '#ffa200',
                      border: '1.5px solid #ffa200',
                      padding: '6px 16px',
                      borderRadius: '999px',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
                      zIndex: 3,
                    }}
                  >
                    <Sparkles style={{ width: 13, height: 13 }} />
                    <span>Best Seller • 10% OFF</span>
                  </div>
                )}

                <div>
                  {/* ── Studio Product Montage Showcase ── */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 55%, #fffdf7 100%)',
                      borderTopLeftRadius: '26px',
                      borderTopRightRadius: '26px',
                      padding: '28px 24px 22px',
                      borderBottom: '1px solid #f5ebd1',
                      position: 'relative',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                      <div
                        className="theme-dark-section"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: isHighlight ? '#ffa200' : '#18181b',
                          color: isHighlight ? '#000000' : '#ffffff',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          padding: '5px 13px',
                          borderRadius: '999px',
                          letterSpacing: '0.3px',
                        }}
                      >
                        <span style={{ color: isHighlight ? '#000000' : '#ffffff' }}>
                          {pkg.badge || `Save ₵${Number(pkg.savings || 0).toFixed(0)}`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setQrModalPkg(pkg)}
                        title="Show Stand Card / QR Code"
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          background: '#ffffff',
                          border: '1px solid #e7dec6',
                          color: '#52525b',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                        }}
                      >
                        <QrCode style={{ width: 17, height: 17 }} />
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                        minHeight: '110px',
                      }}
                    >
                      {(pkg.items || []).map((it, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && (
                            <span style={{ fontWeight: 800, color: '#d07b00', fontSize: '1rem' }}>+</span>
                          )}
                          <div
                            style={{
                              width: pkg.items.length === 1 ? '120px' : pkg.items.length > 4 ? '62px' : '78px',
                              height: pkg.items.length === 1 ? '120px' : pkg.items.length > 4 ? '62px' : '78px',
                              background: '#ffffff',
                              borderRadius: '16px',
                              padding: '6px',
                              border: '1px solid rgba(208, 123, 0, 0.18)',
                              boxShadow: '0 6px 16px rgba(0, 0, 0, 0.06)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <img
                              src={it.image}
                              alt={it.product_name}
                              style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '10px' }}
                            />
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* ── Card Details Body ── */}
                  <div style={{ padding: '26px 28px 20px' }}>
                    <div style={{ marginBottom: '16px' }}>
                      {pkg.tagline && (
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#d07b00', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '4px' }}>
                          {pkg.tagline}
                        </div>
                      )}
                      <h3
                        style={{
                          fontFamily: "'Syne', 'Poppins', sans-serif",
                          fontSize: '1.55rem',
                          fontWeight: 800,
                          color: '#18181b',
                          margin: 0,
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {pkg.name}
                      </h3>
                    </div>

                    {/* Price Strip */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '12px',
                        padding: '14px 18px',
                        background: '#fdfbf6',
                        border: '1px solid #f1ead8',
                        borderRadius: '16px',
                        marginBottom: '18px',
                      }}
                    >
                      <div>
                        <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#71717a' }}>
                          Christmas Price
                        </span>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '2px' }}>
                          <span style={{ fontSize: '1.85rem', fontWeight: 900, color: '#18181b' }}>
                            ₵{Number(pkg.package_price).toFixed(2)}
                          </span>
                          <span style={{ fontSize: '0.95rem', textDecoration: 'line-through', color: '#a1a1aa', fontWeight: 600 }}>
                            ₵{Number(pkg.regular_total).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          color: '#15803d',
                          background: '#dcfce7',
                          border: '1px solid #bbf7d0',
                          padding: '6px 12px',
                          borderRadius: '999px',
                        }}
                      >
                        Save ₵{Number(pkg.savings).toFixed(2)}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.86rem', color: '#52525b', lineHeight: 1.6, margin: '0 0 20px' }}>
                      {pkg.description}
                    </p>

                    {/* Included Items List */}
                    <div>
                      <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>
                        Included in this bundle ({pkg.items?.length || 0} items):
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {(pkg.items || []).map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '8px 12px',
                              borderRadius: '12px',
                              background: '#faf8f3',
                              border: '1px solid #f1ead8',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <CheckCircle2 style={{ width: 15, height: 15, color: '#d07b00', flexShrink: 0 }} />
                              <div>
                                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#18181b' }}>
                                  {item.quantity} × {item.product_name}
                                </span>
                                {item.spec && (
                                  <span style={{ fontSize: '0.7rem', color: '#71717a', marginLeft: '6px' }}>
                                    ({item.spec})
                                  </span>
                                )}
                              </div>
                            </div>
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#52525b' }}>
                              ₵{Number(item.unit_price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Card Actions Footer ── */}
                <div style={{ padding: '12px 28px 28px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(pkg)}
                      disabled={!canPurchaseOnline}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '14px 16px',
                        background: canPurchaseOnline ? '#ffa200' : '#e4e4e7',
                        color: canPurchaseOnline ? '#000000' : '#71717a',
                        fontWeight: 800,
                        fontSize: '0.84rem',
                        borderRadius: '14px',
                        border: 'none',
                        cursor: canPurchaseOnline ? 'pointer' : 'not-allowed',
                        boxShadow: canPurchaseOnline ? '0 6px 18px rgba(255, 162, 0, 0.28)' : 'none',
                      }}
                    >
                      <ShoppingBag style={{ width: 16, height: 16 }} />
                      <span>{isUpcoming ? 'Available Sat, 19 Dec' : isEnded ? 'Offer Ended' : 'Add to Cart'}</span>
                    </button>

                    <a
                      href={getWhatsAppLink(pkg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="theme-dark-section"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '14px 16px',
                        background: '#18181b',
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        borderRadius: '14px',
                        textDecoration: 'none',
                      }}
                    >
                      <MessageCircle style={{ width: 16, height: 16, color: '#4ade80' }} />
                      <span>{isUpcoming ? 'Pre-Order on WhatsApp' : 'WhatsApp Order'}</span>
                    </a>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleCopy(pkg)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '10px 12px',
                        background: '#ffffff',
                        border: '1px solid #e4e4e7',
                        borderRadius: '12px',
                        color: '#52525b',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {copiedId === pkg.id ? (
                        <><Check style={{ width: 14, height: 14, color: '#16a34a' }} /><span style={{ color: '#16a34a' }}>Copied!</span></>
                      ) : (
                        <><Copy style={{ width: 14, height: 14 }} /><span>Copy Deal</span></>
                      )}
                    </button>

                    <a
                      href={`tel:${WHATSAPP_PHONE}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '10px 12px',
                        background: '#ffffff',
                        border: '1px solid #e4e4e7',
                        borderRadius: '12px',
                        color: '#52525b',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      <Phone style={{ width: 14, height: 14, color: '#d07b00' }} />
                      <span>Call to Order</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA to Shop */}
        <div style={{ textAlign: 'center', marginTop: '56px' }}>
          <Link
            href="/shop"
            className="theme-dark-section"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '15px 28px',
              borderRadius: '999px',
              background: '#18181b',
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.12)',
            }}
          >
            <span>Explore All Individual Jars, Bottles &amp; Gallons</span>
            <ArrowRight style={{ width: 16, height: 16, color: '#ffa200' }} />
          </Link>
        </div>
      </section>

      {/* ── QR Code Stand Card Modal ── */}
      {qrModalPkg && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setQrModalPkg(null)}
        >
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #ece3cb',
              padding: '32px',
              borderRadius: '26px',
              maxWidth: '380px',
              width: '100%',
              textAlign: 'center',
              position: 'relative',
              boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrModalPkg(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                padding: '6px',
                borderRadius: '999px',
                background: '#f4f4f5',
                border: 'none',
                color: '#52525b',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X style={{ width: 16, height: 16 }} />
            </button>

            <div>
              <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#d07b00', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Scan to Order on WhatsApp
              </span>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#18181b', margin: '0 0 4px' }}>{qrModalPkg.name}</h4>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#d07b00', marginBottom: '20px', display: 'block' }}>
                ₵{Number(qrModalPkg.package_price).toFixed(2)}
              </span>
            </div>

            <div style={{ background: '#fdfbf6', padding: '16px', borderRadius: '18px', border: '1px solid #ece3cb', display: 'inline-block', marginBottom: '16px' }}>
              <QRCodeSVG value={getWhatsAppLink(qrModalPkg)} size={200} level="Q" bgColor="#fdfbf6" fgColor="#18181b" />
            </div>

            <p style={{ fontSize: '0.75rem', color: '#71717a', marginBottom: '18px' }}>
              Point your smartphone camera at this code to open WhatsApp with your pre-filled Christmas order.
            </p>

            <button
              type="button"
              onClick={() => window.print()}
              className="theme-dark-section"
              style={{
                width: '100%',
                padding: '11px',
                background: '#18181b',
                border: 'none',
                borderRadius: '12px',
                color: '#ffffff',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <Printer style={{ width: 14, height: 14 }} /> Print Stand Card
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
