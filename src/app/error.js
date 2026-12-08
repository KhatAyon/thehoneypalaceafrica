'use client';

import React, { useEffect } from 'react';

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error('App runtime error caught by boundary:', error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0c0a06',
        color: '#ffffff',
        fontFamily: "'Poppins', sans-serif",
        padding: '24px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          width: '100%',
          padding: '36px 28px',
          borderRadius: '24px',
          border: '1.5px solid rgba(255, 162, 0, 0.35)',
          backgroundColor: '#141006',
          boxShadow: '0 25px 60px rgba(0,0,0,0.85), 0 0 30px rgba(255,162,0,0.15)',
        }}
      >
        <div style={{ fontSize: '44px', marginBottom: '14px' }}>🍯</div>
        <h2
          style={{
            fontSize: '22px',
            fontWeight: '700',
            marginBottom: '10px',
            color: '#ffa200',
            letterSpacing: '-0.3px',
          }}
        >
          The Honey Palace Africa
        </h2>
        <p
          style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.75)',
            marginBottom: '26px',
            lineHeight: '1.6',
          }}
        >
          Connecting to our updated catalog. Tap below to refresh the page.
        </p>
        <button
          type="button"
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.location.reload();
            } else if (reset) {
              reset();
            }
          }}
          style={{
            backgroundColor: '#ffa200',
            color: '#000000',
            fontWeight: '800',
            fontSize: '14px',
            padding: '13px 32px',
            borderRadius: '50px',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 18px rgba(255, 162, 0, 0.4)',
            transition: 'transform 0.2s ease',
          }}
        >
          Reload Page
        </button>
      </div>
    </div>
  );
}
