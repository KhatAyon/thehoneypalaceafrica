'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import './about_styles.css';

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

const ImageCarousel = ({ images }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <div className="experience-carousel-wrapper" style={{ position: 'relative', width: '100%', aspectRatio: '4/3', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
      {images.map((img, idx) => (
        <img
          key={idx}
          src={img}
          alt={`Experience ${idx + 1}`}
          className="experience-img"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: current === idx ? 1 : 0,
            transition: 'opacity 0.8s ease-in-out',
            boxShadow: 'none',
            borderRadius: '20px',
            zIndex: current === idx ? 1 : 0,
            margin: 0
          }}
        />
      ))}
      <div className="carousel-indicators" style={{ position: 'absolute', bottom: '15px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 2 }}>
        {images.map((_, idx) => (
          <div
            key={idx}
            onClick={() => setCurrent(idx)}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: current === idx ? 'var(--clr-gold)' : 'rgba(255,255,255,0.5)',
              cursor: 'pointer',
              transition: 'background-color 0.3s ease'
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default function AboutPage() {
  const [animate, setAnimate] = useState(false);
  const [revealMissionVision, setRevealMissionVision] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);

  // Core Values Cards (Quality, Innovation, Service, Honesty)
  const valuesCards = [
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="7"></circle>
          <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
        </svg>
      ),
      title: 'Quality',
      desc: 'Delivering premium-quality African honey is our top priority. From sustainable beekeeping to precise production, every jar of honey embodies purity.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18h6"></path>
          <path d="M10 22h4"></path>
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1.41.56 2.83 1.5 3.5.76.76 1.23 1.52 1.41 2.5"></path>
        </svg>
      ),
      title: 'Innovation',
      desc: 'As leaders in the African honey industry, we continuously refine our methods to create unique varieties and sustainable solutions that set us apart globally.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
        </svg>
      ),
      title: 'Service',
      desc: 'We are dedicated to exceptional experiences. From personalized customer care to empowering rural beekeepers, we strive to build lasting relationships.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          <path d="m9 12 2 2 4-4"></path>
        </svg>
      ),
      title: 'Honesty',
      desc: 'Integrity and transparency are at the core of everything we do. We ensure ethical sourcing and uphold trust at every step, from hive to table.',
    }
  ];

  useEffect(() => {
    // Trigger animations slightly after mount
    const timer = setTimeout(() => {
      setAnimate(true);
      setRevealMissionVision(true);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-play interval for Core Values
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const maxIndex = valuesCards.length - visibleCount;
        return prev >= maxIndex ? 0 : prev + 1;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [visibleCount, valuesCards.length]);

  const handlePrev = () => {
    const maxIndex = valuesCards.length - visibleCount;
    setCurrentIndex((prev) => (prev === 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    const maxIndex = valuesCards.length - visibleCount;
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  return (
    <div className="about-page-wrapper">
      {/* Premium Hero with No Breadcrumbs */}
      <PageHero title="Where Nature's Finest Meets Innovation" className="about-hero" />

      {/* Heritage & Founding Story Section (White Background) */}
      <section className="about-section about-heritage-section">
        {/* Full-bleed split: image fills left 40%, text fills right 60% */}
        <div className="about-heritage-fullbleed">

          {/* LEFT — full-height image, no container */}
          <div className="about-heritage-img-pane">
            <img
              src="/assets/cloud/WhatsApp_Image_2024-07-02_at_09.55.30_d976db36_tykthx.jpg"
              alt="The Honey Palace Africa — Beekeeping in Ghana"
              className="about-fullbleed-img"
            />
          </div>

          {/* RIGHT — text content with its own padding */}
          <div className="about-heritage-text-pane">
            <div className="about-heritage-text-inner">
              <span className="about-badge">Our Heritage</span>
              <h2 className="about-sub-heading" style={{ color: 'var(--clr-gold)' }}>Redefining African Honey</h2>

              <p>
                With over 60 years of combined executive management experience, <strong>The Honey Palace Africa Ltd</strong> has become a leader in the production, distribution, and export of premium African honey. Founded in Ghana, West Africa, our mission is to deliver the finest natural honey while empowering rural communities and promoting sustainable practices.
              </p>

              <p>
                Since our inception, we have trained more than 2,000 beekeepers, equipping them with expert knowledge and resources for success. Out of these, 800 have joined our innovative beekeeping outgrower system, creating a sustainable and ethical supply chain for producing high-quality honey.
              </p>

              <div className="about-highlight-box">
                <h4>Milestones That Define Us</h4>
                <p>
                  In August 2022, The Honey Palace made history by opening <strong>Ghana's first exclusive honey showroom</strong> in Accra. This was followed in 2023 by the establishment of a dedicated honey production house and the launch of operations in Nigeria — broadening our reach across the continent.
                </p>
              </div>

              <p>
                Today, The Honey Palace exports its premium honey varieties to major international markets, including the <strong>USA, Europe, Canada, UK, and the Middle East</strong>, showcasing the purity and richness of African honey to the world. Our brand is synonymous with excellence and innovation, offering seven distinct honey varieties that capture the diverse floral landscapes of Ghana.
              </p>

              <p>
                At The Honey Palace, we are driven by a vision to become the <strong>number one honey partner in Africa</strong>. Our commitment to sustainability is reflected in initiatives like the <em>One Hive, One Tree</em> program, which combines environmental restoration with community empowerment.
              </p>

              <div style={{ marginTop: '40px' }}>
                <Link href="/shop" className="about-btn-pill">
                  Explore Our Honey
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Purpose & Aspiration Section (Mission & Vision on Dark Background, Animated) */}
      <section className="about-section about-mission-vision-section" data-theme="dark">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 className="about-sub-heading" style={{ margin: 0 }}>Mission & Vision</h2>
          </div>

          <div className="mission-vision-split">
            {/* Mission Card */}
            <div className={`mission-vision-card ${revealMissionVision ? 'revealed' : ''}`} style={{ transitionDelay: '100ms' }}>
              <div className="carousel-icon-box">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <circle cx="12" cy="12" r="6"></circle>
                  <circle cx="12" cy="12" r="2"></circle>
                </svg>
              </div>
              <h3>Our Mission</h3>
              <p>
                To craft exceptional honey products that inspire indulgence, foster environmental stewardship, and empower communities. We strive to be the bridge that connects the pure essence of wild woodlands to discerning tables globally.
              </p>
            </div>

            {/* Vision Card */}
            <div className={`mission-vision-card ${revealMissionVision ? 'revealed' : ''}`} style={{ transitionDelay: '300ms' }}>
              <div className="carousel-icon-box">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </div>
              <h3>Our Vision</h3>
              <p>
                To redefine honey as a symbol of luxury, sustainability, and social impact, while becoming the most trusted and innovative honey brand in Africa and beyond. We envision a thriving landscape where honey bees and rural farmers flourish together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Honey Palace Experience Section */}
      <section className="about-section about-experience-section" style={{ backgroundColor: '#ffffff' }}>
        <div className="container">
          <div className="experience-header text-center" style={{ marginBottom: '70px' }}>
            <h2 style={{ color: 'var(--clr-gold)', fontSize: '2.8rem', fontWeight: 'bold' }}>The Honey Palace Experience!</h2>
          </div>

          <div className="experience-timeline">
            {/* Timeline Line */}
            <div className="experience-timeline-line"></div>

            {/* Item 1 */}
            <div className="experience-timeline-item">
              <div className="experience-content-left text-content">
                <h3 style={{ color: 'var(--clr-gold)', fontSize: '1.8rem', marginBottom: '15px' }}>Luxury in Every drop</h3>
                <p style={{ color: '#666', lineHeight: '1.8', fontSize: '0.95rem' }}>From the very first taste, our honey exudes sophistication. Carefully harvested from the lush landscapes of Ghana's medicinal forest, our honey is a testament to purity, flavor, and artistry. Each drop is a blend of nature's perfection and meticulous craftsmanship, ensuring a premium experience for every customer.</p>
              </div>
              <div className="experience-node"></div>
              <div className="experience-content-right image-content">
                <ImageCarousel images={[
                  '/assets/cloud/445793810_1790913704731859_8021975782237172503_n_yiqtkk.jpg',
                  '/assets/cloud/6_lrnzk2.jpg',
                  '/assets/cloud/honeycomb-2025-01-07-15-54-04-utc_zm9oyx.jpg'
                ]} />
              </div>
            </div>

            {/* Item 2 */}
            <div className="experience-timeline-item experience-inverted">
              <div className="experience-content-left image-content">
                <ImageCarousel images={[
                  '/assets/cloud/volunteers-filling-up-holes-after-planting-trees-a-2024-10-16-17-31-12-utc_50_2_85_ewz8wq.jpg',
                  '/assets/cloud/photo_5969647831981165391_y_s2h1hq.jpg',
                  '/assets/cloud/IMG_8616_kd2vki.jpg'
                ]} />
              </div>
              <div className="experience-node"></div>
              <div className="experience-content-right text-content">
                <h3 style={{ color: 'var(--clr-gold)', fontSize: '1.8rem', marginBottom: '15px' }}>Sustainability at the Core</h3>
                <p style={{ color: '#666', lineHeight: '1.8', fontSize: '0.95rem' }}>Luxury meets responsibility at The Honey Palace. Through our <strong>One Hive, One Tree</strong> initiative, we have planted and protected thousands of trees, creating a harmonious balance between honey production and environmental restoration.</p>
              </div>
            </div>

            {/* Item 3 */}
            <div className="experience-timeline-item">
              <div className="experience-content-left text-content">
                <h3 style={{ color: 'var(--clr-gold)', fontSize: '1.8rem', marginBottom: '15px' }}>Empowering Communities</h3>
                <p style={{ color: '#666', lineHeight: '1.8', fontSize: '0.95rem' }}>We believe in the power of people. By training and equipping rural farmers, particularly women and youth, we create opportunities that uplift lives and turn beekeeping into a sustainable source of income.</p>
              </div>
              <div className="experience-node"></div>
              <div className="experience-content-right image-content">
                <ImageCarousel images={[
                  '/assets/cloud/IMG_8513_ptn0eq.jpg',
                  '/assets/cloud/IMG_8526_koqbxw.jpg',
                  '/assets/cloud/IMG_7828_xjowgz.jpg'
                ]} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section — Gold Background, 4-card static grid */}
      <section className="about-section about-values-section">
        <div className="container">

          {/* Section heading */}
          <div className="about-values-header">
            <span className="about-badge about-badge--dark">Our Foundation</span>
            <h2 className="about-values-heading">Core Values</h2>
            <p className="about-values-subtext">
              The guiding principles behind every jar of honey we produce and every community we serve.
            </p>
          </div>

          {/* 4-card grid */}
          <div className="about-values-flat-grid">
            {valuesCards.map((card, idx) => (
              <div
                key={idx}
                className="about-value-flat-card"
              >
                <div className="flat-card-icon-wrap">
                  {card.icon}
                </div>
                <h3 className="flat-card-title">{card.title}</h3>
                <p className="flat-card-desc">{card.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Brand Values & Apicultural Strengths Section (Dark Background) */}
      <section className="about-section" style={{ backgroundColor: 'rgba(255, 255, 255, 0.01)', borderTop: '1px solid rgba(255, 162, 0, 0.08)', borderBottom: '1px solid rgba(255, 162, 0, 0.08)' }}>
        <div className="container">
          <div className="about-strengths-grid">
            {/* Left side progress bars */}
            <div className="about-skills-intro">
              <span className="about-badge">Our Strengths</span>
              <h2 className="about-sub-heading" style={{ color: '#ffffff' }}>Meticulous Apiculture Standards</h2>
              <p>
                Our processes are driven by strict ecological audits, biological lab-grading, and direct farmer welfare protocols. We don't just source honey; we perfect it.
              </p>

              <div className="skills-progress-list">
                {/* Strength 1 */}
                <div className="progress-item-wrapper">
                  <div className="progress-item-header">
                    <span className="progress-item-title">Purity & Organic Grading</span>
                    <span className="progress-item-value">{animate ? '100%' : '0%'}</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: animate ? '100%' : '0%' }}></div>
                  </div>
                </div>

                {/* Strength 2 */}
                <div className="progress-item-wrapper">
                  <div className="progress-item-header">
                    <span className="progress-item-title">Farmers Outgrower Care</span>
                    <span className="progress-item-value">{animate ? '95%' : '0%'}</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: animate ? '95%' : '0%' }}></div>
                  </div>
                </div>

                {/* Strength 3 */}
                <div className="progress-item-wrapper">
                  <div className="progress-item-header">
                    <span className="progress-item-title">Reforestation & Agroforestry</span>
                    <span className="progress-item-value">{animate ? '100%' : '0%'}</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: animate ? '100%' : '0%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side metric grid matching Impact Page */}
            <div className="about-counters-grid">
              <div className="stat-counter-item">
                <span className="stat-number">5,000+</span>
                <span className="stat-label">Farmers & Beekeepers Trained</span>
              </div>
              <div className="stat-counter-item">
                <span className="stat-number">7,500+</span>
                <span className="stat-label">Hives Deployed & Active</span>
              </div>
              <div className="stat-counter-item">
                <span className="stat-number">21,000+</span>
                <span className="stat-label">Trees Planted & Protected</span>
              </div>
              <div className="stat-counter-item">
                <span className="stat-number">7</span>
                <span className="stat-label">Regions of Active Operations</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Governing Board / Leadership Section (Light/White Background matching user design) */}
      <section className="about-section about-board-section">
        <div className="container">
          
          {/* Section Header Row */}
          <div className="board-header-row">
            <div className="board-header-left">
              <span className="board-header-badge">Governing Board</span>
              <h2 className="board-header-title">Meet our Board</h2>
              <p className="board-header-subtext">
                Meet the highly distinguished corporate icons, diplomats, and business strategists guiding the growth and global standards of The Honey Palace.
              </p>
            </div>
            <div className="board-header-nav">
              <button className="board-nav-btn" aria-label="Previous board members">
                <i className="fas fa-chevron-left"></i>
              </button>
              <button className="board-nav-btn" aria-label="Next board members">
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>

          {/* Grid Layout of Board Members */}
          <div className="board-grid-premium">
            
            {/* Member 1: Captain Prince Kofi Amoabeng */}
            <div className="board-member-card-premium">
              <img 
                src="/assets/cloud/2_cywbff.png" 
                alt="Captain Prince Kofi Amoabeng" 
                className="board-member-photo-premium"
              />
              <div className="board-member-hover-overlay">
                <p className="board-member-hover-desc">
                  Renowned businessman, retired military officer, and iconic co-founder of UT Bank. He brings immense corporate governance, financial wisdom, and scale strategy.
                </p>
              </div>
              <div className="board-member-pill">
                <div className="board-member-pill-left">
                  <h3 className="board-member-pill-name">Prince Kofi Amoabeng</h3>
                  <span className="board-member-pill-title">Captain (Rtd.) / Co-founder UT Bank</span>
                </div>
              </div>
            </div>

            {/* Member 2: Mrs. Charlotte Lilly Baidoo */}
            <div className="board-member-card-premium">
              <img 
                src="/assets/cloud/3_qa9n0i.png" 
                alt="Mrs. Charlotte Lilly Baidoo" 
                className="board-member-photo-premium"
              />
              <div className="board-member-hover-overlay">
                <p className="board-member-hover-desc">
                  Distinguished corporate executive, experienced retail banking professional, and champion of SME growth across West Africa.
                </p>
              </div>
              <div className="board-member-pill">
                <div className="board-member-pill-left">
                  <h3 className="board-member-pill-name">Charlotte Lilly Baidoo</h3>
                  <span className="board-member-pill-title">Corporate Executive & SME Expert</span>
                </div>
              </div>
            </div>

            {/* Member 3: Dr. Kwadwo Adjei-Barwuah */}
            <div className="board-member-card-premium">
              <img 
                src="/assets/cloud/1_nzparh.png" 
                alt="Dr. Kwadwo Adjei-Barwuah" 
                className="board-member-photo-premium"
              />
              <div className="board-member-hover-overlay">
                <p className="board-member-hover-desc">
                  Esteemed diplomat, academic, and former Ghana Ambassador to the USA. He secures high-level global trade paths and bilateral partnerships.
                </p>
              </div>
              <div className="board-member-pill">
                <div className="board-member-pill-left">
                  <h3 className="board-member-pill-name">Dr. Kwadwo Adjei-Barwuah</h3>
                  <span className="board-member-pill-title">Former Ambassador to the USA</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Our Valuable Partners Section (Replaces Collaborator 1 / Collaborator 2) */}
      <section className="about-partners-section" style={{ backgroundColor: '#ffffff', padding: '100px 0', borderTop: '1px solid rgba(0, 0, 0, 0.05)' }}>
        <style>{`
          .about-partners-grid {
            display: grid;
            grid-template-columns: 1.1fr 0.9fr;
            gap: 80px;
            align-items: center;
          }
          .about-partners-left {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
          }
          .about-partners-heading {
            font-family: 'Syne', 'Inter', sans-serif;
            font-size: clamp(32px, 4vw, 48px);
            font-weight: 800;
            color: #141006;
            line-height: 1.15;
            margin: 0 0 20px 0;
            text-transform: uppercase;
            letter-spacing: -0.01em;
          }
          .about-partners-body {
            font-family: 'Poppins', sans-serif;
            font-size: 15.5px;
            line-height: 1.75;
            color: #5d5a4f;
            margin: 0 0 32px 0;
          }
          .about-partners-btn {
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
            text-decoration: none;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .about-partners-btn:hover {
            background: #ffa200;
            color: #141006 !important;
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(255, 162, 0, 0.2);
          }
          .about-partners-logo-grid {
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
          }
          .partner-card img {
            max-width: 85%;
            max-height: 65%;
            object-fit: contain;
          }
          .partner-card:hover {
            background-color: #ffffff;
            border-color: #ffa200;
            transform: translateY(-4px);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.04);
          }
          @media (max-width: 991px) {
            .about-partners-grid {
              grid-template-columns: 1fr;
              gap: 48px;
            }
          }
          @media (max-width: 576px) {
            .partner-span-3,
            .partner-span-7 {
              grid-column: span 10 !important;
            }
          }
        `}</style>
        <div className="container">
          <div className="about-partners-grid">
            <div className="about-partners-left">
              <h2 className="about-partners-heading">Our Valuable Partners</h2>
              <p className="about-partners-body">
                We collaborate with international development agencies, standards bodies, and trade facilitators to validate our impact and maintain a world-class honey supply chain.
              </p>
              <Link href="/contact?subject=general_partnership" className="about-partners-btn">
                Partner With Us &rarr;
              </Link>
            </div>

            <div className="about-partners-right" style={{ width: '100%' }}>
              <div className="about-partners-logo-grid">
                {[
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
                ].map((logo, idx) => (
                  <div key={idx} className={logo.span === "span-3" ? "partner-span-3" : "partner-span-7"}>
                    <div className="partner-card" title={logo.name}>
                      <img src={logo.url} alt={`${logo.name} logo`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* One Hive, One Tree & Reforestation CTA Banner (White Background) */}
      <section className="about-cta-banner" data-theme="light">
        <div className="container">
          <div className="about-cta-card">
            <span className="about-cta-badge">One Hive, One Tree</span>
            <h2 className="about-cta-title">Sweetening Lives, Restoring Nature, Defining Luxury</h2>
            <p className="about-cta-desc">
              Every jar of honey you select helps fund our environmental stewardship and community restoration programs. For every managed hive, we plant and nurture a native agroforestry tree.
            </p>
            <div className="about-cta-buttons">
              <Link href="/shop" className="about-btn-pill">
                Shop Our Collection
              </Link>
              <Link href="/contact" className="about-btn-secondary">
                Partner With Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
