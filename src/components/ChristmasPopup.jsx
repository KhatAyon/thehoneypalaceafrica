'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Snowflake, ArrowRight, X, ShoppingBag } from 'lucide-react';

const PROMO_START_MS = new Date('2026-12-19T00:00:00Z').getTime();
const PROMO_END_MS = new Date('2026-12-31T23:59:59Z').getTime();

export default function ChristmasPopup() {
  const pathname = usePathname();
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  const now = Date.now();
  const isUpcoming = now < PROMO_START_MS;
  const isExpired = now > PROMO_END_MS;

  useEffect(() => {
    if (isExpired) {
      setVisible(false);
      return;
    }

    // Do not show on Christmas/Black Friday promo pages, checkout, receipts, or order tracking
    const excluded = ['/christmas', '/promos/christmas', '/black-friday', '/promos/black-friday', '/checkout', '/receipt', '/order'];
    if (excluded.some((p) => pathname?.startsWith(p))) {
      setVisible(false);
      return;
    }

    // Respect per-session dismissal
    try {
      if (sessionStorage.getItem('thp_xmas_popup_dismissed') === '1') {
        return;
      }
    } catch (_) {}

    const timer = setTimeout(() => {
      setVisible(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, [pathname, isExpired]);

  const dismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem('thp_xmas_popup_dismissed', '1');
    } catch (_) {}
  };

  const handleNavigate = () => {
    dismiss();
    router.push('/christmas');
  };

  if (!visible || isExpired) return null;

  return (
    <div
      onClick={dismiss}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
        animation: 'fadeIn 0.28s ease-out',
      }}
    >
      <div
        className="theme-dark-section"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '480px',
          borderRadius: '28px',
          overflow: 'hidden',
          background: '#110c04',
          border: '1.5px solid rgba(255, 162, 0, 0.55)',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.75), 0 0 50px rgba(255, 162, 0, 0.18)',
          fontFamily: "'Poppins', sans-serif",
          color: '#ffffff',
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close Christmas popup"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            zIndex: 10,
            width: '34px',
            height: '34px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X style={{ width: 16, height: 16 }} />
        </button>

        {/* Top Hero Banner with Product Montage */}
        <div
          onClick={handleNavigate}
          style={{
            cursor: 'pointer',
            position: 'relative',
            background: 'radial-gradient(circle at 50% 0%, #3a180a 0%, #140e04 75%, #0c0802 100%)',
            padding: '28px 24px 22px',
            textAlign: 'center',
            borderBottom: '1px solid rgba(255, 162, 0, 0.22)',
          }}
        >
          {/* Promo Pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: '#ffa200',
              color: '#000000',
              fontSize: '0.68rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '0.9px',
              padding: '5px 14px',
              borderRadius: '999px',
              marginBottom: '14px',
              boxShadow: '0 4px 16px rgba(255, 162, 0, 0.35)',
            }}
          >
            <Snowflake style={{ width: 13, height: 13, color: '#000000' }} />
            <span style={{ color: '#000000' }}>Christmas Mega Sale</span>
          </div>

          <h2
            style={{
              fontFamily: "'Syne', 'Poppins', sans-serif",
              fontSize: 'clamp(1.55rem, 4vw, 2rem)',
              fontWeight: 800,
              lineHeight: 1.12,
              margin: '0 0 8px',
              color: '#ffffff',
            }}
          >
            Save{' '}
            <span style={{ color: '#ffa200' }}>10% OFF</span>
            <br />
            All Honey Bundles
          </h2>

          <p
            style={{
              fontSize: '0.8rem',
              color: '#d4d4d8',
              margin: '0 auto 18px',
              maxWidth: '360px',
              lineHeight: 1.5,
            }}
          >
            {isUpcoming
              ? '10% OFF all curated bundles + 8% OFF 25L Wholesale Gallons — Starts Saturday, 19th Dec until 31st Dec 2026!'
              : '10% OFF all curated bundles + 8% OFF 25L Wholesale Gallons — Live now until 31st Dec 2026!'}
          </p>

          {/* Product Thumbnail Montage */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            {[
              { src: '/assets/cloud/jar-500ml.jpg', alt: 'Premium 500ml Jar' },
              { src: '/assets/cloud/8_vpcun9.jpg', alt: 'Hexagonal 380ml Jar' },
              { src: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg', alt: '2.5L Gallon' },
            ].map((img, i) => (
              <div
                key={i}
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '14px',
                  background: '#ffffff',
                  padding: '5px',
                  border: '1.5px solid rgba(255, 162, 0, 0.5)',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '9px' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Highlighted Deals Preview + CTA */}
        <div style={{ padding: '20px 24px 24px', background: '#0e0a04' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
            <div
              onClick={handleNavigate}
              style={{
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 162, 0, 0.3)',
                borderRadius: '14px',
                padding: '10px 12px',
              }}
            >
              <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#ffa200', textTransform: 'uppercase', display: 'block' }}>
                10% OFF • Best Seller
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ffffff', display: 'block', margin: '2px 0' }}>
                The Artisanal Duo
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 900, color: '#ffa200' }}>₵121.50</span>
                <span style={{ fontSize: '0.7rem', color: '#71717a', textDecoration: 'line-through' }}>₵135.00</span>
              </div>
            </div>

            <div
              onClick={handleNavigate}
              style={{
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '14px',
                padding: '10px 12px',
              }}
            >
              <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#4ade80', textTransform: 'uppercase', display: 'block' }}>
                10% OFF • Save ₵29.50
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ffffff', display: 'block', margin: '2px 0' }}>
                Family Value Pack
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 900, color: '#ffffff' }}>₵265.50</span>
                <span style={{ fontSize: '0.7rem', color: '#71717a', textDecoration: 'line-through' }}>₵295.00</span>
              </div>
            </div>
          </div>

          <Link
            href="/christmas"
            onClick={dismiss}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%',
              padding: '14px 20px',
              borderRadius: '14px',
              background: 'linear-gradient(90deg, #ffa200 0%, #fbbf24 100%)',
              color: '#000000',
              fontWeight: 900,
              fontSize: '0.92rem',
              textDecoration: 'none',
              boxShadow: '0 8px 24px rgba(255, 162, 0, 0.3)',
              marginBottom: '10px',
            }}
          >
            <ShoppingBag style={{ width: 17, height: 17, color: '#000000' }} />
            <span style={{ color: '#000000' }}>{isUpcoming ? 'Preview Christmas Deals' : 'Shop Christmas Deals'}</span>
            <ArrowRight style={{ width: 17, height: 17, color: '#000000' }} />
          </Link>

          <button
            type="button"
            onClick={dismiss}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              color: '#a1a1aa',
              fontSize: '0.74rem',
              fontWeight: 600,
              padding: '6px',
              cursor: 'pointer',
            }}
          >
            Maybe later, continue browsing
          </button>
        </div>
      </div>
    </div>
  );
}
