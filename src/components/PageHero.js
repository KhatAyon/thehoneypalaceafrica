'use client';

import React from 'react';
import Link from 'next/link';

export default function PageHero({ title, breadcrumbs, className, tagline, children }) {
  return (
    <section className={`page-hero ${className || ''}`}>
      <div className="container">
        {breadcrumbs && (
          <div className="breadcrumbs" style={{
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            fontWeight: '600',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}>
            <Link href="/" style={{ color: 'rgba(255, 255, 255, 0.65)', textDecoration: 'none', transition: 'color 0.2s ease' }} onMouseOver={(e) => e.target.style.color = 'var(--clr-gold)'} onMouseOut={(e) => e.target.style.color = 'rgba(255, 255, 255, 0.65)'}>Home</Link>
            <span className="chevron" style={{ color: 'rgba(255, 255, 255, 0.35)' }}>&rsaquo;</span>
            <span className="current" style={{ color: 'var(--clr-gold)' }}>{breadcrumbs}</span>
          </div>
        )}
        <h1>{title}</h1>
        {tagline && (
          <p className="page-hero-tagline" style={{
            fontSize: 'clamp(0.9rem, 1.5vw, 1.15rem)',
            color: 'rgba(255, 255, 255, 0.85)',
            maxWidth: '900px',
            margin: '16px auto 0 auto',
            lineHeight: '1.6',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: '500',
            letterSpacing: '0.02em'
          }}>
            {tagline}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

