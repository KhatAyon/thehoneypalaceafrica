'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ChristmasFooterDecoration from '@/components/ChristmasFooterDecoration';

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/receipt')) {
    return null;
  }
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle', 'loading', 'success', 'error'
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (status === 'loading') return;
    
    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus('success');
        setMessage('Thank you for subscribing! 🍯');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      console.error("Newsletter subscription error:", err);
      setStatus('error');
      setMessage('Failed to connect. Please check your internet connection.');
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-row">
          {/* Left brand card in solid gold */}
          <div className="footer-brand-card">
            <img
              src="/assets/cloud/THPLogos-02_clzhut.png"
              alt="The Honey Palace Logo"
              className="footer-logo"
            />
            <hr className="brand-card-divider" />
            <ul className="brand-card-contact">
              <li>Inside GreenField Estate,</li>
              <li>Amrahia - Accra.</li>
              <li><a href="mailto:hello@thehoneypalaceafrica.com" style={{ color: "inherit", textDecoration: "none" }}>hello@thehoneypalaceafrica.com</a></li>
              <li>Main: <a href="tel:+233502606270" style={{ color: 'inherit', textDecoration: 'none' }}>+233 50 260 6270</a></li>
              <li>Alt: <a href="tel:+233554548978" style={{ color: 'inherit', textDecoration: 'none' }}>+233 55 454 8978</a></li>
            </ul>
          </div>

          {/* Column 1: Other Pages */}
          <div className="footer-column">
            <h4>Other Pages</h4>
            <ul className="footer-links">
              <li>
                <Link href="/">
                  <span className="chevron">&rsaquo;</span> Home
                </Link>
              </li>
              <li>
                <Link href="/about">
                  <span className="chevron">&rsaquo;</span> About Us
                </Link>
              </li>
              <li>
                <Link href="/careers">
                  <span className="chevron">&rsaquo;</span> Careers
                </Link>
              </li>
              <li>
                <Link href="/shop">
                  <span className="chevron">&rsaquo;</span> Shop
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <span className="chevron">&rsaquo;</span> Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-column">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li>
                <Link href="/privacy-policy">
                  <span className="chevron">&rsaquo;</span> Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service">
                  <span className="chevron">&rsaquo;</span> Term Of Service
                </Link>
              </li>
              <li>
                <Link href="/blog">
                  <span className="chevron">&rsaquo;</span> Blog
                </Link>
              </li>
              <li>
                <Link href="/blog?tab=news">
                  <span className="chevron">&rsaquo;</span> News
                </Link>
              </li>
              <li>
                <Link href="/faqs">
                  <span className="chevron">&rsaquo;</span> FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Newsletter & Socials */}
          <div className="footer-column newsletter-col">
            <h4 className="newsletter-header">Newsletter</h4>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <div className="newsletter-input-group">
                <input
                  type="email"
                  placeholder="Your Email Address"
                  className="newsletter-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === 'loading'}
                  suppressHydrationWarning
                />
                <button 
                  type="submit" 
                  className="btn-subscribe"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? 'SUBSCRIBING...' : 'SUBSCRIBE'}
                </button>
              </div>
            </form>
            {message ? (
              <p 
                className="newsletter-note" 
                style={{ 
                  color: status === 'success' ? '#22c55e' : '#ef4444',
                  fontWeight: '600',
                  marginTop: '8px'
                }}
              >
                {message}
              </p>
            ) : (
              <p className="newsletter-note">Get the latest news & updates</p>
            )}

            <div className="footer-social-links">
              <a href="https://facebook.com/the.honeypalace" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="Facebook">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a href="https://x.com/TheHoneyPalace" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="X (Twitter)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/the_honeypalace/" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="Instagram">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/the-honey-palace/" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="LinkedIn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <hr className="footer-bottom-divider" />

        <div className="footer-bottom-row">
          <span className="copyright-company">The Honey Palace Africa Ltd.</span>
          <span className="copyright-rights">Copyright &copy; 2022 All rights reserved.</span>
        </div>
      </div>
      <ChristmasFooterDecoration />
    </footer>
  );
}
