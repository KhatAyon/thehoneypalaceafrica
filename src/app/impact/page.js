'use client';

import React, { useState, useEffect, useRef } from 'react';
import RuralImpactCards from '@/components/RuralImpactCards';

// ---------- Reveal-on-scroll hook ----------
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

const Reveal = ({ children, delay = 0, as = 'div', className = '', ...rest }) => {
  const ref = useReveal();
  const Tag = as;
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
};

// ---------- Scroll Parallax Hook ----------
function useParallax(speed = 0.08) {
  const ref = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleScroll = () => {
      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate position relative to viewport
      if (rect.top < viewportHeight && rect.bottom > 0) {
        const scrolledPercentage = rect.top / viewportHeight;
        setOffset(scrolledPercentage * 100 * speed);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial call

    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return [ref, offset];
}

// ---------- Scroll Hero (3-Phase) ----------
const Hero = () => {
  const wrapperRef = useRef(null);
  const impactVideoRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [stickyState, setStickyState] = useState('above'); // 'above' | 'fixed' | 'below'
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (impactVideoRef.current) {
      impactVideoRef.current.muted = true;
      impactVideoRef.current.play().catch((err) => {
        console.log('Impact video autoplay:', err);
      });
    }
  }, []);

  useEffect(() => {
    // Detect mobile — skip the elaborate animation on small screens
    const mq = window.matchMedia('(max-width: 768px)');
    setIsMobile(mq.matches);
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const handleScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const totalScroll = el.offsetHeight - vh;

      if (rect.top > 0) {
        setStickyState('above');
        setProgress(0);
      } else if (-rect.top >= totalScroll) {
        setStickyState('below');
        setProgress(1);
      } else {
        setStickyState('fixed');
        const p = Math.min(Math.max(-rect.top / totalScroll, 0), 1);
        setProgress(p);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobile]);

  const handleScrollToContent = () => {
    document.getElementById('problem-section')?.scrollIntoView({ behavior: 'smooth' });
  };
  const handlePartner = () => {
    window.location.href = '/contact?subject=general_partnership';
  };

  // ── YouTube Background Video Text-Mask Zoom Reveal ──
  // 0.00 → 0.55  Phase 1 & 2: YouTube Video (jBRypvySw7k) plays on loop inside "OUR IMPACT" text mask. Text zooms IN (scale 1 → 65)
  // 0.55 → 1.00  Phase 3: Dark scrim + "More Than Just Honey." hero content fade-in over the looping video

  const zoomProgress        = Math.min(progress / 0.55, 1);
  const textScale           = 1 + Math.pow(zoomProgress, 2.2) * 75;
  const textRotate          = -14 * (1 - Math.pow(zoomProgress, 1.6));
  const uncoverProgress     = zoomProgress > 0.55 ? Math.min((zoomProgress - 0.55) / 0.35, 1) : 0;
  const whiteCoverOpacity   = Math.max(0, 1 - (progress / 0.05));
  const videoBgOpacity      = Math.max(0, 1 - (progress / 0.10));

  // Phase 3 — Hero content fade-in (0.55 → 0.95)
  const p3Start         = 0.55;
  const p3Progress      = progress < p3Start ? 0 : Math.min((progress - p3Start) / 0.40, 1);
  const heroContentOpac = p3Progress;
  const heroContentY    = (1 - p3Progress) * 45;
  const scrimOpacity    = p3Progress * 0.65;

  // Position styles for scroll-locking container
  let containerStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100vh',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  if (stickyState === 'fixed') {
    containerStyle = {
      ...containerStyle,
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 10,
    };
  } else if (stickyState === 'below') {
    containerStyle = {
      ...containerStyle,
      position: 'absolute',
      top: 'auto',
      bottom: 0,
      left: 0,
    };
  }


  // ── MOBILE: render static hero with YouTube video background ──
  if (isMobile) {
    return (
      <>
        <section
          className="impact-hero theme-dark-section"
          id="home"
          data-theme="dark"
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', overflow: 'hidden' }}>
            <img
              src="/assets/cloud/photo_5969647831981165391_y_s2h1hq.jpg"
              alt="The Honey Palace Africa Mobile Hero"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
            />
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,9,7,0.75)' }} />
          </div>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <h1 className="display" style={{ fontSize: 'clamp(3rem, 9vw, 8.5rem)', lineHeight: 0.95, fontWeight: 800, textAlign: 'center', maxWidth: '1200px', margin: '0 auto 28px auto', color: '#ffffff' }}>
              More Than Just Honey.
            </h1>
            <p style={{ maxWidth: '900px', textAlign: 'center', fontSize: 'clamp(16px, 2.6vw, 22px)', lineHeight: 1.55, color: '#ffa200', margin: '0 auto 36px auto', fontWeight: 500 }}>
              Every jar supports sustainable commercial beekeeping, year-round income, and forest regeneration in rural Ghana.
            </p>
            <div className="cta-row" style={{ marginTop: '12px' }}>
              <button className="cta-primary" onClick={handlePartner}>Partner With Us</button>
              <span className="cta-secondary" onClick={handleScrollToContent}>Explore Our Impact <span className="arrow">↓</span></span>
            </div>
          </div>
        </section>
        <div className="impact-partners" style={{ borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
          <span>◎ Trusted by:</span>
          <div className="logos">
            <span>GIZ</span><span>Tullow Oil</span><span>GCIC</span><span>Forestry Services</span><span>FDA</span><span>GSA</span>
          </div>
          <span style={{ cursor: 'pointer' }} onClick={handleScrollToContent}>Scroll down ↓</span>
        </div>
      </>
    );
  }

  // ── DESKTOP: YouTube Video Background + SVG Text-Mask Zoom Hero ──
  return (
    <>
      <style>{`
        .impact-scroll-wrapper {
          position: relative;
          height: 350vh;
        }
        .impact-scroll-sticky {
          position: sticky;
          top: 0;
          height: 100vh;
          width: 100%;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Base background */
        .impact-phase1-bg {
          position: absolute;
          inset: 0;
          background: #0a0907;
          z-index: 1;
          pointer-events: none;
        }

        /* YouTube Background Video Container */
        .impact-video-wrapper {
          position: absolute;
          inset: 0;
          z-index: 2;
          overflow: hidden;
          pointer-events: none;
        }
        .impact-yt-video-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 1920px;
          height: 1080px;
          pointer-events: none;
          border: 0;
        }

        /* Dark scrim in phase 3 */
        .impact-phase2-scrim {
          position: absolute;
          inset: 0;
          background: #000000;
          pointer-events: none;
          will-change: opacity;
        }

        /* Phase 3 — hero content */
        .impact-phase3-content {
          position: absolute;
          inset: 0;
          z-index: 4;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 40px;
          text-align: center;
          pointer-events: none;
          will-change: opacity, transform;
        }
        .impact-phase3-content.active { pointer-events: auto; }
        .impact-phase3-content h1 {
          font-family: 'Tango Sans', 'Poppins', sans-serif;
          font-size: clamp(3.5rem, 8vw, 8rem);
          font-weight: 800;
          color: #ffffff !important;
          letter-spacing: -0.035em;
          line-height: 0.95;
          max-width: 1100px;
          margin: 0 auto 28px auto;
          text-shadow: 0 4px 30px rgba(0,0,0,0.8);
        }
        .impact-phase3-content p {
          max-width: 950px;
          font-size: clamp(17px, 2.2vw, 22px);
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.95) !important;
          margin: 0 auto 36px auto;
          font-weight: 500;
          text-shadow: 0 2px 15px rgba(0,0,0,0.8);
        }
        @keyframes impactHeroGlow {
          0%   { text-shadow: 0 10px 40px rgba(0,0,0,0.6); }
          100% { text-shadow: 0 10px 50px rgba(255,162,0,0.4); }
        }
        .impact-phase3-content h1 {
          animation: impactHeroGlow 3s ease-in-out infinite alternate;
        }

        /* Scroll indicator pill */
        .impact-scroll-pill {
          position: absolute;
          bottom: 32px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.25);
          backdrop-filter: blur(8px);
          color: #ffffff;
          padding: 10px 28px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.05em;
          cursor: pointer;
          pointer-events: auto;
          transition: background 0.3s;
        }
        .impact-scroll-pill:hover { background: rgba(255,255,255,0.22); }
      `}</style>

      <div className="impact-scroll-wrapper" ref={wrapperRef}>
        <div className="impact-scroll-sticky" style={containerStyle}>

          {/* Solid Black Base Background (Revealed as video fades out) */}
          <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0a0907', zIndex: 0 }} />

          {/* Layer 0: Video Background at Rest (Fades out smoothly to full disappearance on scroll) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 1,
              pointerEvents: 'none',
              overflow: 'hidden',
              opacity: videoBgOpacity,
              display: videoBgOpacity > 0 ? 'block' : 'none',
              transition: 'opacity 0.05s linear',
            }}
          >
            <video
              ref={impactVideoRef}
              autoPlay
              muted
              loop
              playsInline
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                filter: 'brightness(0.55)',
              }}
            >
              <source src="/assets/hero-bg.mp4" type="video/mp4" />
            </video>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.85) 100%)' }} />
          </div>

          {/* Layer 2: Looping HD YouTube Background Video (masked by farmerlineVideoZoomMask) */}
          <div className="impact-video-wrapper">
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 1920 1080"
              preserveAspectRatio="xMidYMid slice"
              style={{ width: '100vw', height: '100vh', display: 'block', position: 'absolute', inset: 0 }}
            >
              <defs>
                <mask id="farmerlineVideoZoomMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
                  {/* Black rect hides video outside the text */}
                  <rect width="1920" height="1080" fill="black" />
                  {/* White text stencil scales up towards camera, cutting out the window */}
                  <g transform={`translate(990, 630) rotate(${textRotate.toFixed(2)}) scale(${textScale.toFixed(2)}) translate(-990, -630)`}>
                    <text
                      x="960"
                      y="450"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="white"
                      stroke="white"
                      strokeWidth="6"
                      fontSize="230"
                      fontWeight="800"
                      fontFamily="Syne, sans-serif"
                      letterSpacing="-0.04em"
                    >
                      OUR
                    </text>
                    <text
                      x="960"
                      y="630"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="white"
                      stroke="white"
                      strokeWidth="6"
                      fontSize="230"
                      fontWeight="800"
                      fontFamily="Syne, sans-serif"
                      letterSpacing="-0.04em"
                    >
                      IMPACT
                    </text>
                  </g>
                  {/* Smoothly unmask full image at end of zoom */}
                  <rect width="1920" height="1080" fill="white" opacity={uncoverProgress} />
                </mask>
              </defs>
              <foreignObject x="0" y="0" width="1920" height="1080" mask="url(#farmerlineVideoZoomMask)">
                <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                  <img
                    src="/assets/cloud/photo_5969647831981165391_y_s2h1hq.jpg"
                    alt="The Honey Palace impact — beekeeping in Ghana"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                  />
                  {/* Solid white overlay at rest (progress 0) so text appears white until scroll starts */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: '#ffffff',
                      opacity: whiteCoverOpacity,
                      pointerEvents: 'none',
                      transition: 'opacity 0.1s linear',
                    }}
                  />
                </div>
              </foreignObject>
            </svg>

            {/* Dark scrim over video in phase 3 */}
            <div className="impact-phase2-scrim" style={{ opacity: scrimOpacity }} />
          </div>

          {/* Layer 4: Phase 3 Hero Content */}
          <div
            className={`impact-phase3-content theme-dark-section ${heroContentOpac > 0.5 ? 'active' : ''}`}
            style={{
              opacity: heroContentOpac,
              transform: `translateY(${heroContentY}px)`,
            }}
          >
            <h1>More Than Just Honey.</h1>
            <p>
              Every jar supports sustainable commercial beekeeping, year-round income, and forest regeneration in rural Ghana. By partnering directly with local farmers and providing them with modern resources, we are turning a seasonal trade into a thriving, scalable enterprise.
            </p>
            <div className="cta-row" style={{ marginTop: '12px' }}>
              <button className="cta-primary" onClick={handlePartner}>Partner With Us</button>
              <span className="cta-secondary" onClick={handleScrollToContent}>
                Explore Our Impact <span className="arrow">↓</span>
              </span>
            </div>
          </div>
          {/* Floating Scroll Indicator Pill */}
          {progress < 0.2 && (
            <div className="impact-scroll-pill" onClick={() => window.scrollTo({ top: window.innerHeight * 1.5, behavior: 'smooth' })}>
              Scroll ↓
            </div>
          )}
        </div>
      </div>

      {/* Partners bar — shown after scroll sequence */}
      <div className="impact-partners" style={{ borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
        <span>◎ Trusted by:</span>
        <div className="logos">
          <span>GIZ</span><span>Tullow Oil</span><span>GCIC</span><span>Forestry Services</span><span>FDA</span><span>GSA</span>
        </div>
        <span style={{ cursor: 'pointer' }} onClick={handleScrollToContent}>Scroll down ↓</span>
      </div>
    </>
  );
};


// ---------- Partnership Section (The Pitch Replacement) ----------
const Partnership = () => {
  const handleScrollToForm = () => {
    window.location.href = '/contact?subject=livelihood_programs';
  };

  const whatWeBring = [
    "Active field infrastructure across rural Ghana, especially Northern Ghana, Bono and Bono East regions.",
    "Certified honey supply chain.",
    "Trained community networks.",
    "Bi-annual impact reporting.",
    "Three regulatory certifications."
  ];

  return (
    <section className="partnership-section" id="partnership-section">
      <style>{`
        .impact-page-wrapper section.partnership-section {
          padding: 120px 0;
          background-color: #ffa200 !important;
          color: #141006 !important;
          max-width: 100% !important;
          width: 100% !important;
          margin-left: auto !important;
          margin-right: auto !important;
          margin-top: 0 !important;
          margin-bottom: 0 !important;
        }
        body.theme-light-page .partnership-section p,
        body.theme-light-page .partnership-section .partnership-body-text {
          color: #141006 !important;
        }
        body.theme-light-page .partnership-section .partnership-title {
          color: #141006 !important;
        }
        body.theme-light-page .partnership-section .partnership-chip {
          background-color: #141006 !important;
          color: #ffa200 !important;
        }
        body.theme-light-page .partnership-section .partnership-btn {
          background-color: #141006 !important;
          color: #ffffff !important;
        }
        body.theme-light-page .partnership-section .partnership-btn:hover {
          background-color: #2b2518 !important;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(20, 16, 6, 0.15);
        }
        body.theme-light-page .partnership-section .partnership-right-box {
          background-color: #ffffff !important;
          border: 1px solid rgba(20, 16, 6, 0.1) !important;
        }
        body.theme-light-page .partnership-section .what-we-bring-title {
          color: #141006 !important;
        }
        body.theme-light-page .partnership-section .what-we-bring-text {
          color: #2b2518 !important;
        }
        .partnership-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .partnership-chip {
          display: inline-block;
          font-family: 'Poppins', sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #ffa200;
          background-color: rgba(255, 162, 0, 0.08);
          padding: 6px 16px;
          border-radius: 999px;
          margin-bottom: 24px;
        }
        .partnership-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 64px;
          align-items: start;
        }
        .partnership-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(36px, 5vw, 56px);
          font-weight: 700;
          color: #141006;
          text-transform: uppercase;
          margin: 0 0 24px 0;
        }
        .partnership-body-text {
          font-family: 'Poppins', sans-serif;
          font-size: 16px;
          line-height: 1.7;
          color: #5d5a4f;
          margin-bottom: 32px;
        }
        .partnership-btn {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background-color: #ffa200;
          color: #ffffff !important;
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 15px;
          padding: 16px 36px;
          border-radius: 999px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          border: none;
          cursor: pointer;
        }
        .partnership-btn:hover {
          background-color: #e59100;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(255, 162, 0, 0.15);
        }
        .partnership-right-box {
          background-color: #fcfbf7;
          border: 1px solid #efe9d6;
          border-radius: 28px;
          padding: 40px;
        }
        .what-we-bring-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #141006;
          margin: 0 0 24px 0;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .what-we-bring-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .what-we-bring-item {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }
        .what-we-bring-bullet {
          background: linear-gradient(135deg, #ffa200, #ffb326);
          color: #ffffff;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 10px rgba(255, 162, 0, 0.2);
          transition: transform 0.3s ease;
          margin-top: 2px;
        }
        .what-we-bring-item:hover .what-we-bring-bullet {
          transform: scale(1.1);
        }
        .what-we-bring-text {
          font-family: 'Poppins', sans-serif;
          font-size: 15px;
          line-height: 1.6;
          color: #2b2518;
          font-weight: 500;
        }
        @media (max-width: 991px) {
          .partnership-grid {
            grid-template-columns: 1fr;
            gap: 48px;
          }
          .partnership-section {
            padding: 80px 0;
          }
        }
      `}</style>

      <div className="partnership-container">
        <div className="partnership-grid">
          <div className="partnership-left">
            <Reveal delay={100}>
              <h2 className="partnership-title">Partnership</h2>
            </Reveal>
            <Reveal delay={150}>
              <p className="partnership-body-text">
                We are open to CSR collaborations, livelihood programme co-delivery, grant co-financing, long-term supply agreements, and research partnerships. If your organisation has a mandate to create genuine impact in rural Ghana and you want a partner who can deliver it, document it, and scale it, we want to talk.
              </p>
            </Reveal>
            <Reveal delay={200}>
              <button onClick={handleScrollToForm} className="partnership-btn">
                Partner With Us &rarr;
              </button>
            </Reveal>
          </div>

          <div className="partnership-right">
            <Reveal delay={250}>
              <div className="partnership-right-box">
                <h3 className="what-we-bring-title">What We Bring</h3>
                <div className="what-we-bring-list">
                  {whatWeBring.map((item, idx) => (
                    <div key={idx} className="what-we-bring-item">
                      <span className="what-we-bring-bullet">
                        <svg width="10" height="8" viewBox="0 0 12 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 4.5L4 7.5L11 1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      <span className="what-we-bring-text">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

// ---------- Partners Section (Design from Figma/Image) ----------
const Partners = () => {
  const handleScrollToForm = () => {
    window.location.href = '/contact?subject=cocreate_program';
  };

  const partnerLogos = [
    { name: "GIZ", url: "/assets/cloud/giz_sxcev6.png", span: "span-3" },
    { name: "Tullow Oil", url: "/assets/cloud/tullow_plc_logo_msphme.webp", span: "span-7" },
    { name: "Ghana FDA", url: "/assets/cloud/Food_and_Drug_Authority_te6n1w.png", span: "span-7" },
    { name: "Ghana Standards Authority", url: "/assets/cloud/5f709c11b91a1c0d8036fce8_cropped-GSA-Logo_gzbg42.png", span: "span-3" },
    { name: "Forestry Commission", url: "/assets/cloud/fc_logo_tmidk1.png", span: "span-3" },
    { name: "Association of Ghana Industries", url: "/assets/cloud/association-of-ghana-industries-logo-1110x460_c_zhqrzo.png", span: "span-7" },
    { name: "GEPA", url: "/assets/cloud/gh_ttjgh1.png", span: "span-7" },
    { name: "GNCCI", url: "/assets/cloud/images_rdvhak.png", span: "span-3" },
    { name: "GCIC", url: "/assets/cloud/images_3_beqr1g.jpg", span: "span-3" },
    { name: "Innohub Foundation", url: "/assets/cloud/images_5_f82ao3.jpg", span: "span-7" }
  ];

  return (
    <section className="partners-section" id="partners-section">
      <style>{`
        .partners-section {
          background-color: #ffffff;
          padding: 120px 0;
          width: 100%;
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }
        .partners-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .partners-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 80px;
          align-items: center;
        }
        .partners-left {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .partners-chip {
          display: inline-block;
          font-family: 'Poppins', sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #ffa200;
          background-color: rgba(255, 162, 0, 0.08);
          padding: 6px 16px;
          border-radius: 999px;
          margin-bottom: 20px;
        }
        .partners-heading {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(32px, 4vw, 48px);
          font-weight: 800;
          color: #141006;
          line-height: 1.15;
          margin: 0 0 20px 0;
          text-transform: uppercase;
          letter-spacing: -0.01em;
        }
        .partners-body {
          font-family: 'Poppins', sans-serif;
          font-size: 15.5px;
          line-height: 1.75;
          color: #5d5a4f;
          margin: 0 0 32px 0;
        }
        .partners-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #141006;
          color: #ffffff !important;
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 13px;
          padding: 14px 28px;
          border-radius: 8px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: none;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .partners-btn:hover {
          background: #ffa200;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 162, 0, 0.15);
        }
        .partners-right {
          width: 100%;
        }
        .partners-logo-grid {
          display: grid;
          grid-template-columns: repeat(10, 1fr);
          gap: 16px;
        }
        .partner-span-3 {
          grid-column: span 3;
        }
        .partner-span-7 {
          grid-column: span 7;
        }
        .partner-card {
          background-color: #fcfbf7;
          border: 1px solid #efe9d6;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          height: 84px;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          cursor: pointer;
          user-select: none;
        }
        .partner-card img {
          max-width: 85%;
          max-height: 65%;
          object-fit: contain;
          transition: all 0.3s ease;
        }
        .partner-card:hover {
          background-color: #ffffff;
          border-color: #ffa200;
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.04);
        }

        @media (max-width: 991px) {
          .partners-grid {
            grid-template-columns: 1fr;
            gap: 48px;
          }
          .partners-section {
            padding: 80px 0;
          }
        }
        @media (max-width: 576px) {
          .partner-span-3,
          .partner-span-7 {
            grid-column: span 10 !important;
          }
        }
      `}</style>
      <div className="partners-container">
        <div className="partners-grid">
          <div className="partners-left">
            <Reveal delay={100}>
              <h2 className="partners-heading">Our Valuable Partners</h2>
            </Reveal>
            <Reveal delay={150}>
              <p className="partners-body">
                We collaborate with international development agencies, standards bodies, and trade facilitators to validate our impact and maintain a world-class honey supply chain.
              </p>
            </Reveal>
            <Reveal delay={200}>
              <button onClick={handleScrollToForm} className="partners-btn">
                Partner With Us &rarr;
              </button>
            </Reveal>
          </div>

          <div className="partners-right">
            <div className="partners-logo-grid">
              {partnerLogos.map((logo, idx) => (
                <Reveal key={idx} className={logo.span === "span-3" ? "partner-span-3" : "partner-span-7"} delay={150 + idx * 50}>
                  <div className="partner-card" title={logo.name}>
                    <img src={logo.url} alt={`${logo.name} logo`} />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ---------- The Problem (Three Problems. One Model. Real Results.) ----------
const Problem = () => {
  const handleScrollToForm = (subject = 'general_partnership') => {
    window.location.href = `/contact?subject=${subject}`;
  };

  return (
    <section className="problems-section" id="problem-section">
      <style>{`
        .problems-section {
          padding: 120px 80px;
          background-color: #fffcf5; /* Lighter 5% orange background */
          border-radius: 48px;
          margin: 60px 40px;
        }
        .problems-section-header {
          text-align: center;
          margin-bottom: 80px;
        }
        .problems-section-header p {
          font-family: 'Poppins', sans-serif;
          font-size: clamp(14px, 2vw, 17px);
          color: #ffa200; /* Gold */
          margin: 0 0 12px 0;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-weight: 600;
        }
        .problems-section-header h2 {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(32px, 5vw, 56px);
          font-weight: 700;
          color: #141006;
          margin: 0;
        }
        .problem-row {
          display: flex;
          align-items: stretch;
          gap: 80px;
          margin-bottom: 100px;
          max-width: 1200px;
          margin-left: auto;
          margin-right: auto;
          padding: 0 24px;
        }
        .problem-row.reverse {
          flex-direction: row-reverse;
        }
        .problem-text-col {
          flex: 1.1;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .problem-visual-col {
          flex: 0.9;
          display: flex;
          align-items: stretch;
          justify-content: center;
        }
        .visual-card-wrapper {
          width: 100%;
          max-width: 480px;
          height: 100%;
          min-height: 420px;
          box-shadow: none; /* No shadow */
          border: 1px solid rgba(20, 16, 6, 0.08);
          border-radius: 24px; /* Rounded corners */
          overflow: hidden;
          display: block;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .visual-card-wrapper:hover {
          transform: translateY(-8px);
          box-shadow: none; /* No shadow */
        }
        .visual-card-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 24px; /* Rounded corners */
        }
        .problem-chip {
          display: inline-block;
          background-color: rgba(255, 162, 0, 0.08);
          color: #ffa200;
          font-family: 'Poppins', sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 6px 16px;
          border-radius: 999px;
          margin-bottom: 18px;
        }
        .problem-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(24px, 3vw, 36px);
          font-weight: 700;
          color: #141006;
          margin: 0 0 16px 0;
        }
        .problem-tagline {
          font-family: 'Poppins', sans-serif;
          font-size: 17px;
          font-weight: 600;
          color: #141006;
          line-height: 1.45;
          margin-bottom: 20px;
          border-left: 3px solid #ffa200;
          padding-left: 16px;
        }
        .problem-desc {
          font-family: 'Poppins', sans-serif;
          font-size: 15px;
          color: #5d5a4f;
          line-height: 1.65;
          margin-bottom: 16px;
        }
        .problem-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: #ffa200;
          color: #ffffff;
          font-family: 'Poppins', sans-serif;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 14px 28px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          margin-top: 12px;
          transition: all 0.3s ease;
        }
        .problem-btn:hover {
          background-color: #e59100;
          transform: translateY(-2px);
        }

        @media (max-width: 992px) {
          .problem-row {
            flex-direction: column !important;
            gap: 40px;
            margin-bottom: 80px;
          }
          .visual-card-wrapper {
            min-height: 320px;
          }
          .problems-section {
            padding: 80px 40px;
            margin: 40px 24px;
            border-radius: 32px;
          }
        }
        @media (max-width: 576px) {
          .problems-section {
            padding: 60px 20px;
            margin: 20px 12px;
            border-radius: 24px;
          }
        }
      `}</style>

      <div className="problems-section-header">
        <Reveal>
          <p>WHAT WE ARE ACTUALLY DOING</p>
        </Reveal>
        <Reveal delay={100}>
          <h2>Three Problems. One Model. Real Results.</h2>
        </Reveal>
      </div>

      {/* PROBLEM 1 */}
      <div className="problem-row">
        <Reveal className="problem-visual-col" delay={200}>
          <div className="visual-card-wrapper">
            <img src="/assets/cloud/IMG_8629_kjol0o.jpg" alt="The Income Gap - Dry Season" />
          </div>
        </Reveal>
        <div className="problem-text-col">
          <Reveal delay={100}><h3 className="problem-title">The Income Gap</h3></Reveal>
          <Reveal delay={200}>
            <h4 className="problem-tagline">In northern Ghana, farming lasts five months. Poverty lasts twelve.</h4>
          </Reveal>
          <Reveal delay={300}>
            <p className="problem-desc">
              The rains come, the crops grow, the harvest is sold. Then seven to nine months of nothing. No income. No safety net. No alternative, until now.
            </p>
            <p className="problem-desc">
              We introduced commercial beekeeping as a year-round income source. Bees do not follow the rainfall calendar. Our farmers harvest two to three times a year, in every season, including the dry months that used to mean survival mode.
            </p>
          </Reveal>
          <Reveal delay={400}>
            <button className="problem-btn" onClick={() => handleScrollToForm('general_partnership')}>Partner With Us ↗</button>
          </Reveal>
        </div>
      </div>

      {/* PROBLEM 2 */}
      <div className="problem-row reverse">
        <Reveal className="problem-visual-col" delay={200}>
          <div className="visual-card-wrapper">
            <img src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80" alt="The Forest Crisis - Deforestation Prevention" />
          </div>
        </Reveal>
        <div className="problem-text-col">
          <Reveal delay={100}><h3 className="problem-title">The Forest Crisis</h3></Reveal>
          <Reveal delay={200}>
            <h4 className="problem-tagline">Trees were falling because people had no other choice.</h4>
          </Reveal>
          <Reveal delay={300}>
            <p className="problem-desc">
              When income stops, desperate decisions begin. Charcoal production, bush burning, illegal logging are not acts of indifference, but acts of survival from communities with no alternative.
            </p>
            <p className="problem-desc">
              We changed the economics. A beekeeping farmer has a direct financial reason to protect the forest around their hives. Healthy trees mean stronger colonies. Stronger colonies mean more honey. More honey means income. The forest becomes an asset not a last resort.
            </p>
          </Reveal>
          <Reveal delay={400}>
            <button className="problem-btn" onClick={() => document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' })}>Explore Map ↗</button>
          </Reveal>
        </div>
      </div>

      {/* PROBLEM 3 */}
      <div className="problem-row">
        <Reveal className="problem-visual-col" delay={200}>
          <div className="visual-card-wrapper">
            <img src="/assets/cloud/IMG_8513_ptn0eq.jpg" alt="Who Gets Left Out - Women &amp; Youth Trainees" />
          </div>
        </Reveal>
        <div className="problem-text-col">
          <Reveal delay={100}><h3 className="problem-title">Who Gets Left Out</h3></Reveal>
          <Reveal delay={200}>
            <h4 className="problem-tagline">Women and youth inherited the smallest share of opportunity.</h4>
          </Reveal>
          <Reveal delay={300}>
            <p className="problem-desc">
              Land titles, formal credit, collateral - the barriers that shut most people out of economic programmes shut women and youth out first.
            </p>
            <p className="problem-desc">
              Beekeeping requires none of those things. It requires skill, dedication, and a hive. We provide all three. Our training programmes prioritise women and youth by design and the results speak for themselves.
            </p>
          </Reveal>
          <Reveal delay={400}>
            <button className="problem-btn" onClick={() => handleScrollToForm('support_training')}>Support Our Training ↗</button>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

// ---------- The Model (How We Work) ----------
const Model = () => {
  return (
    <section className="model-section theme-dark-section" id="model-section">
      <style>{`
        .impact-page-wrapper section.model-section {
          padding: 120px 0;
          background-color: #0c0803 !important; /* Deep dark warm brown */
          color: #ffffff !important;
          margin-top: 80px !important;
          margin-bottom: 0 !important;
          margin-left: auto !important;
          margin-right: auto !important;
          max-width: 100% !important;
          width: 100% !important;
        }
        body.theme-light-page .model-section-header h2 {
          color: #ffffff !important;
        }
        body.theme-light-page .model-section-header p {
          color: #ffa200 !important;
        }
        body.theme-light-page .card-deploy .card-title {
          color: #ffffff !important;
        }
        body.theme-light-page .liquid-slide-drawer {
          background-color: #000000 !important;
        }
        body.theme-light-page .drawer-title {
          color: #ffa200 !important;
        }
        body.theme-light-page .drawer-text {
          color: #ffffff !important;
        }
        body.theme-light-page .drawer-close-btn {
          color: #ffffff !important;
        }
        .model-section-header {
          text-align: center;
          margin-bottom: 80px;
        }
        .model-section-header h2 {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(32px, 5vw, 56px);
          font-weight: 700;
          color: #ffffff;
          margin: 0;
          text-transform: uppercase;
        }
        .model-section-header p {
          font-family: 'Poppins', sans-serif;
          font-size: clamp(14px, 2vw, 17px);
          color: #ffa200;
          margin-top: 12px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-weight: 600;
        }
        .model-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 32px;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .model-card {
          min-height: 520px;
          border-radius: 28px;
          padding: 40px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
          position: relative;
          overflow: hidden;
          /* Safari border-radius clipping fixes */
          transform: translateZ(0);
          -webkit-mask-image: -webkit-radial-gradient(white, black);
        }
        .model-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(255, 162, 0, 0.08);
        }
        .card-main-content {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%;
          transition: transform 0.4s ease, opacity 0.4s ease;
        }
        .model-card:hover .card-main-content {
          transform: translateY(-10px);
          opacity: 0.25;
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .card-chip {
          font-family: 'Poppins', sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 6px 14px;
          border-radius: 999px;
          background-color: rgba(255, 162, 0, 0.1);
          color: #ffa200;
        }
        .card-chip.dark {
          background-color: rgba(0,0,0,0.15);
          color: #ffffff;
        }
        .card-arrow-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background-color: #f5f4f0;
          color: #141006;
          display: grid;
          place-items: center;
          font-size: 16px;
          font-weight: 700;
          transition: transform 0.3s ease;
        }
        .card-arrow-btn.dark-arrow {
          background-color: #ffffff;
          color: #ffa200;
        }
        .model-card:hover .card-arrow-btn {
          transform: rotate(45deg);
        }
        .card-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(20px, 2.5vw, 28px);
          font-weight: 700;
          line-height: 1.25;
          margin: 0;
        }
        .card-image-bottom {
          width: 100%;
          height: 260px;
          border-radius: 18px;
          background-size: cover;
          background-position: center;
          margin-top: 24px;
        }

        /* Card themes */
        .card-train {
          background: #ffffff;
          color: #141006;
        }
        .card-deploy {
          background: #ffa200;
          color: #ffffff;
        }
        .card-connect {
          background: #ffffff;
          color: #141006;
        }

        .card-train .card-title,
        .card-connect .card-title {
          color: #141006 !important;
        }

        /* Slide-up drawer (Partial height, black background, fits card radius) with corner-pivot / 3D rotation animations */
        .liquid-slide-drawer {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 68%;
          background: #000000; /* Pure Black background */
          color: #ffffff;
          padding: 32px 40px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          z-index: 10;
          border-radius: 28px; /* Fully rounded to match card */
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease;
          opacity: 0;
          pointer-events: none;
        }
        .card-train .liquid-slide-drawer {
          transform-origin: bottom left;
          transform: rotate(-90deg);
        }
        .card-deploy .liquid-slide-drawer {
          transform: translateY(100%);
        }
        .card-connect .liquid-slide-drawer {
          transform-origin: bottom right;
          transform: rotate(90deg);
        }
        .model-card:hover .liquid-slide-drawer {
          opacity: 1;
          pointer-events: auto;
          transform: rotate(0deg) rotateX(0deg) translateY(0) !important;
        }
        .drawer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          width: 100%;
        }
        .drawer-chip {
          font-family: 'Poppins', sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 6px 14px;
          border-radius: 999px;
          background-color: rgba(255, 255, 255, 0.15);
          color: #ffffff; /* Pure white */
        }
        .drawer-close-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: rgba(255, 255, 255, 0.15);
          color: #ffffff; /* White */
          display: grid;
          place-items: center;
          font-size: 14px;
          font-weight: 700;
        }
        .drawer-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #ffa200 !important; /* Gold for important title */
          margin: 0 0 12px 0;
          text-transform: uppercase;
        }
        .drawer-text {
          font-family: 'Poppins', sans-serif;
          font-size: 13.5px;
          line-height: 1.6;
          color: #ffffff !important; /* White for description body */
          margin: 0;
        }

        @media (max-width: 992px) {
          .model-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .impact-page-wrapper section.model-section {
            padding: 80px 0;
          }
        }
      `}</style>

      <div className="model-section-header">
        <Reveal>
          <p>How We Work</p>
        </Reveal>
        <Reveal delay={100}>
          <h2>The Model</h2>
        </Reveal>
      </div>

      <div className="model-grid">
        {/* CARD 1: TRAIN */}
        <Reveal delay={200}>
          <div className="model-card card-train">
            <div className="card-main-content">
              <div className="card-header">
                <div className="card-arrow-btn">↗</div>
              </div>
              <h3 className="card-title">Practical, Field-Based Training</h3>
              <div className="card-image-bottom" style={{ backgroundImage: 'url(/assets/cloud/IMG_8616_kkxxef.jpg)' }} />
            </div>
            
            {/* Liquid Slide Drawer */}
            <div className="liquid-slide-drawer">
              <div className="drawer-header" style={{ justifyContent: 'flex-end' }}>
                <div className="drawer-close-btn">↓</div>
              </div>
              <h4 className="drawer-title">TRAIN</h4>
              <p className="drawer-text">
                Hands-on, field-based, apiary-side. Our trainers have run active commercial operations. We teach what works, not what reads well in a textbook.
              </p>
            </div>
          </div>
        </Reveal>

        {/* CARD 2: DEPLOY */}
        <Reveal delay={300}>
          <div className="model-card card-deploy">
            <div className="card-main-content">
              <div className="card-header">
                <div className="card-arrow-btn dark-arrow">↗</div>
              </div>
              <h3 className="card-title">Modern Beehives &amp; Sourcing</h3>
              <div className="card-image-bottom" style={{ backgroundImage: 'url(/assets/cloud/IMG_8664_jfe3w8.jpg)' }} />
            </div>

            {/* Liquid Slide Drawer */}
            <div className="liquid-slide-drawer">
              <div className="drawer-header" style={{ justifyContent: 'flex-end' }}>
                <div className="drawer-close-btn">↓</div>
              </div>
              <h4 className="drawer-title">DEPLOY</h4>
              <p className="drawer-text">
                We supply modern beehives, protective equipment, and colony health support. Placement is optimised for local flora and rainfall patterns. Our team stays present throughout setups and harvesting cycles because training without follow-through produces abandonment, not livelihoods.
              </p>
            </div>
          </div>
        </Reveal>

        {/* CARD 3: CONNECT */}
        <Reveal delay={400}>
          <div className="model-card card-connect">
            <div className="card-main-content">
              <div className="card-header">
                <div className="card-arrow-btn">↗</div>
              </div>
              <h3 className="card-title">Certified Outgrower Supply Chain</h3>
              <div className="card-image-bottom" style={{ backgroundImage: 'url(/assets/cloud/gold-honey-in-honeycomb-closeup-bee-products-with-2023-11-27-05-11-21-utc_iwfm8v.jpg)' }} />
            </div>

            {/* Liquid Slide Drawer */}
            <div className="liquid-slide-drawer">
              <div className="drawer-header" style={{ justifyContent: 'flex-end' }}>
                <div className="drawer-close-btn">↓</div>
              </div>
              <h4 className="drawer-title">CONNECT</h4>
              <p className="drawer-text">
                A farmer who produces but cannot sell has not been helped. We absorb outgrower harvests into The Honey Palace Africa's certified supply chain, Halal, FDA, GSA and ensure fair, documented payment. No exploitation.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

// ---------- Stats ----------
const Stats = () => {
  const [farmers, setFarmers] = useState(0);
  const [hives, setHives] = useState(0);
  const [trees, setTrees] = useState(0);
  const [regions, setRegions] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            let f = 0;
            const fId = setInterval(() => {
              f += 100;
              if (f >= 5000) { f = 5000; clearInterval(fId); }
              setFarmers(f);
            }, 20);

            let h = 0;
            const hId = setInterval(() => {
              h += 150;
              if (h >= 7500) { h = 7500; clearInterval(hId); }
              setHives(h);
            }, 20);

            let t = 0;
            const tId = setInterval(() => {
              t += 400;
              if (t >= 21000) { t = 21000; clearInterval(tId); }
              setTrees(t);
            }, 20);

            let r = 0;
            const rId = setInterval(() => {
              r += 1;
              if (r >= 7) { r = 7; clearInterval(rId); }
              setRegions(r);
            }, 120);

            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="impact-stats" id="stats-section" ref={ref} data-theme="light" style={{ padding: '100px 0' }}>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <Reveal>
          <h2 className="display" style={{ fontFamily: 'Tango Sans, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            The Numbers
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <p style={{ fontSize: 'clamp(14px, 2vw, 17px)', color: '#5d5a4f', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '8px', fontWeight: 600 }}>
            No clutter, just the facts
          </p>
        </Reveal>
        
        <div className="big-number">{farmers.toLocaleString()}+</div>
        <div style={{ fontSize: 13, color: '#444', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>Farmers Trained</div>
        
        <div className="stats-grid">
          <Reveal delay={200}>
            <div className="stat-item">
              <div className="num" style={{ color: '#ffa200' }}>{hives.toLocaleString()}+</div>
              <div className="lab">Hives Deployed</div>
            </div>
          </Reveal>
          <Reveal delay={300}>
            <div className="stat-item">
              <div className="num" style={{ color: '#ffa200' }}>{trees.toLocaleString()}+</div>
              <div className="lab">Trees Planted & Protected</div>
            </div>
          </Reveal>
          <Reveal delay={400}>
            <div className="stat-item">
              <div className="num" style={{ color: '#ffa200' }}>{regions}</div>
              <div className="lab">Regions of Active Operations</div>
            </div>
          </Reveal>
        </div>

        <div style={{ textAlign: 'center', marginTop: '56px' }}>
          <Reveal delay={500}>
            <p style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: '15px',
              fontStyle: 'italic',
              color: '#8c887a',
              fontWeight: '500'
            }}>
              These are not projections. This is what has already happened.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

// ---------- Environmental Commitment & SDGs ----------
const Commitment = () => {
  const [hoveredSdg, setHoveredSdg] = useState(null);
  
  const sdgs = [
    {
      num: 1,
      name: "SDG 1 - No Poverty",
      color: "#e5243b",
      impact: "We provide stable, year-round outgrower income and modern beekeeping equipment, stopping rural poverty at the root.",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <path d="M4 14v4h1v-4c0-.55-.45-1-1-1zm6 0v6h1v-6c0-.55-.45-1-1-1zm6 0v4h1v-4c0-.55-.45-1-1-1zm-9-5c0-.55.45-1 1-1h1c.55 0 1 .45 1 1v4H7V9zm6 0c0-.55.45-1 1-1h1c.55 0 1 .45 1 1v4h-3V9z"/>
          <circle cx="6.5" cy="5.5" r="1.5"/>
          <circle cx="11.5" cy="5.5" r="1.5"/>
          <circle cx="16.5" cy="5.5" r="1.5"/>
        </svg>
      )
    },
    {
      num: 3,
      name: "SDG 3 - Good Health & Wellbeing",
      color: "#4c9f38",
      impact: "Supplying 100% pure, natural, certified organic honey to combat nutritional deficits and sustain public health.",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
          <path d="M4.5 12h3l2.5-7 3.5 14 2-10 1.5 3h2.5" />
        </svg>
      )
    },
    {
      num: 5,
      name: "SDG 5 - Gender Equality",
      color: "#ff3a21",
      impact: "Prioritizing women in beekeeping training programs to secure independent income without traditional land barriers.",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <path d="M12 2C9.24 2 7 4.24 7 7c0 2.26 1.5 4.18 3.55 4.77v2.18H9v2h1.55v2.18h-2.18v2h2.18V24h2v-1.87h2.18v-2h-2.18V18H15v-2h-1.45v-2.18C15.5 13.18 17 11.26 17 7c0-2.76-2.24-5-5-5zm0 8c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/>
        </svg>
      )
    },
    {
      num: 13,
      name: "SDG 13 - Climate Action",
      color: "#3f7e44",
      impact: "Stopping forest wood-clearing charcoal burning by proving that standing woodlands are more lucrative for honey yields.",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2"/>
          <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zm0 13c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>
        </svg>
      )
    },
    {
      num: 15,
      name: "SDG 15 - Life on Land",
      color: "#56c02b",
      impact: "Protecting biodiversity and indigenous forests directly through managed pollination grids and native tree planting.",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <path d="M12 2L1 21h22L12 2zm0 4.83l7.33 12.67H4.67L12 6.83z"/>
          <circle cx="12" cy="14" r="2.5"/>
          <path d="M19 14.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5.67 1.5 1.5 1.5 1.5-.67 1.5-1.5z"/>
        </svg>
      )
    }
  ];

  return (
    <section className="commitment-section" id="commitment-section">
      <style>{`
        .commitment-section {
          padding: 120px 0;
          background-color: #ffffff;
        }
        .commitment-container {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 80px;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .commitment-left {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .commitment-right {
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
        }
        .commitment-chip {
          display: inline-block;
          font-family: 'Poppins', sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #ffa200;
          background-color: rgba(255, 162, 0, 0.08);
          padding: 6px 16px;
          border-radius: 999px;
          width: max-content;
          margin-bottom: 20px;
        }
        .commitment-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(32px, 4vw, 48px);
          font-weight: 700;
          color: #141006;
          line-height: 1.15;
          margin: 0 0 24px 0;
        }
        .commitment-tagline {
          font-family: 'Poppins', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #ffa200;
          margin-bottom: 16px;
        }
        .commitment-desc {
          font-family: 'Poppins', sans-serif;
          font-size: 15px;
          line-height: 1.7;
          color: #5d5a4f;
          margin-bottom: 40px;
        }
        .commitment-stats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          border-top: 1px solid #efe9d6;
          padding-top: 32px;
        }
        .commitment-stat-card {
          display: flex;
          flex-direction: column;
        }
        .commitment-stat-val {
          font-family: 'Tango Sans', sans-serif;
          font-size: 32px;
          font-weight: 700;
          color: #141006;
          margin-bottom: 4px;
        }
        .commitment-stat-lbl {
          font-family: 'Poppins', sans-serif;
          font-size: 13px;
          color: #8c887a;
          font-weight: 500;
        }
        .commitment-stat-footer {
          font-family: 'Poppins', sans-serif;
          font-size: 13px;
          font-style: italic;
          color: #8c887a;
          margin-top: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .commitment-pulse-dot {
          width: 8px;
          height: 8px;
          background-color: #56c02b;
          border-radius: 50%;
          animation: pulse-green 2s infinite;
        }
        @keyframes pulse-green {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(86, 192, 43, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 6px rgba(86, 192, 43, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(86, 192, 43, 0);
          }
        }

        /* Right column: SDGs Grid */
        .sdg-header-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: 24px;
          font-weight: 700;
          color: #141006;
          margin: 0 0 32px 0;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-left: 3px solid #ffa200;
          padding-left: 16px;
        }
        .sdg-compact-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .sdg-compact-item {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          background: #fcfbf7;
          border: 1px solid #efe9d6;
          border-radius: 20px;
          padding: 20px 24px;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          cursor: pointer;
        }
        .sdg-compact-item:hover, .sdg-compact-item.active {
          transform: translateX(8px);
          border-color: #ffa200;
          background-color: #fffdfa;
        }
        .sdg-icon-circle {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          font-weight: 800;
          font-size: 16px;
          color: #ffffff;
          flex-shrink: 0;
        }
        .sdg-text-wrapper {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .sdg-goal-name {
          font-family: 'Tango Sans', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #141006;
        }
        .sdg-goal-desc {
          font-family: 'Poppins', sans-serif;
          font-size: 13.5px;
          line-height: 1.5;
          color: #5d5a4f;
          margin-top: 6px;
          max-height: 0;
          overflow: hidden;
          opacity: 0;
          transition: max-height 0.4s ease, opacity 0.4s ease, margin-top 0.4s ease;
        }
        .sdg-compact-item.active .sdg-goal-desc,
        .sdg-compact-item:hover .sdg-goal-desc {
          max-height: 80px;
          opacity: 1;
        }

        /* Specific light theme text color overrides */
        body.theme-light-page .commitment-section p {
          color: #5d5a4f !important;
        }
        body.theme-light-page .commitment-section .commitment-title {
          color: #141006 !important;
        }
        body.theme-light-page .commitment-section .commitment-tagline {
          color: #ffa200 !important;
        }
        body.theme-light-page .commitment-section .commitment-stat-val {
          color: #141006 !important;
        }
        body.theme-light-page .commitment-section .sdg-goal-name {
          color: #141006 !important;
        }

        @media (max-width: 992px) {
          .commitment-container {
            grid-template-columns: 1fr;
            gap: 60px;
          }
          .commitment-section {
            padding: 80px 0;
          }
        }
      `}</style>

      <div className="commitment-container">
        {/* Left Column: Environmental Commitment */}
        <div className="commitment-left">
          <Reveal delay={100}>
            <h2 className="commitment-title">Environmental Commitment</h2>
          </Reveal>
          <Reveal delay={150}>
            <p className="commitment-tagline">Conservation That Pays for Itself.</p>
          </Reveal>
          <Reveal delay={200}>
            <p className="commitment-desc">
              For every hive we manage, we plant or actively protect a native tree. This is not philanthropy, it is operational logic. The forest sustains the bees. The bees sustain the income. The income sustains the community. The community sustains the forest.
            </p>
          </Reveal>

          <Reveal delay={250}>
            <div className="commitment-stats-grid">
              <div className="commitment-stat-card">
                <span className="commitment-stat-val">21,000</span>
                <span className="commitment-stat-lbl">Trees planted & protected</span>
              </div>
              <div className="commitment-stat-card">
                <span className="commitment-stat-val">7,500+</span>
                <span className="commitment-stat-lbl">Hives in active operation</span>
              </div>
            </div>
            <div className="commitment-stat-footer">
              <span className="commitment-pulse-dot"></span> The counter keeps moving.
            </div>
          </Reveal>
        </div>

        {/* Right Column: SDGs */}
        <div className="commitment-right">
          <Reveal>
            <h3 className="sdg-header-title">SDGs in Action</h3>
          </Reveal>

          <div className="sdg-compact-list">
            {sdgs.map((goal, idx) => (
              <Reveal key={idx} delay={150 + idx * 50}>
                <div 
                  className={`sdg-compact-item ${hoveredSdg === idx ? 'active' : ''}`}
                  onMouseEnter={() => setHoveredSdg(idx)}
                  onMouseLeave={() => setHoveredSdg(null)}
                >
                  <div className="sdg-icon-circle" style={{ backgroundColor: goal.color }}>
                    {goal.icon}
                  </div>
                  <div className="sdg-text-wrapper">
                    <span className="sdg-goal-name">{goal.name}</span>
                    <p className="sdg-goal-desc">{goal.impact}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ---------- Priority Focus Card (with isolated parallax hook) ----------
const PriorityCard = ({ item, index }) => {
  const [bgRef, bgOffset] = useParallax(0.12);

  return (
    <Reveal 
      className={index === 0 ? 'reveal-left' : index === 2 ? 'reveal-right' : 'reveal-zoom'} 
      delay={300 + index * 100}
      style={{ height: '100%', overflow: 'hidden', borderRadius: '28px' }}
    >
      <div className="priority-card" style={{ overflow: 'hidden' }}>
        <div 
          ref={bgRef}
          className="priority-card-bg" 
          style={{ 
            backgroundImage: `url(${item.img})`,
            transform: `translateY(${bgOffset}px) scale(1.15)`
          }}
        />
        <div className="priority-card-content">
          <h3><span style={{ fontSize: '15px', color: '#ffd27f', fontWeight: 600, marginRight: '8px' }}>{item.num}</span>{item.title}</h3>
          <p>{item.text}</p>
        </div>
      </div>
    </Reveal>
  );
};

// ---------- Priority Focus ----------
const Priority = () => {
  const priorities = [
    {
      num: '01 .',
      title: 'Women',
      text: 'Empowering independent revenue streams. Beekeeping requires no large land holding, allowing women to establish financial agency and leadership without barriers.',
      img: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600&q=80'
    },
    {
      num: '02 .',
      title: 'Youth',
      text: 'Creating real rural career opportunities. By providing modern apiculture training and equipment, we break the cycle of seasonal migration and empower the next generation.',
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80'
    },
    {
      num: '03 .',
      title: 'The Land',
      text: 'Preserving and restoring native forests. By creating commercial value in living, standing trees, we end charcoal deforestation, safeguard bees, and protect biodiversity.',
      img: 'https://images.unsplash.com/photo-1473081556163-2a17de81fc97?w=600&q=80'
    }
  ];

  return (
    <section className="impact-priority-section" id="priority-section">
      <div className="priority-container">
        <div className="priority-header">
          <Reveal className="reveal-zoom" delay={100}>
            <h2>Empowering Communities,<br />Preserving Ecosystems</h2>
          </Reveal>
          <Reveal className="reveal-zoom" delay={200}>
            <p>We prioritize the groups carrying the heaviest load and the ecosystem under the greatest pressure.</p>
          </Reveal>
        </div>
        
        <div className="priority-grid">
          {priorities.map((item, index) => (
            <PriorityCard key={index} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

// ---------- Collaboration & Inquiry Form ----------
const Collaboration = () => {
  const [formState, setFormState] = useState({
    orgName: '',
    interestTier: 'Strategic Partner',
    contactPerson: '',
    emailPhone: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [bgRef, bgOffset] = useParallax(0.14);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormState({
        orgName: '',
        interestTier: 'Strategic Partner',
        contactPerson: '',
        emailPhone: '',
        message: ''
      });
    }, 4000);
  };

  const collabAreas = [
    'Pollinator health and climate resilience research',
    'Rural livelihood systems and community adaptation',
    'Biodiversity conservation and reforestation',
    'Sustainable agricultural value chains',
    'Socioeconomic impact studies of beekeeping',
    'Indigenous knowledge & modern farm integration',
    'Honey certification and export market development'
  ];

  return (
    <div className="help-section" id="collaboration-section" style={{ scrollMarginTop: '80px', overflow: 'hidden' }}>
      <div 
        ref={bgRef}
        className="help-bg" 
        style={{ 
          backgroundImage: 'url(https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=1400&q=80)',
          transform: `translateY(${bgOffset}px) scale(1.15)`
        }} 
      />
      <div className="help-content">
        <div className="help-left">
          <Reveal className="reveal-left" delay={100}>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', lineHeight: 1.15 }}>Areas Open For Collaboration</h2>
          </Reveal>
          <Reveal className="reveal-left" delay={200}>
            <ul style={{ listStyleType: 'none', padding: 0, marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {collabAreas.map((area, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14.5px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.4 }}>
                  <span style={{ color: '#ffa200', fontWeight: 'bold', fontSize: '16px' }}>‣</span>
                  {area}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal className="reveal-right" delay={300}>
          <div className="help-form" style={{ background: 'rgba(0,0,0,0.65)', padding: '32px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px', color: '#fff' }}>Partner Inquiry</h3>
            {submitted ? (
              <div style={{ padding: '20px', textAlign: 'center', background: 'rgba(255,162,0,0.15)', borderRadius: '10px', border: '1px solid #ffa200' }}>
                <h4 style={{ color: '#ffa200', fontWeight: 700, fontSize: '16px', marginBottom: '8px' }}>Thank you for reaching out!</h4>
                <p style={{ fontSize: '13px', color: '#eee', lineHeight: 1.5 }}>Our partnership team will review your inquiry and get in touch with you within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <div className="field">Organization Name</div>
                  <input
                    className="input"
                    placeholder="e.g., GIZ or Tullow Oil"
                    value={formState.orgName}
                    onChange={(e) => setFormState({ ...formState, orgName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <div className="field">Tier / Areas of Interest</div>
                  <select
                    className="input"
                    value={formState.interestTier}
                    onChange={(e) => setFormState({ ...formState, interestTier: e.target.value })}
                    style={{ appearance: 'none', background: 'rgba(255,255,255,0.08)', color: '#fff' }}
                  >
                    <option value="Hive Supporter" style={{ color: '#000' }}>Hive Supporter</option>
                    <option value="Community Builder" style={{ color: '#000' }}>Community Builder</option>
                    <option value="Regional Champion" style={{ color: '#000' }}>Regional Champion</option>
                    <option value="Strategic Partner" style={{ color: '#000' }}>Strategic Partner / Custom Scale</option>
                    <option value="Research & Biodiversity" style={{ color: '#000' }}>Research & Biodiversity Collaboration</option>
                  </select>
                </div>
                <div>
                  <div className="field">Contact Person</div>
                  <input
                    className="input"
                    placeholder="Enter your full name"
                    value={formState.contactPerson}
                    onChange={(e) => setFormState({ ...formState, contactPerson: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <div className="field">Email or Phone Number</div>
                  <input
                    className="input"
                    placeholder="e.g., partner@domain.org"
                    value={formState.emailPhone}
                    onChange={(e) => setFormState({ ...formState, emailPhone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <div className="field">Brief Message</div>
                  <textarea
                    className="input"
                    placeholder="Tell us about your sustainability or CSR goals"
                    rows="3"
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    style={{ resize: 'none', fontFamily: 'inherit' }}
                  />
                </div>
                <button type="submit" className="submit" style={{ width: '100%', borderRadius: '999px', marginTop: '6px' }}>
                  Start a Conversation ↗
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
};

// ---------- Close / Partner With Us CTA ----------
const Join = () => {
  const handleScrollToForm = () => {
    const el = document.getElementById('collaboration-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="impact-join" id="join" style={{ minHeight: '600px' }} data-theme="light">
      <div className="float f1" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=300&q=80)' }} />
      <div className="float f2" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=300&q=80)' }} />
      <div className="float f3" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&q=80)' }} />
      <div className="float f4" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=300&q=80)' }} />
      <div className="float f5" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80)' }} />
      <div className="float f6" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1473081556163-2a17de81fc97?w=300&q=80)' }} />
      <Reveal delay={100}>
        <h2 className="display" style={{ fontSize: 'clamp(32px, 5.5vw, 68px)', padding: '0 20px', lineHeight: 1.15 }}>
          "Train one. Equip ten. Lift a community.<br/>
          That is the maths of The Honey Palace."
        </h2>
      </Reveal>
      <Reveal delay={200}>
        <div style={{ maxWidth: '850px', textAlign: 'center', padding: '0 24px', color: '#5d5a4f', fontSize: '15px', lineHeight: 1.65, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p>
            This is not just an agriculture project. It is a climate action, women and youth empowerment, and rural economic transformation initiative. We have the model, the team, the trust, and the track record. What we need is partners willing to scale it.
          </p>
          <p>
            If your organisation is working on sustainability goals, community impact programmes, ESG reporting, or rural enterprise investment — we would like to start a conversation.
          </p>
        </div>
      </Reveal>
      <Reveal delay={300}>
        <div className="cta-row" style={{ marginTop: '16px' }}>
          <button className="cta-primary" onClick={handleScrollToForm}>Start a Conversation ↗</button>
        </div>
      </Reveal>
      <Reveal delay={400}>
        <div style={{ marginTop: '24px', fontSize: '12.5px', color: '#888', display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center', letterSpacing: '0.05em' }}>
          <span><strong>Email:</strong> hello@thehoneypalaceafrica.com</span>
          <span><strong>Phone:</strong> +233 50 260 6270 | +233 55 454 8978</span>
          <span><strong>Web:</strong> thehoneypalaceafrica.com</span>
          <span><strong>Socials:</strong> @thehoneypalaceafrica</span>
        </div>
      </Reveal>
    </section>
  );
};

// ---------- ImpactMapTracker (Interactive Map & Live Tracker) ----------
const ImpactMapTracker = () => {
  const [activeRegion, setActiveRegion] = useState('northern');
  const [liveTrees, setLiveTrees] = useState(21742);

  // Live rolling counter simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTrees(prev => prev + 1);
    }, 8000); // add 1 tree every 8 seconds
    return () => clearInterval(interval);
  }, []);

  const regions = {
    northern: {
      name: 'Northern Ghana Region',
      keepers: '1,850+',
      hives: '3,200+',
      trees: '12,500+',
      flowers: 'Neem Blossom, Shea, robust Multifloral wildflower nectars',
      description: 'Our primary sourcing hub, supporting high-capacity outgrower networks and providing critical dry-season livelihood safety nets for women & youth.',
      x: 540,
      y: 282
    },
    nkwanta: {
      name: 'Nkwanta (Volta Hub)',
      keepers: '450+',
      hives: '800+',
      trees: '4,200+',
      flowers: 'Wild Mango, Moringa flower, forest honey nectars',
      description: 'Bordering native woodlands, this hub enhances honeybee pollination grids to conserve local biodiversity and restore indigenous forest buffer zones.',
      x: 757,
      y: 463
    },
    somanya: {
      name: 'Somanya (Eastern Hub)',
      keepers: '500+',
      hives: '750+',
      trees: '3,550+',
      flowers: 'Cashew flower, Acacia, Citrus orchard blossoms',
      description: 'Pioneering agroforestry beekeeping, we integrate hives inside mango and cashew farms, increasing crop yields by up to 40% through organic pollination.',
      x: 674,
      y: 805
    },
    accra: {
      name: 'Accra (Greater Accra)',
      keepers: '200+',
      hives: '250+',
      trees: '1,500+',
      flowers: 'Multifloral garden nectars, Neem, local coastal flora',
      description: 'Home to our primary distribution hub, quality testing laboratory, and Ghana\'s first exclusive honey showroom located at Adenta Frafraha.',
      x: 644,
      y: 884
    }
  };

  return (
    <section className="impact-map-section" id="map-section" data-theme="light">
      <Reveal delay={100}>
        <h2 className="display" style={{ textTransform: 'none', marginBottom: '12px' }}>
          One Hive, One Tree
        </h2>
      </Reveal>
      <Reveal delay={150}>
        <p style={{ maxWidth: '750px', textAlign: 'center', margin: '0 auto 40px auto', color: '#5d5a4f', fontSize: '15px' }}>
          Explore our interactive reforestation map to see active beekeeping hubs and how every managed hive contributes to planting and protecting native trees.
        </p>
      </Reveal>

      {/* Live Rolling Reforestation Counter Banner */}
      <Reveal delay={200} style={{ width: '100%' }}>
        <div className="live-counter-banner">
          <div className="counter-item">
            <span className="counter-label">Managed Hives Deployed</span>
            <span className="counter-number font-poppins">5,000+</span>
          </div>
          <div className="counter-divider"></div>
          <div className="counter-item">
            <span className="counter-label">
              <span className="live-pulse-dot"></span> Trees Planted &amp; Protected (Live)
            </span>
            <span className="counter-number font-poppins live-trees-ticker">
              {liveTrees.toLocaleString()}
            </span>
          </div>
          <div className="counter-divider"></div>
          <div className="counter-item">
            <span className="counter-label">Total Outgrowers Supported</span>
            <span className="counter-number font-poppins">800+</span>
          </div>
        </div>
      </Reveal>

      <div className="map-dashboard-container">
        {/* Left Column: Stylized Vector Map of Ghana */}
        <div className="map-vector-wrapper">
          <svg
            viewBox="130 -20 760 1080"
            className="ghana-svg-map"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Background grids */}
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255, 162, 0, 0.04)" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect x="130" y="-20" width="760" height="1080" fill="url(#grid)" rx="20"/>

            {/* High-fidelity Ghana Outline */}
            <g transform="translate(0, 1024) scale(0.1, -0.1)">
              <path
                className="ghana-border-outline"
                d="M6270 10222 c0 -13 -19 -33 -54 -57 -52 -36 -55 -37 -77 -21 -13 9
-38 16 -56 16 -26 0 -36 -6 -48 -30 -12 -23 -13 -35 -5 -50 9 -17 5 -22 -28
-39 -21 -11 -44 -27 -51 -35 -9 -11 -30 -16 -66 -16 -57 0 -68 -8 -108 -81
l-18 -32 -34 33 c-19 19 -35 40 -35 47 0 25 -41 33 -165 33 -102 0 -127 -3
-131 -15 -9 -22 -34 -18 -62 7 -25 25 -132 41 -242 39 -501 -12 -509 -12 -542
6 -24 12 -65 18 -154 21 -117 4 -122 3 -129 -17 l-6 -21 -972 3 c-917 2 -972
1 -975 -15 -2 -10 7 -32 19 -49 21 -30 21 -32 5 -65 -9 -19 -27 -40 -41 -46
-14 -6 -28 -22 -30 -35 -3 -13 -7 -35 -11 -50 -3 -16 -23 -64 -46 -107 -36
-70 -39 -81 -25 -91 14 -10 14 -16 -6 -60 l-23 -48 38 -108 c44 -129 49 -139
95 -190 33 -36 38 -38 76 -32 36 5 40 4 34 -11 -4 -10 -7 -22 -7 -27 0 -6 -13
-14 -28 -20 -29 -10 -62 -62 -62 -99 0 -21 92 -100 116 -100 21 0 -18 -72 -51
-94 -21 -14 -23 -20 -15 -36 15 -28 23 -131 12 -160 -7 -19 -3 -40 19 -94 27
-64 28 -73 19 -132 -10 -59 -9 -68 15 -114 14 -27 25 -54 25 -59 0 -6 -20 -40
-44 -76 l-44 -66 20 -47 c11 -26 29 -58 38 -72 17 -23 17 -25 -6 -62 -30 -47
-24 -81 20 -110 17 -11 48 -42 69 -69 30 -39 38 -57 38 -91 0 -24 1 -66 2 -95
2 -47 -2 -56 -32 -87 -32 -33 -33 -36 -21 -66 7 -18 24 -36 37 -41 34 -13 28
-40 -17 -84 -22 -21 -47 -58 -56 -82 -9 -24 -22 -43 -29 -43 -6 0 -16 -24 -22
-52 -6 -29 -13 -60 -17 -68 -13 -30 17 -50 104 -69 84 -18 85 -18 83 -47 -4
-44 25 -124 45 -124 13 0 17 -10 19 -47 1 -27 3 -66 4 -88 1 -22 -1 -49 -5
-61 -6 -15 -2 -23 16 -31 22 -10 27 -33 97 -461 40 -248 71 -457 68 -465 -6
-16 -99 -39 -140 -35 -21 2 -32 -3 -44 -24 -16 -25 -16 -29 -1 -45 15 -17 54
-122 47 -127 -2 -1 -40 -12 -84 -25 -72 -20 -86 -28 -140 -82 -36 -35 -69 -59
-82 -59 -19 0 -22 -7 -28 -65 -6 -52 -12 -69 -31 -84 -16 -12 -24 -29 -24 -49
0 -16 -7 -35 -15 -42 -8 -7 -15 -19 -15 -27 0 -7 -7 -16 -16 -20 -9 -3 -42
-62 -75 -131 -55 -116 -59 -130 -59 -196 0 -48 -14 -134 -44 -266 l-44 -194
23 -30 23 -30 -59 -85 c-49 -71 -59 -91 -59 -127 l0 -42 -49 -7 c-28 -4 -54
-12 -59 -18 -6 -7 -51 -88 -102 -182 -108 -200 -122 -248 -97 -328 25 -79 23
-107 -7 -107 -48 0 -76 -61 -41 -90 11 -9 15 -33 15 -86 0 -47 11 -118 31
-201 17 -70 34 -164 38 -208 6 -74 8 -80 31 -85 21 -5 32 -24 71 -123 33 -84
48 -139 53 -191 5 -57 18 -98 55 -183 l49 -111 -9 -103 c-14 -181 -17 -169 42
-169 l51 0 -4 -42 c-3 -24 0 -58 4 -76 9 -33 11 -34 46 -27 20 4 49 13 65 21
26 14 34 13 95 -7 103 -34 96 -26 103 -125 4 -58 15 -115 33 -163 15 -42 26
-96 26 -124 0 -46 -2 -49 -23 -44 -12 2 -30 8 -39 12 -16 6 -18 1 -18 -36 0
-26 -7 -50 -17 -61 -15 -17 -15 -20 5 -41 14 -15 22 -36 22 -58 0 -19 12 -59
26 -89 34 -74 28 -95 -32 -104 -25 -3 -77 -3 -114 0 -45 5 -69 3 -74 -5 -12
-19 -122 -13 -167 9 -31 16 -55 20 -107 18 -64 -3 -67 -4 -70 -29 -3 -25 0
-27 160 -72 128 -37 196 -50 318 -62 139 -15 173 -22 337 -76 100 -32 215 -64
255 -70 151 -24 281 -80 331 -144 15 -19 41 -42 57 -50 16 -9 32 -26 36 -39 4
-18 17 -27 50 -36 32 -9 49 -21 60 -41 18 -35 48 -38 104 -9 22 11 53 20 70
20 25 0 41 11 81 54 32 36 66 60 101 75 29 12 70 30 90 41 20 11 45 20 56 20
24 0 52 31 52 58 0 30 50 61 117 74 32 6 63 12 69 13 6 2 14 22 18 44 6 37 9
41 35 41 16 0 44 6 62 14 19 8 67 19 108 25 41 7 86 20 101 31 16 11 44 20 65
20 20 0 67 9 103 19 37 11 106 26 155 35 89 17 197 62 259 109 19 15 51 34 72
42 35 15 39 15 51 -1 11 -16 21 -17 108 -6 53 7 120 12 151 12 59 0 68 5 172
101 75 70 194 122 327 144 44 7 102 54 111 90 4 15 35 46 81 80 58 43 83 55
111 55 20 0 82 15 139 34 56 19 142 47 191 62 49 14 106 37 127 51 20 13 51
26 68 30 19 3 47 25 77 58 31 36 59 56 84 63 21 6 50 19 65 29 15 11 88 43
160 71 l133 53 87 -12 c86 -11 438 -17 447 -8 3 2 0 22 -6 44 -15 56 -22 169
-10 161 5 -3 12 -25 15 -48 2 -24 19 -73 37 -110 l32 -68 88 0 c52 0 105 6
130 15 23 8 68 15 99 15 46 0 64 5 92 26 19 14 40 29 47 33 7 4 28 65 46 137
19 71 38 139 43 151 9 26 99 97 187 150 92 55 89 50 65 93 -19 33 -28 39 -68
45 -108 15 -111 16 -131 54 -10 20 -35 51 -54 70 -22 20 -40 51 -49 80 l-13
46 -79 3 -79 3 -51 48 c-27 26 -62 55 -77 65 -32 21 -129 137 -152 184 -17 33
-17 34 8 67 39 50 35 65 -17 65 -36 0 -49 6 -75 33 -29 30 -32 38 -33 102 -2
108 -6 118 -67 134 -47 13 -52 17 -52 42 0 20 -10 36 -35 56 -40 32 -42 44
-15 97 22 45 14 71 -26 86 -20 8 -25 16 -22 37 2 23 10 29 47 40 24 7 53 20
63 30 31 28 50 83 43 123 -18 104 -18 131 4 154 14 15 24 41 27 77 3 30 15 67
26 83 19 26 19 33 8 106 l-12 79 -71 -2 -70 -2 -36 60 c-27 47 -36 73 -39 122
-7 100 3 130 47 153 44 22 51 35 51 91 0 36 26 79 48 79 4 0 8 19 8 43 0 23 1
56 2 72 0 17 1 44 1 60 -1 17 2 51 6 77 5 30 3 65 -5 95 -18 66 -29 141 -39
253 -8 85 -7 98 10 121 16 24 17 28 4 39 -8 7 -15 20 -15 30 0 25 73 79 139
101 72 24 81 49 45 113 -13 22 -24 49 -24 58 0 10 -16 33 -35 52 -26 26 -35
44 -35 68 0 57 -32 95 -95 113 -41 12 -59 23 -67 41 -6 13 -20 24 -30 24 -10
0 -26 9 -35 20 -10 11 -25 20 -35 20 -10 0 -30 19 -45 43 -31 49 -123 246
-123 265 0 17 45 15 60 -3 19 -23 30 -18 30 16 0 31 1 32 40 26 37 -5 40 -3
40 19 0 14 9 42 20 64 11 22 20 49 20 61 0 12 -22 57 -50 101 -27 43 -51 91
-52 106 -1 15 8 46 21 70 18 35 20 49 12 77 -8 28 -6 37 11 52 40 36 58 86 47
131 -8 37 -6 46 21 89 27 43 30 54 30 134 l0 87 -31 11 c-23 8 -29 15 -25 29
5 15 -3 21 -47 35 -52 17 -151 22 -193 11 -11 -3 -25 -17 -30 -32 -8 -21 -23
-31 -68 -45 -70 -23 -106 -17 -106 17 0 14 -3 31 -6 40 -5 13 1 16 33 16 29 0
46 7 63 25 l23 25 -44 0 c-42 0 -47 3 -62 36 -10 19 -15 40 -11 45 3 5 38 10
77 10 40 0 84 0 99 0 33 0 52 21 43 50 -6 19 -12 20 -53 14 -55 -8 -51 -8 -79
-6 -14 1 -23 7 -23 18 0 9 -8 25 -17 35 -15 17 -15 20 -1 35 13 13 22 14 49 4
17 -6 45 -11 60 -11 27 0 29 2 29 43 0 24 -7 52 -15 63 -22 29 -19 100 6 134
19 25 21 37 15 95 -6 61 -5 69 19 96 31 37 31 46 3 76 -30 32 -16 76 25 81 26
3 28 6 22 35 -4 18 -20 46 -36 62 -18 20 -27 37 -23 50 2 11 11 67 19 125 9
58 18 120 22 139 l6 34 -39 -6 c-38 -5 -40 -4 -73 45 -26 40 -32 58 -28 84 5
27 1 35 -20 49 -23 15 -27 15 -41 2 -13 -14 -19 -14 -43 -2 -23 13 -29 13 -39
0 -10 -13 -19 -2 -50 62 -21 43 -41 86 -44 95 -3 12 -20 20 -48 24 -34 5 -53
17 -90 55 -52 53 -77 69 -108 69 -12 0 -39 12 -60 27 -30 22 -40 38 -49 76
-16 72 -15 77 41 168 50 82 54 94 74 233 5 38 14 56 37 75 29 24 29 27 24 94
-5 75 -6 77 -75 103 -40 16 -45 16 -81 0 -37 -17 -40 -17 -78 3 -22 11 -43 29
-45 39 -4 15 -18 20 -74 26 -38 4 -86 9 -106 13 -33 5 -38 3 -38 -15z"
                fill="rgba(20, 16, 6, 0.03)"
                stroke="var(--clr-gold)"
                strokeWidth="20"
                strokeDasharray="40 20"
              />
            </g>

            {/* Connecting lines linking hubs to Accra showroom */}
            {Object.keys(regions).map((key) => {
              if (key === 'accra') return null;
              const r = regions[key];
              const accra = regions['accra'];
              return (
                <line
                  key={`line-${key}`}
                  x1={r.x}
                  y1={r.y}
                  x2={accra.x}
                  y2={accra.y}
                  className={`map-connecting-line ${activeRegion === key ? 'active' : ''}`}
                />
              );
            })}

            {/* Region Interactive Hotspots/Anchors */}
            {Object.keys(regions).map((key) => {
              const r = regions[key];
              const isSelected = activeRegion === key;
              return (
                <g
                  key={key}
                  className="map-node-group"
                  onClick={() => setActiveRegion(key)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Outer glowing pulsing circle */}
                  <circle
                    cx={r.x}
                    cy={r.y}
                    r={isSelected ? 32 : 20}
                    className={`map-node-pulse ${isSelected ? 'active' : ''}`}
                  />
                  {/* Interactive hover padding (invisible) */}
                  <circle
                    cx={r.x}
                    cy={r.y}
                    r="40"
                    fill="transparent"
                  />
                  {/* Central core node */}
                  <circle
                    cx={r.x}
                    cy={r.y}
                    r={isSelected ? 12 : 8}
                    fill={isSelected ? '#ffa200' : '#141006'}
                    stroke={isSelected ? '#ffffff' : '#ffa200'}
                    strokeWidth={isSelected ? 4 : 3}
                    className="map-node-core"
                  />
                </g>
              );
            })}
          </svg>
          <div className="map-hint-text">
            <i className="fas fa-hand-pointer"></i> Click on the glowing coordinate nodes to inspect regional impact.
          </div>
        </div>

        {/* Right Column: Localized Dashboard Info Card */}
        <div className="map-info-card-container">
          <div className="glass-info-card">
            <div className="card-top-accent"></div>
            
            <div className="info-card-header">
              <h3>{regions[activeRegion].name}</h3>
            </div>

            <div className="info-card-description">
              <p>{regions[activeRegion].description}</p>
            </div>

            <div className="info-stats-grid">
              <div className="info-stat-block">
                <div className="info-stat-val font-poppins">{regions[activeRegion].keepers}</div>
                <div className="info-stat-lbl">Farmers Trained</div>
              </div>
              <div className="info-stat-block">
                <div className="info-stat-val font-poppins">{regions[activeRegion].hives}</div>
                <div className="info-stat-lbl">Active Hives</div>
              </div>
              <div className="info-stat-block">
                <div className="info-stat-val font-poppins">{regions[activeRegion].trees}</div>
                <div className="info-stat-lbl">Trees Planted</div>
              </div>
            </div>

            <div className="info-flowers-section">
              <h4>
                <i className="fas fa-seedling text-gold" style={{ marginRight: '8px' }}></i>
                Predominant Floral Nectars
              </h4>
              <p>{regions[activeRegion].flowers}</p>
            </div>

            <div className="info-card-footer">
              <span>Reforestation Model: One Hive, One Tree</span>
              <button 
                type="button"
                onClick={() => window.location.href = '/contact?subject=regional_hub'}
                className="info-btn-partner"
              >
                Support Hub <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Closing = () => {
  return (
    <section className="closing-section" style={{ maxWidth: 'none', width: '100%', margin: 0 }}>
      <style>{`
        .closing-section {
          background: linear-gradient(180deg, rgba(5, 5, 5, 0.88) 0%, rgba(15, 10, 2, 0.92) 100%), url('/assets/cloud/gold-honey-in-honeycomb-closeup-bee-products-with-2023-11-27-05-11-21-utc_iwfm8v.jpg');
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
          color: #ffffff;
          padding: 120px 0;
          position: relative;
          overflow: hidden;
          text-align: center;
          max-width: none !important;
          width: 100%;
        }
        .closing-glow {
          position: absolute;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(255, 162, 0, 0.15) 0%, rgba(255, 162, 0, 0) 70%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 1;
        }
        .closing-container {
          max-width: 900px;
          margin: 0 auto;
          padding: 0 24px;
          position: relative;
          z-index: 2;
        }
        .closing-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(36px, 5vw, 64px);
          font-weight: 700;
          line-height: 1.15;
          text-transform: uppercase;
          margin-bottom: 32px;
          color: #ffffff;
        }
        .closing-title span {
          color: #ffa200;
        }
        .closing-body {
          font-family: 'Poppins', sans-serif;
          font-size: clamp(16px, 2vw, 19px);
          line-height: 1.8;
          color: #ffffff;
          margin-bottom: 48px;
        }
        .closing-body p {
          margin-bottom: 24px;
        }
        .closing-body p:last-child {
          margin-bottom: 0;
          font-weight: 600;
          color: #ffffff;
        }
        .closing-buttons {
          display: flex;
          gap: 20px;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
        }
        .closing-btn {
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 14px;
          padding: 16px 36px;
          border-radius: 999px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .closing-btn-primary {
          background-color: #ffa200;
          color: #ffffff !important;
          border: none;
        }
        .closing-btn-primary:hover {
          background-color: #e59100;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(255, 162, 0, 0.2);
        }
        .closing-btn-secondary {
          background-color: transparent;
          color: #ffffff !important;
          border: 2px solid rgba(255, 255, 255, 0.4);
        }
        .closing-btn-secondary:hover {
          border-color: #ffa200;
          color: #ffa200 !important;
          transform: translateY(-2px);
        }
        .impact-cta-banner {
          background-color: #ffa200;
          border-radius: 20px;
          padding: 64px 80px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 80px;
          position: relative;
          overflow: hidden;
          text-align: left;
        }
        .impact-cta-content {
          max-width: 60%;
          position: relative;
          z-index: 2;
        }
        .impact-cta-content h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 2.8rem;
          font-weight: 900;
          color: #111111;
          margin-bottom: 16px;
          line-height: 1.1;
        }
        .impact-cta-content p {
          font-family: 'Poppins', sans-serif;
          font-size: 1.15rem;
          color: #333333;
          margin: 0;
          line-height: 1.6;
        }
        .impact-cta-action {
          position: relative;
          z-index: 2;
        }
        .impact-cta-btn {
          background-color: #ffffff;
          color: #ffa200;
          font-family: 'Poppins', sans-serif;
          font-weight: 700;
          font-size: 1.1rem;
          padding: 16px 40px;
          border-radius: 12px;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .impact-cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.1);
          color: #e69200;
        }
        .impact-cta-circle-1 {
          position: absolute;
          width: 400px;
          height: 400px;
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 50%;
          top: -150px;
          right: -100px;
        }
        .impact-cta-circle-2 {
          position: absolute;
          width: 250px;
          height: 250px;
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 50%;
          bottom: -120px;
          left: 45%;
        }
        @media (max-width: 768px) {
          .impact-cta-banner {
            flex-direction: column;
            text-align: center;
            padding: 40px 24px;
            gap: 32px;
          }
          .impact-cta-content {
            max-width: 100%;
          }
          .impact-cta-content h2 {
            font-size: 2.2rem;
          }
          .impact-cta-circle-1 {
            width: 200px;
            height: 200px;
            top: -50px;
            right: -50px;
          }
          .impact-cta-circle-2 {
            left: -50px;
            bottom: -50px;
          }
        }
      `}</style>
      <div className="closing-glow"></div>
      <div className="closing-container">
        <Reveal>
          <h2 className="closing-title" style={{ color: '#ffffff' }}>
            Every Hive Is a <span style={{ color: '#ffa200' }}>Statement.</span>
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <div className="closing-body" style={{ color: '#ffffff' }}>
            <p style={{ color: '#ffffff' }}>
              That the land can sustain people without being destroyed by them. That women in rural Ghana can earn independently. That youth can build careers where they were born. That conservation and commerce are not opposites.
            </p>
            <p style={{ color: '#ffffff', fontWeight: 600 }}>
              We are proving all of this. One hive at a time, across five regions, with over 5,000 farmers who chose to bet on something different.
            </p>
          </div>
        </Reveal>
        <Reveal delay={200}>
          <div className="closing-buttons">
            <button 
              type="button" 
              onClick={() => window.location.href = '/shop'} 
              className="closing-btn closing-btn-primary"
            >
              Explore Our Products &rarr;
            </button>
            <button 
              type="button" 
              onClick={() => window.location.href = '/contact?subject=general_partnership'} 
              className="closing-btn closing-btn-secondary"
            >
              Partner With Us &rarr;
            </button>
          </div>
        </Reveal>
        
        <Reveal delay={300}>
          <div className="impact-cta-banner">
            <div className="impact-cta-content">
              <h2>Let's try our honey now!</h2>
              <p>Experience the pure, organic sweetness of Northern Ghana's finest yields today.</p>
            </div>
            <div className="impact-cta-action">
              <button className="impact-cta-btn" onClick={() => window.location.href = '/shop'}>
                Get Started
              </button>
            </div>
            <div className="impact-cta-circle-1"></div>
            <div className="impact-cta-circle-2"></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default function ImpactPage() {
  return (
    <div className="impact-page-wrapper">
      <Hero />
      <Stats />
      <Problem />
      <Model />
      <Commitment />
      <Partnership />
      <Partners />
      <Closing />
    </div>
  );
}

