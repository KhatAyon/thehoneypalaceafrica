'use client';

import React, { useEffect } from 'react';

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error('Global runtime error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          backgroundColor: '#0c0a06',
          color: '#ffffff',
          fontFamily: "'Poppins', system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🍯</div>
          <h2 style={{ color: '#ffa200', fontSize: '24px', margin: '0 0 12px 0' }}>
            The Honey Palace Africa
          </h2>
          <p style={{ color: '#a1a1aa', fontSize: '14px', margin: '0 0 24px 0', maxWidth: '380px' }}>
            Updating site resources. Tap below to reload.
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
              border: 'none',
              borderRadius: '30px',
              padding: '12px 32px',
              fontWeight: '800',
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
