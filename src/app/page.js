'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import RuralImpactCards from '@/components/RuralImpactCards';
import VideoSlideshow from '@/components/VideoSlideshow';

const partners = [
  '/assets/cloud/1_v6o8nl.jpg',
  '/assets/cloud/2_sjzdko.jpg',
  '/assets/cloud/3_z8prvr.jpg',
  '/assets/cloud/4_ysznee.jpg',
  '/assets/cloud/5_tn01rw.jpg',
  '/assets/cloud/10_nc4jqg.jpg',
  '/assets/cloud/11_mrbpcu.jpg',
  '/assets/cloud/12_fq7jmd.jpg'
];


const TRANSITION_EASE = [0.16, 1, 0.3, 1];

const sectionHeaderVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: TRANSITION_EASE,
    },
  },
};

const staggerGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const itemCardVariants = {
  hidden: { opacity: 0, y: 55, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.75,
      ease: TRANSITION_EASE,
    },
  },
};

const sectionBlockVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.85,
      ease: TRANSITION_EASE,
    },
  },
};

export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });
  const { products } = useCart();

  // Standard retail product SKUs for homepage showcase
  const RETAIL_SKUS = ['bottle-250ml', 'bottle-500ml', 'bottle-1l', 'gallon-2.5l', 'gallon-4.5l', 'sachet'];

  // Featured products: active consumer retail items from live database
  const featuredProducts = Object.values(products || {}).filter(
    (p) => p && p.isActive !== false && !String(p.id || '').includes('test') && (RETAIL_SKUS.includes(String(p.id)) || p.isFeatured === true)
  );

  // 1. Headline Rotator State
  const rotatorWords = ['Number 1', 'Premier', 'Leading', 'Best'];
  const [activeWordIndex, setActiveWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveWordIndex((prev) => (prev + 1) % rotatorWords.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // 2. Carousel Scroll Ref
  const carouselTrackRef = useRef(null);

  const scrollCarousel = (direction) => {
    if (carouselTrackRef.current) {
      const scrollAmount = 340; // Card width + gap
      carouselTrackRef.current.scrollBy({
        left: direction === 'next' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // 3. Testimonial Video Tabs
  const [activeVideo, setActiveVideo] = useState('https://www.w3schools.com/html/mov_bbb.mp4');
  const videoPlayerRef = useRef(null);

  const handleTestimonialTabClick = (videoUrl) => {
    setActiveVideo(videoUrl);
    if (videoPlayerRef.current) {
      videoPlayerRef.current.load();
      videoPlayerRef.current.play().catch((err) => {
        console.log('Autoplay blocked: User interaction required.', err);
      });
    }
  };

  // 4. Hero Video Autoplay Ref
  const heroVideoRef = useRef(null);

  // 5. Live Google Reviews State
  const DEFAULT_REVIEWS = [
    {
      id: 1,
      name: 'Kofi Mensah',
      photo: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.55.30_d976db36_tykthx.jpg',
      rating: 5,
      text: 'The best organic honey in Ghana! Pure, rich flavor and fast delivery to Accra. Their Multifloral and Acacia varieties are unmatched!',
      relativeTime: '2 weeks ago'
    },
    {
      id: 2,
      name: 'Ama Serwaa',
      photo: '/assets/cloud/IMG_8513_ptn0eq.jpg',
      rating: 5,
      text: 'Outstanding customer service and high-quality raw honey. We order in bulk for our bakery, and their FDA certification gave us 100% peace of mind.',
      relativeTime: '1 month ago'
    },
    {
      id: 3,
      name: 'Dr. Emmanuel Osei',
      photo: '/assets/cloud/IMG_8616_kd2vki.jpg',
      rating: 5,
      text: 'Pure medicinal forest honey. You can immediately taste the difference compared to processed store honey. Highly recommended!',
      relativeTime: '1 month ago'
    }
  ];

  const [googleReviews, setGoogleReviews] = useState(DEFAULT_REVIEWS);
  const [googleRating, setGoogleRating] = useState(4.9);
  const [totalGoogleReviews, setTotalGoogleReviews] = useState(58);
  
  const reviewsTrackRef = useRef(null);
  const scrollReviews = (direction) => {
    if (reviewsTrackRef.current) {
      const scrollAmount = 360;
      reviewsTrackRef.current.scrollBy({
        left: direction === 'next' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    async function fetchReviews() {
      try {
        const res = await fetch('/api/google-reviews');
        const data = await res.json();
        if (data.success && data.reviews && data.reviews.length > 0) {
          setGoogleReviews(data.reviews);
          if (data.rating) setGoogleRating(data.rating);
          if (data.totalReviews) setTotalGoogleReviews(data.totalReviews);
        }
      } catch (err) {
        console.error('Error loading Google Reviews:', err);
      }
    }
    fetchReviews();
  }, []);

  useEffect(() => {
    if (heroVideoRef.current) {
      heroVideoRef.current.muted = true;
      heroVideoRef.current.play().catch((err) => {
        console.log('Hero video autoplay failed/blocked: ', err);
      });
    }
  }, []);



  return (
    <>
      {/* Top Gold Scroll Reading Progress Indicator */}
      {mounted && (
        <motion.div
          className="reading-progress-bar"
        style={{
          scaleX,
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          backgroundColor: '#ffa200',
          transformOrigin: '0%',
          zIndex: 99999,
          boxShadow: '0 0 12px rgba(255, 162, 0, 0.85)'
        }}
      />
      )}
      {/* ==========================================================================
           HERO SHOWCASE SECTION
           ========================================================================== */}
      <section className="hero">
        <div className="hero-video-container">
          <video 
            ref={heroVideoRef}
            autoPlay 
            muted 
            loop 
            playsInline 
            className="hero-video"
          >
            <source
              src="/assets/hero-bg.mp4"
              type="video/mp4"
            />
          </video>
        </div>
        <div className="hero-overlay"></div>
        <motion.div className="hero-content" initial={{ opacity: 0, y: 50, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.0, ease: TRANSITION_EASE }}>
          <h1 className="hero-title hero-font-syne text-center">

            <span className="hero-line">Africa's</span>{' '}
            <span className="hero-line headline-rotator">
              <span className="rotating-words">
                {rotatorWords.map((word, index) => (
                  <span
                    key={word}
                    className={`rotating-word ${index === activeWordIndex ? 'active' : ''}`}
                  >
                    {word}
                  </span>
                ))}
              </span>
            </span>{' '}
            <span className="hero-line">Honey</span>{' '}
            <span className="hero-line">Partner!</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--clr-text-muted)', margin: '0 auto 35px auto', maxWidth: '750px', lineHeight: '1.65', textAlign: 'center' }}>
            Your trusted source for premium, natural, and sustainable honey. At The Honey Palace, we blend tradition with
            innovation to deliver exceptional honey varieties sourced from Ghana's finest beekeepers.
          </p>
          <div className="hero-buttons-container" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
            <Link href="/shop" className="btn btn-primary" style={{ borderRadius: '50px', width: '240px', textAlign: 'center' }}>
              SHOP NOW!
            </Link>
            <Link href="/services" className="btn btn-outline" style={{ borderRadius: '50px', width: '240px', textAlign: 'center' }}>
              GET STARTED &gt;
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ==========================================================================
           CHRISTMAS DEALS SPOTLIGHT SECTION
           ========================================================================== */}
      <section 
        className="black-friday-spotlight-section" 
        style={{ 
          background: 'radial-gradient(ellipse at top, #281108 0%, #0a0a0a 70%)', 
          borderBottom: '1.5px solid rgba(255, 162, 0, 0.25)', 
          borderTop: '1.5px solid rgba(255, 162, 0, 0.25)', 
          padding: '70px 0', 
          position: 'relative', 
          overflow: 'hidden' 
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <motion.div 
            className="section-header text-center" 
            variants={sectionHeaderVariants} 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true, amount: 0.15, margin: "-40px" }}
            style={{ marginBottom: '40px' }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#dc2626', color: '#ffffff', padding: '6px 16px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '14px', boxShadow: '0 4px 15px rgba(220, 38, 38, 0.35)' }}>
              <i className="fas fa-gift"></i> Official Christmas Mega Sale • Sat 19th – 31st Dec
            </div>
            <h2 style={{ color: '#ffffff', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, letterSpacing: '-0.5px', margin: '0 0 12px' }}>
              Christmas Honey Gift Bundles <br />
              <span style={{ background: 'linear-gradient(90deg, #ffa200, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                10% Off All Bundles • 8% Off 25L
              </span>
            </h2>
            <p style={{ color: '#d4d4d8', maxWidth: '680px', margin: '0 auto 24px', fontSize: '1rem', lineHeight: '1.6' }}>
              Pure raw Ghanaian honey paired into festive gift duos, family gallons, and collector reserve packs — at our Black Friday rates from Saturday, 19th December through year-end.
            </p>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <Link 
                href="/christmas" 
                className="btn btn-primary" 
                style={{ borderRadius: '50px', padding: '14px 34px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: '10px', boxShadow: '0 4px 20px rgba(255, 162, 0, 0.3)' }}
              >
                <span>View Christmas Deals</span>
                <i className="fas fa-arrow-right"></i>
              </Link>
              <Link 
                href="/shop" 
                className="btn btn-outline" 
                style={{ borderRadius: '50px', padding: '14px 28px', color: '#ffffff', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                Browse All Honey
              </Link>
            </div>
          </motion.div>

          {/* 4 Feature Deal Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', maxWidth: '1140px', margin: '0 auto' }}>
            {/* Card 1 */}
            <div style={{ background: '#121214', border: '1.5px solid #ffa200', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '-11px', right: '16px', background: 'linear-gradient(90deg, #ef4444, #f59e0b)', color: '#000', fontSize: '0.68rem', fontWeight: 900, textTransform: 'uppercase', padding: '3px 10px', borderRadius: '999px', letterSpacing: '0.5px' }}>
                10% OFF • Save ₵13.50
              </span>
              <div>
                <span style={{ color: '#ffa200', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Artisan Duo</span>
                <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900, margin: '6px 0 8px' }}>The Artisanal Duo</h3>
                <p style={{ color: '#a1a1aa', fontSize: '0.82rem', lineHeight: '1.5', margin: '0 0 16px' }}>Premium 500ml Jar + 380ml Hexagonal Jar. Exquisite pure gourmet pairing.</p>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px' }}>
                  <span style={{ color: '#ffa200', fontSize: '1.5rem', fontWeight: 900 }}>₵121.50</span>
                  <span style={{ color: '#71717a', textDecoration: 'line-through', fontSize: '0.9rem' }}>₵135.00</span>
                </div>
                <Link href="/christmas" style={{ display: 'block', textAlign: 'center', background: '#ffa200', color: '#000', fontWeight: 800, padding: '10px 0', borderRadius: '12px', textDecoration: 'none', fontSize: '0.85rem' }}>
                  Read More &amp; Order &gt;
                </Link>
              </div>
            </div>

            {/* Card 2 */}
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '-11px', right: '16px', background: '#ffa200', color: '#000', fontSize: '0.68rem', fontWeight: 900, textTransform: 'uppercase', padding: '3px 10px', borderRadius: '999px', letterSpacing: '0.5px' }}>
                10% OFF • Save ₵29.50
              </span>
              <div>
                <span style={{ color: '#ffa200', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Household Value</span>
                <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900, margin: '6px 0 8px' }}>Family Value Pack</h3>
                <p style={{ color: '#a1a1aa', fontSize: '0.82rem', lineHeight: '1.5', margin: '0 0 16px' }}>2.5L Gallon + 1L Bottle + 500ml Bottle for everyday family wellness.</p>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px' }}>
                  <span style={{ color: '#ffa200', fontSize: '1.5rem', fontWeight: 900 }}>₵265.50</span>
                  <span style={{ color: '#71717a', textDecoration: 'line-through', fontSize: '0.9rem' }}>₵295.00</span>
                </div>
                <Link href="/christmas" style={{ display: 'block', textAlign: 'center', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 800, padding: '10px 0', borderRadius: '12px', textDecoration: 'none', fontSize: '0.85rem' }}>
                  Read More &amp; Order &gt;
                </Link>
              </div>
            </div>

            {/* Card 3 */}
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '-11px', right: '16px', background: '#ffa200', color: '#000', fontSize: '0.68rem', fontWeight: 900, textTransform: 'uppercase', padding: '3px 10px', borderRadius: '999px', letterSpacing: '0.5px' }}>
                10% OFF • Save ₵59.50
              </span>
              <div>
                <span style={{ color: '#ffa200', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Mega Reserve</span>
                <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900, margin: '6px 0 8px' }}>The Mega Family Bundle</h3>
                <p style={{ color: '#a1a1aa', fontSize: '0.82rem', lineHeight: '1.5', margin: '0 0 16px' }}>4.5L Gallon + 2.5L Gallon + 1L Bottle + 500ml Bottle. Unbeatable volume.</p>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px' }}>
                  <span style={{ color: '#ffa200', fontSize: '1.5rem', fontWeight: 900 }}>₵535.50</span>
                  <span style={{ color: '#71717a', textDecoration: 'line-through', fontSize: '0.9rem' }}>₵595.00</span>
                </div>
                <Link href="/christmas" style={{ display: 'block', textAlign: 'center', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 800, padding: '10px 0', borderRadius: '12px', textDecoration: 'none', fontSize: '0.85rem' }}>
                  Read More &amp; Order &gt;
                </Link>
              </div>
            </div>

            {/* Card 4 */}
            <div style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '-11px', right: '16px', background: '#ffa200', color: '#000', fontSize: '0.68rem', fontWeight: 900, textTransform: 'uppercase', padding: '3px 10px', borderRadius: '999px', letterSpacing: '0.5px' }}>
                10% OFF • Save ₵73
              </span>
              <div>
                <span style={{ color: '#ffa200', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Collector Suite</span>
                <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900, margin: '6px 0 8px' }}>Ultimate Honey Reserve</h3>
                <p style={{ color: '#a1a1aa', fontSize: '0.82rem', lineHeight: '1.5', margin: '0 0 16px' }}>Complete all-in-one suite with 6 iconic products from luxury jars to gallons.</p>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px' }}>
                  <span style={{ color: '#ffa200', fontSize: '1.5rem', fontWeight: 900 }}>₵657.00</span>
                  <span style={{ color: '#71717a', textDecoration: 'line-through', fontSize: '0.9rem' }}>₵730.00</span>
                </div>
                <Link href="/christmas" style={{ display: 'block', textAlign: 'center', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 800, padding: '10px 0', borderRadius: '12px', textDecoration: 'none', fontSize: '0.85rem' }}>
                  Read More &amp; Order &gt;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================================
           WHY CHOOSE US SECTION (WHITE BACKGROUND THEME)
           ========================================================================== */}
      <section id="why-choose-us" className="section-padding" data-theme="light">
        <div className="container">
          <motion.div className="section-header" variants={sectionHeaderVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15, margin: "-40px" }}>
            <h2>Why Choose Us?</h2>
            <p>Delivering premium pure apicultural varieties with complete transparency, traceability, and ethical standards.</p>
          </motion.div>
          <motion.div className="features-grid" variants={staggerGridVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12, margin: "-40px" }}>
            {/* Card 1 */}
            <motion.div className="feature-card" variants={itemCardVariants} whileHover={{ y: -10, scale: 1.025, transition: { duration: 0.25, ease: TRANSITION_EASE } }}>
              <div className="feature-icon-wrapper">
                <i className="fas fa-certificate"></i>
              </div>
              <h3>Pure &amp; Authentic</h3>
              <p>100% pure organic honey direct from local hives. Unpasteurized, unfiltered, and free from additives or artificial syrups.</p>
            </motion.div>
            {/* Card 2 */}
            <motion.div className="feature-card" variants={itemCardVariants} whileHover={{ y: -10, scale: 1.025, transition: { duration: 0.25, ease: TRANSITION_EASE } }}>
              <div className="feature-icon-wrapper">
                <i className="fas fa-tree"></i>
              </div>
              <h3>Sustainably Sourced</h3>
              <p>Supported by our "One Hive, One Tree" reforestation model, helping rebuild wild woodlands and promote biological diversity.</p>
            </motion.div>
            {/* Card 3 */}
            <motion.div className="feature-card" variants={itemCardVariants} whileHover={{ y: -10, scale: 1.025, transition: { duration: 0.25, ease: TRANSITION_EASE } }}>
              <div className="feature-icon-wrapper">
                <i className="fas fa-globe"></i>
              </div>
              <h3>Global Reach</h3>
              <p>Exporting high-quality organic honey from Ghana to clients in Nigeria, the United States, UK, Canada, and across Europe.</p>
            </motion.div>
            {/* Card 4 */}
            <motion.div className="feature-card" variants={itemCardVariants} whileHover={{ y: -10, scale: 1.025, transition: { duration: 0.25, ease: TRANSITION_EASE } }}>
              <div className="feature-icon-wrapper">
                <i className="fas fa-seedling"></i>
              </div>
              <h3>Diverse Varieties</h3>
              <p>Wide botanical range featuring natural Acacia, Neem blossom, Moringa flower, wild Mango, and robust Multifloral honey.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <RuralImpactCards />

      {/* ==========================================================================
           HOMEPAGE PRODUCTS CAROUSEL
           ========================================================================== */}
      <section
        id="shop"
        className="section-padding"
        data-theme="light"
        style={{
          borderBottom: '1px solid rgba(255, 162, 0, 0.15)'
        }}
      >
        <div className="container">
          <motion.div className="section-header" variants={sectionHeaderVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15, margin: "-40px" }}>
            <h2>Our Featured Products</h2>
            <p>Pure organic honey packaged for every need, from single sachets to industrial gallons.</p>
          </motion.div>

          <motion.div className="carousel-container" variants={sectionBlockVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12, margin: "-40px" }}>
            <button className="carousel-btn prev" id="carousel-prev" aria-label="Previous Products" onClick={() => scrollCarousel('prev')}>
              <i className="fas fa-chevron-left"></i>
            </button>

            <div className="carousel-track-wrapper">
              <div className="carousel-track" ref={carouselTrackRef} id="carousel-track">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

            <button className="carousel-btn next" id="carousel-next" aria-label="Next Products" onClick={() => scrollCarousel('next')}>
              <i className="fas fa-chevron-right"></i>
            </button>
          </motion.div>
        </div>
      </section>

      {/* ==========================================================================
           VIDEO SLIDESHOW / GALLERY SECTION
           ========================================================================== */}
      <VideoSlideshow />


      {/* ==========================================================================
           PARTNERS & COLLABORATORS LOGOS
           ========================================================================== */}
      <section className="partners-section" style={{ backgroundColor: '#ffffff', padding: '100px 0' }}>
        <div className="container text-center">
          <motion.div className="section-header" variants={sectionHeaderVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15, margin: "-40px" }}>
            <h2>Our Trusted Friends &amp; Collaborators</h2>
          </motion.div>
          
            <motion.div className="logo-marquee-container" data-theme="light" variants={sectionBlockVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12, margin: "-40px" }}>
              <div className="logo-marquee">
                {/* Original Set */}
                {partners.map((url, idx) => (
                  <div className="logo-item" key={`orig-${idx}`}>
                    <img src={url} alt={`Partner ${idx + 1}`} className="partner-marquee-img" />
                  </div>
                ))}
                
                {/* Duplicated Set for infinite loop */}
                {partners.map((url, idx) => (
                  <div className="logo-item" key={`dup-${idx}`}>
                    <img src={url} alt={`Partner Dup ${idx + 1}`} className="partner-marquee-img" />
                  </div>
                ))}
              </div>
            </motion.div>
        </div>
      </section>

      {/* ==========================================================================
           GOOGLE BUSINESS REVIEWS SECTION (EQUAL-HEIGHT CAROUSEL)
           ========================================================================== */}
      <section className="reviews-section section-padding" style={{ backgroundColor: 'var(--clr-gold)', position: 'relative' }} data-theme="gold">
        <div className="container">
          <motion.div className="section-header text-center" variants={sectionHeaderVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15, margin: "-40px" }} style={{ marginBottom: '32px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(0, 0, 0, 0.08)',
              padding: '8px 20px',
              borderRadius: '999px',
              marginBottom: '16px',
              fontSize: '13px',
              fontWeight: '700',
              color: '#000000'
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Verified Google Business Profile • {googleRating} ★ ({totalGoogleReviews}+ Reviews)</span>
            </div>
            <h2>Transformative Client Experiences</h2>
            <p>Hear directly from honey lovers, health enthusiasts, and commercial partners on Google.</p>
          </motion.div>

          {/* Carousel Track Container */}
          <motion.div variants={sectionBlockVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12, margin: "-40px" }} style={{ position: 'relative', padding: '0 24px' }}>
            
            {/* Left Nav Button */}
            <button 
              onClick={() => scrollReviews('prev')}
              aria-label="Previous reviews"
              style={{
                position: 'absolute',
                left: '0px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#141006',
                color: '#ffa200',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                transition: 'transform 0.2s ease'
              }}
            >
              <i className="fas fa-chevron-left"></i>
            </button>

            {/* Carousel Scroll Track */}
            <div 
              ref={reviewsTrackRef}
              style={{
                display: 'flex',
                gap: '24px',
                overflowX: 'auto',
                scrollBehavior: 'smooth',
                padding: '10px 4px 30px 4px',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              {googleReviews.map((rev) => {
                const isLongText = rev.text.length > 120;
                const displayText = isLongText ? rev.text.substring(0, 115) + '...' : rev.text;

                return (
                  <div key={rev.id} className="review-card" style={{
                    minWidth: '320px',
                    maxWidth: '360px',
                    height: '290px',
                    flex: '0 0 auto',
                    backgroundColor: '#ffffff',
                    borderRadius: '20px',
                    padding: '28px',
                    boxShadow: '0 12px 30px rgba(0, 0, 0, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    justify: 'space-between',
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                        <div style={{ color: '#ffb400', fontSize: '15px', display: 'flex', gap: '2px' }}>
                          {'★'.repeat(rev.rating || 5)}
                        </div>
                        <span style={{ fontSize: '12px', color: '#888', fontWeight: '600' }}>{rev.relativeTime}</span>
                      </div>
                      <p style={{ color: '#222222', fontSize: '0.92rem', lineHeight: '1.6', marginBottom: '12px', fontStyle: 'normal', fontWeight: '500' }}>
                        "{displayText}"
                      </p>
                      {isLongText && (
                        <a 
                          href="https://maps.google.com/?q=The+Honey+Palace+Africa+Accra+Ghana" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          style={{ color: '#d97706', fontWeight: '700', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          Read full review on Google ↗
                        </a>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
                      {/* Stylized User Icon Avatar */}
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor: '#141006',
                        color: '#ffa200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <i className="fas fa-user-circle" style={{ fontSize: '22px' }}></i>
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#111' }}>{rev.name}</h4>
                        <span style={{ fontSize: '12px', color: '#666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ color: '#34A853', fontWeight: 'bold' }}>✓</span> Google Review
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Nav Button */}
            <button 
              onClick={() => scrollReviews('next')}
              aria-label="Next reviews"
              style={{
                position: 'absolute',
                right: '0px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#141006',
                color: '#ffa200',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                transition: 'transform 0.2s ease'
              }}
            >
              <i className="fas fa-chevron-right"></i>
            </button>

          </motion.div>

          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <a 
              href="https://maps.google.com/?q=The+Honey+Palace+Africa+Accra+Ghana" 
              target="_blank" 
              rel="noopener noreferrer"
              className="about-btn-pill"
              style={{
                backgroundColor: '#141006',
                color: '#ffffff',
                padding: '14px 32px',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '700',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 8px 20px rgba(0,0,0,0.15)'
              }}
            >
              Write or Read Reviews on Google Maps ↗
            </a>
          </div>
        </div>
      </section>
      {/* ==========================================================================
           EXPANDING IMAGE ACCORDION (LEARN MORE)
           ========================================================================== */}
      <section className="expanding-accordion-section" data-theme="light" style={{ paddingBottom: '20px' }}>
        <div className="container">
          <motion.div className="section-header" variants={sectionHeaderVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15, margin: "-40px" }}>
            <h2>Learn More!</h2>
          </motion.div>
          <motion.div className="accordion-container" variants={staggerGridVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12, margin: "-40px" }}>
            {/* Panel 1 */}
            <motion.div variants={itemCardVariants} whileHover={{ scale: 1.015, transition: { duration: 0.3, ease: TRANSITION_EASE } }} className="accordion-panel" style={{ backgroundImage: "url('/assets/honey-bg-texture.jpg')" }}>
              <div className="accordion-content">
                <h3 style={{ color: '#ffffff' }}>Blogs on Honey</h3>
                <Link href="/blog" className="btn btn-outline" style={{ borderColor: 'var(--clr-gold)', color: '#ffffff', borderRadius: '50px' }}>
                  Discover More
                </Link>
              </div>
            </motion.div>
            {/* Panel 2 */}
            <motion.div variants={itemCardVariants} whileHover={{ scale: 1.015, transition: { duration: 0.3, ease: TRANSITION_EASE } }} className="accordion-panel" style={{ backgroundImage: "url('/assets/cloud/467579946_551796534271760_1162418033164378204_n_xzfnmy.jpg')" }}>
              <div className="accordion-content">
                <h3 style={{ color: '#ffffff' }}>Who We Are</h3>
                <Link href="/about" className="btn btn-outline" style={{ borderColor: 'var(--clr-gold)', color: '#ffffff', borderRadius: '50px' }}>
                  Read More
                </Link>
              </div>
            </motion.div>
            {/* Panel 3 */}
            <motion.div variants={itemCardVariants} whileHover={{ scale: 1.015, transition: { duration: 0.3, ease: TRANSITION_EASE } }} className="accordion-panel" style={{ backgroundImage: "url('/assets/cloud/photo_5969647831981165391_y_s2h1hq.jpg')" }}>
              <div className="accordion-content">
                <h3 style={{ color: '#ffffff' }}>Beekeeping Services</h3>
                <Link href="/services" className="btn btn-outline" style={{ borderColor: 'var(--clr-gold)', color: '#ffffff', borderRadius: '50px' }}>
                  Explore
                </Link>
              </div>
            </motion.div>
            {/* Panel 4 */}
            <motion.div variants={itemCardVariants} whileHover={{ scale: 1.015, transition: { duration: 0.3, ease: TRANSITION_EASE } }} className="accordion-panel" style={{ backgroundImage: "url('/assets/cloud/Gemini_Generated_Image_vdyzfzvdyzfzvdyz_qvgtew.png')", backgroundPosition: 'center' }}>
              <div className="accordion-content">
                <h3 style={{ color: '#ffffff' }}>Our Products</h3>
                <Link href="/shop" className="btn btn-outline" style={{ borderColor: 'var(--clr-gold)', color: '#ffffff', borderRadius: '50px' }}>
                  Shop Now
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
