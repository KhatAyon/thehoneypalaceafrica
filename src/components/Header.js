'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const { totalCount, subtotal, cartTotal, setCartOpen } = useCart();
  const displayTotal = subtotal !== undefined ? subtotal : (cartTotal || 0);
  const pathname = usePathname();
  if (pathname?.startsWith('/receipt')) {
    return null;
  }
  const [scrolled, setScrolled] = useState(false);
  const [mobileActive, setMobileActive] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');

  // Track search query securely on client side to avoid Suspense de-optimization warnings
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentQuery(window.location.search);
    }
  }, [pathname]);

  // Auto-expand mobile drawer dropdowns based on active pathnames on load
  useEffect(() => {
    if (pathname === '/shop' || pathname === '/services' || pathname === '/equipment') {
      setMobileProductsOpen(true);
    }
    if (pathname === '/blog' || pathname === '/faqs') {
      setMobileInfoOpen(true);
    }
  }, [pathname]);

  // Monitor scroll for header background transitions
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on page transitions
  useEffect(() => {
    setMobileActive(false);
  }, [pathname]);

  // Inject and cleanup the light theme body class on all pages except home, about, and services
  useEffect(() => {
    if (pathname === '/' || pathname === '/about' || pathname === '/services') {
      document.body.classList.remove('theme-light-page');
    } else {
      document.body.classList.add('theme-light-page');
    }
    return () => {
      document.body.classList.remove('theme-light-page');
    };
  }, [pathname]);

  const [headerLight, setHeaderLight] = useState(false);

  // Real-time background color sensor for all pages (Glass Navbar)
  useEffect(() => {
    // Helper to traverse parents and find computed background color
    const getActualBackgroundColor = (element) => {
      let el = element;
      while (el) {
        // Explicit checks for known dark hero elements to bypass CSS gradient shorthand limitations
        if (
          el.classList &&
          (el.classList.contains('hero') ||
           el.classList.contains('shop-hero') ||
           el.classList.contains('page-hero') ||
           el.classList.contains('impact-hero') ||
           el.classList.contains('impact-scroll-sticky') ||
           el.classList.contains('impact-scroll-wrapper') ||
           el.classList.contains('equip-hero') ||
           el.classList.contains('services-hero-section') ||
           el.classList.contains('theme-dark-section'))
        ) {
          return 'rgb(5, 4, 4)';
        }

        const style = window.getComputedStyle(el);
        const bg = style.backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
          return bg;
        }
        el = el.parentElement;
      }
      return 'rgb(255, 255, 255)'; // Fallback to white if nothing is found
    };

    // Helper to calculate luminance/brightness
    const getLuminance = (rgbString) => {
      const match = rgbString.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)$/);
      if (!match) return 255;
      const r = parseInt(match[1], 10);
      const g = parseInt(match[2], 10);
      const b = parseInt(match[3], 10);
      return 0.299 * r + 0.587 * g + 0.114 * b;
    };

    const handleScrollAndDetect = () => {
      const header = document.getElementById('header');
      if (!header) return;

      const x = window.innerWidth / 2;
      const y = 45; // Approximately middle vertical line of the header

      // Temporarily disable pointer events to pierce through fixed header
      const originalPointerEvents = header.style.pointerEvents;
      header.style.pointerEvents = 'none';

      // Find the element at that coordinate
      const el = document.elementFromPoint(x, y);

      // Restore header pointer events
      header.style.pointerEvents = originalPointerEvents;

      if (!el) return;

      const bgColor = getActualBackgroundColor(el);
      const brightness = getLuminance(bgColor);

      // Set state based on relative brightness (light vs dark mode)
      if (brightness > 185) {
        setHeaderLight(true);
      } else {
        setHeaderLight(false);
      }
    };

    // Run once on load/mount
    handleScrollAndDetect();

    // Attach listeners
    window.addEventListener('scroll', handleScrollAndDetect, { passive: true });
    window.addEventListener('resize', handleScrollAndDetect, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScrollAndDetect);
      window.removeEventListener('resize', handleScrollAndDetect);
    };
  }, [pathname]);

  const isActive = (path) => pathname === path ? 'active' : '';
  const isDropdownActive = (paths) => paths.includes(pathname) ? 'active' : '';

  const isServicesPage = pathname === '/services';

  return (
    <header className={`header ${(scrolled || isServicesPage) ? 'scrolled' : ''} ${headerLight ? 'header-light-mode' : ''}`} id="header">
      <div className="container nav-container">
        {/* Brand Logo */}
        <Link href="/" className="logo-link">
          <img
            src="/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png"
            alt="The Honey Palace Logo"
          />
        </Link>

        {/* Navbar Menu */}
        <nav>
          <ul className={`nav-menu ${mobileActive ? 'active' : ''}`} id="nav-menu">
            {/* Branded Header (visible on mobile only) */}
            <li className="mobile-nav-header">
              <img
                src="/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png"
                alt="The Honey Palace Logo"
              />
              <button 
                className="mobile-nav-close" 
                aria-label="Close Menu" 
                onClick={() => setMobileActive(false)}
              >✕</button>
            </li>

            <li className="nav-item">
              <Link href="/" className={`nav-link ${isActive('/')}`} onClick={() => setMobileActive(false)}>
                <i className="nav-icon fas fa-home"></i>
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link href="/about" className={`nav-link ${isActive('/about')}`} onClick={() => setMobileActive(false)}>
                <i className="nav-icon fas fa-users"></i>
                About Us
              </Link>
            </li>
            <li className="nav-item">
              <Link href="/shop" className={`nav-link ${isActive('/shop')}`} onClick={() => setMobileActive(false)}>
                <i className="nav-icon fas fa-shopping-basket"></i>
                Shop
              </Link>
            </li>
            <li className={`nav-item dropdown ${mobileProductsOpen ? 'mobile-open' : ''}`}>
              <div 
                className={`nav-link ${isDropdownActive(['/products', '/services', '/equipment'])}`} 
                style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}
                onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <i className="nav-icon fas fa-cubes"></i>
                  Products &amp; Services
                </span>
                <span className="dropdown-toggle-indicator"></span>
              </div>
              <ul className="dropdown-menu">
                <li className={`dropdown-item ${pathname === '/products' ? 'active-sub' : ''}`}>
                  <Link href="/products" onClick={() => setMobileActive(false)}>Our Honey Products</Link>
                </li>
                <li className={`dropdown-item ${pathname === '/services' ? 'active-sub' : ''}`}>
                  <Link href="/services" onClick={() => setMobileActive(false)}>Beekeeping Services</Link>
                </li>
                <li className={`dropdown-item ${pathname === '/equipment' ? 'active-sub' : ''}`}>
                  <Link href="/equipment" onClick={() => setMobileActive(false)}>Beekeeping Equipment</Link>
                </li>
              </ul>
            </li>
            <li className="nav-item">
              <Link href="/careers" className={`nav-link ${isActive('/careers')}`} onClick={() => setMobileActive(false)}>
                <i className="nav-icon fas fa-briefcase"></i>
                Careers
              </Link>
            </li>
            <li className="nav-item">
              <Link href="/impact" className={`nav-link ${isActive('/impact')}`} onClick={() => setMobileActive(false)}>
                <i className="nav-icon fas fa-hand-holding-heart"></i>
                Impact
              </Link>
            </li>
            <li className={`nav-item dropdown ${mobileInfoOpen ? 'mobile-open' : ''}`}>
              <div 
                className={`nav-link ${isDropdownActive(['/blog', '/faqs', '/gallery'])}`} 
                style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}
                onClick={() => setMobileInfoOpen(!mobileInfoOpen)}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <i className="nav-icon fas fa-newspaper"></i>
                  Info Hub
                </span>
                <span className="dropdown-toggle-indicator"></span>
              </div>
              <ul className="dropdown-menu">
                <li className={`dropdown-item ${pathname === '/blog' && !currentQuery.includes('tab=news') ? 'active-sub' : ''}`}>
                  <Link href="/blog" onClick={() => setMobileActive(false)}>Blog</Link>
                </li>
                <li className={`dropdown-item ${pathname === '/blog' && currentQuery.includes('tab=news') ? 'active-sub' : ''}`}>
                  <Link href="/blog?tab=news" onClick={() => setMobileActive(false)}>News</Link>
                </li>
                <li className={`dropdown-item ${pathname === '/faqs' ? 'active-sub' : ''}`}>
                  <Link href="/faqs" onClick={() => setMobileActive(false)}>FAQs</Link>
                </li>
                <li className={`dropdown-item ${pathname === '/gallery' ? 'active-sub' : ''}`}>
                  <Link href="/gallery" onClick={() => setMobileActive(false)}>Gallery</Link>
                </li>
              </ul>
            </li>
            <li className="nav-item">
              <Link href="/contact" className={`nav-link ${isActive('/contact')}`} onClick={() => setMobileActive(false)}>
                <i className="nav-icon fas fa-paper-plane"></i>
                Contact
              </Link>
            </li>

            {/* Branded Footer CTA (visible on mobile only) */}
            <li className="mobile-nav-footer">
              <Link href="/shop" className="mobile-cta-btn" onClick={() => setMobileActive(false)}>
                Shop Honey Products 🍯
              </Link>
              <div className="mobile-socials">
                <a href="https://facebook.com/thehoneypalaceafrica" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
                <a href="https://instagram.com/thehoneypalaceafrica" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
                <a href="mailto:hello@thehoneypalaceafrica.com" aria-label="Email"><i className="fas fa-envelope"></i></a>
              </div>
              <span className="mobile-tagline">Pure apicultural varieties with complete transparency.</span>
            </li>
          </ul>
        </nav>

        {/* Actions (Cart and Toggle) */}
        <div className="nav-actions">
          <div className="cart-trigger-container" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="cart-total-price" style={{ fontWeight: 600, fontSize: '0.95rem' }}>
              ₵{Number(displayTotal || 0).toFixed(2)}
            </span>
            <button
              className="cart-trigger"
              id="cart-trigger"
              onClick={() => setCartOpen(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <i className="fas fa-shopping-basket" style={{ color: 'var(--clr-gold)' }}></i>
              {totalCount > 0 && <span className="cart-count">{totalCount}</span>}
            </button>
          </div>
          <button
            className={`mobile-toggle ${mobileActive ? 'active' : ''}`}
            id="mobile-toggle"
            aria-label="Toggle Menu"
            onClick={() => setMobileActive(!mobileActive)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
