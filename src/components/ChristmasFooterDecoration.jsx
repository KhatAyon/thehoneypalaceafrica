'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const PROMO_END_MS = new Date('2026-12-31T23:59:59Z').getTime();

const GARLAND_BULBS = [
  { cx: 52, cy: 36, color: '#ffa200', delay: '0s' },
  { cx: 118, cy: 48, color: '#ef4444', delay: '0.4s' },
  { cx: 184, cy: 46, color: '#22c55e', delay: '0.8s' },
  { cx: 250, cy: 36, color: '#fde047', delay: '1.2s' },
  { cx: 318, cy: 44, color: '#ef4444', delay: '0.2s' },
  { cx: 386, cy: 50, color: '#ffa200', delay: '0.9s' },
  { cx: 454, cy: 42, color: '#22c55e', delay: '1.4s' },
  { cx: 522, cy: 34, color: '#fde047', delay: '0.5s' },
  { cx: 590, cy: 46, color: '#ef4444', delay: '1.1s' },
  { cx: 658, cy: 50, color: '#ffa200', delay: '0.3s' },
  { cx: 720, cy: 44, color: '#22c55e', delay: '0.7s' },
  { cx: 782, cy: 34, color: '#fde047', delay: '1.3s' },
  { cx: 850, cy: 44, color: '#ef4444', delay: '0.1s' },
  { cx: 918, cy: 50, color: '#ffa200', delay: '1.0s' },
  { cx: 986, cy: 42, color: '#22c55e', delay: '0.6s' },
  { cx: 1054, cy: 34, color: '#fde047', delay: '1.5s' },
  { cx: 1122, cy: 46, color: '#ef4444', delay: '0.35s' },
  { cx: 1190, cy: 50, color: '#ffa200', delay: '0.85s' },
  { cx: 1258, cy: 42, color: '#22c55e', delay: '1.25s' },
  { cx: 1326, cy: 36, color: '#fde047', delay: '0.55s' },
  { cx: 1392, cy: 46, color: '#ef4444', delay: '0.95s' },
];

const TREES = [
  { x: 70, scale: 0.92, shade: '#14532d', highlight: '#166534', star: true },
  { x: 135, scale: 0.72, shade: '#0f3f24', highlight: '#15803d', star: false },
  { x: 245, scale: 0.8, shade: '#14532d', highlight: '#15803d', star: false },
  { x: 430, scale: 0.68, shade: '#0f3f24', highlight: '#166534', star: false },
  { x: 645, scale: 0.78, shade: '#14532d', highlight: '#158034', star: true },
  { x: 805, scale: 0.72, shade: '#0f3f24', highlight: '#166534', star: false },
  { x: 1020, scale: 0.85, shade: '#14532d', highlight: '#15803d', star: true },
  { x: 1215, scale: 0.74, shade: '#0f3f24', highlight: '#166534', star: false },
  { x: 1345, scale: 0.95, shade: '#14532d', highlight: '#166534', star: true },
];

const GIFTS = [
  { x: 175, y: 84, w: 22, h: 20, box: '#dc2626', ribbon: '#fde047' },
  { x: 203, y: 89, w: 18, h: 16, box: '#ffa200', ribbon: '#991b1b' },
  { x: 705, y: 85, w: 24, h: 21, box: '#15803d', ribbon: '#fde047' },
  { x: 735, y: 90, w: 18, h: 16, box: '#dc2626', ribbon: '#ffffff' },
  { x: 1252, y: 86, w: 22, h: 19, box: '#ffa200', ribbon: '#14532d' },
  { x: 1280, y: 90, w: 17, h: 15, box: '#dc2626', ribbon: '#fde047' },
];

export default function ChristmasFooterDecoration() {
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (Date.now() > PROMO_END_MS) {
      setActive(false);
    }
  }, []);

  if (!active) return null;

  return (
    <div
      className="thp-christmas-footer-decor"
      aria-label="Festive Christmas decoration"
      style={{
        position: 'relative',
        width: '100%',
        marginTop: '28px',
        marginBottom: '-35px',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <style>{`
        @keyframes thpTwinkle {
          0%, 100% { opacity: 0.45; transform: scale(0.88); }
          50% { opacity: 1; transform: scale(1.18); }
        }
        .thp-xmas-bulb {
          transform-box: fill-box;
          transform-origin: center;
          animation: thpTwinkle 2.4s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .thp-xmas-bulb {
            animation: none !important;
            opacity: 0.9;
          }
        }
        @media print {
          .thp-christmas-footer-decor {
            display: none !important;
          }
        }
      `}</style>

      {/* Subtle Festive Greeting Pill above the Scene */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          padding: '0 16px',
          marginBottom: '6px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <Link
          href="/christmas"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '999px',
            background: 'rgba(255, 162, 0, 0.1)',
            border: '1px solid rgba(255, 162, 0, 0.35)',
            color: '#fde047',
            fontSize: '0.75rem',
            fontWeight: 700,
            letterSpacing: '0.3px',
            textDecoration: 'none',
            backdropFilter: 'blur(6px)',
            transition: 'background 0.2s ease, border-color 0.2s ease',
          }}
        >
          <span aria-hidden="true">🎄</span>
          <span>Season&apos;s Greetings from The Honey Palace Africa • Christmas Deals</span>
          <span aria-hidden="true" style={{ color: '#ffa200' }}>&rarr;</span>
        </Link>
      </div>

      {/* Full-Bleed Vector Winter Garland, Pine Trees, Gifts & Snowdrifts */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        style={{
          display: 'block',
          width: '100%',
          height: 'clamp(82px, 8.5vw, 118px)',
        }}
      >
        <defs>
          <linearGradient id="thpSnowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="thpSnowBackGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.25" />
          </linearGradient>
          <radialGradient id="thpWarmGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffa200" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffa200" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft Golden Ambient Horizon Glow */}
        <ellipse cx="720" cy="108" rx="640" ry="42" fill="url(#thpWarmGlow)" />

        {/* Draped Fairy-Light Garland Wire */}
        <path
          d="M 0,24 Q 130,58 260,34 T 520,34 T 780,34 T 1040,34 T 1300,34 T 1440,38"
          fill="none"
          stroke="rgba(255, 162, 0, 0.32)"
          strokeWidth="1.6"
        />

        {/* Twinkling Fairy Light Bulbs */}
        {GARLAND_BULBS.map((b, i) => (
          <g key={i}>
            <circle cx={b.cx} cy={b.cy} r="9" fill={b.color} opacity="0.14" className="thp-xmas-bulb" style={{ animationDelay: b.delay }} />
            <circle cx={b.cx} cy={b.cy} r="3.6" fill={b.color} className="thp-xmas-bulb" style={{ animationDelay: b.delay }} />
          </g>
        ))}

        {/* Back Rolling Snow Drift */}
        <path
          d="M0,104 C180,82 320,108 500,92 C690,76 850,106 1050,90 C1230,76 1350,98 1440,88 L1440,120 L0,120 Z"
          fill="url(#thpSnowBackGrad)"
        />

        {/* Festive Pine Trees */}
        {TREES.map((t, idx) => (
          <g key={idx} transform={`translate(${t.x}, 102) scale(${t.scale})`}>
            {/* Trunk */}
            <rect x="-4" y="-8" width="8" height="14" rx="1.5" fill="#78350f" />
            {/* Bottom Tier */}
            <polygon points="0,-54 -24,-8 24,-8" fill={t.shade} />
            <polygon points="0,-54 0,-8 24,-8" fill={t.highlight} opacity="0.5" />
            {/* Middle Tier */}
            <polygon points="0,-72 -19,-28 19,-28" fill={t.shade} />
            <polygon points="0,-72 0,-28 19,-28" fill={t.highlight} opacity="0.55" />
            {/* Top Tier */}
            <polygon points="0,-88 -13,-48 13,-48" fill={t.highlight} />
            {/* Snow Caps on Boughs */}
            <path d="M-8,-56 Q0,-51 8,-56 L0,-68 Z" fill="#ffffff" opacity="0.85" />
            {/* Ornaments */}
            <circle cx="-7" cy="-35" r="2.2" fill="#ef4444" />
            <circle cx="8" cy="-22" r="2.2" fill="#ffa200" />
            <circle cx="-10" cy="-16" r="2.1" fill="#fde047" />
            {/* Golden Star Topper */}
            {t.star && (
              <polygon
                points="0,-96 2.2,-90.5 8,-90.5 3.3,-87 5,-81.5 0,-84.8 -5,-81.5 -3.3,-87 -8,-90.5 -2.2,-90.5"
                fill="#fde047"
              />
            )}
          </g>
        ))}

        {/* Wrapped Christmas Gift Boxes */}
        {GIFTS.map((g, idx) => (
          <g key={idx}>
            <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="2.5" fill={g.box} />
            <rect x={g.x + g.w / 2 - 2} y={g.y} width="4" height={g.h} fill={g.ribbon} />
            <rect x={g.x} y={g.y + g.h / 2 - 2} width={g.w} height="4" fill={g.ribbon} />
            <circle cx={g.x + g.w / 2 - 3} cy={g.y - 1.5} r="2.5" fill="none" stroke={g.ribbon} strokeWidth="1.6" />
            <circle cx={g.x + g.w / 2 + 3} cy={g.y - 1.5} r="2.5" fill="none" stroke={g.ribbon} strokeWidth="1.6" />
          </g>
        ))}

        {/* Holly Sprigs & Berries */}
        {[340, 560, 910, 1135].map((hx, idx) => (
          <g key={idx} transform={`translate(${hx}, 103)`}>
            <ellipse cx="-7" cy="-2" rx="7" ry="3.2" transform="rotate(-20 -7 -2)" fill="#15803d" />
            <ellipse cx="7" cy="-2" rx="7" ry="3.2" transform="rotate(20 7 -2)" fill="#166534" />
            <circle cx="-2.2" cy="-2" r="2.3" fill="#ef4444" />
            <circle cx="2.2" cy="-2" r="2.3" fill="#ef4444" />
            <circle cx="0" cy="-5" r="2.3" fill="#dc2626" />
          </g>
        ))}

        {/* Foreground Crisp Rolling Snowdrift (Flush Bottom Edge) */}
        <path
          d="M0,108 C140,94 280,114 450,103 C630,92 780,112 960,101 C1140,90 1290,113 1440,102 L1440,120 L0,120 Z"
          fill="url(#thpSnowGrad)"
        />
      </svg>
    </div>
  );
}
