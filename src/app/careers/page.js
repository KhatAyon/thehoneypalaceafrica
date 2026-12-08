'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const carouselData = [
  {
    subtitle: "NSS Opportunity",
    title: "Social Media\nManager",
    desc: "The Social Media Manager will be responsible for managing and growing The Honey Palace Africa Ltd's presence across social media platforms.\n\nKey Requirement: Must be able to create engaging and creative content.",
    image: "/assets/cloud/THPNSS_rufmje.jpg",
    modalTitle: "Social Media Manager (NSS)",
    modalSubtitle: "The Social Media Manager will be responsible for managing and growing The Honey Palace Africa Ltd's presence across social media platforms. The successful candidate will develop creative content, engage with our audience, maintain consistent brand communication, and track the performance of our social media activities.",
    requirements: [
      "Must have good knowledge of social media platforms and how they work.",
      "Must be able to create engaging and creative content.",
      "Must have good communication and writing skills.",
      "Must be able to manage social media accounts and analyze their performance.",
      "Must have a good understanding of current social media trends.",
      "Must be creative, organized, and able to work independently.",
      "Must have good attention to detail.",
      "Basic knowledge of Canva or other content creation tools is an advantage.",
      "Must be willing to learn and adapt to new digital tools and platforms.",
      "Must be available for National Service."
    ],
    rolesHeading: "Preferred Skills:",
    roles: [
      "Social media management",
      "Content creation",
      "Copywriting",
      "Community management",
      "Digital marketing",
      "Basic analytics and reporting",
      "Creativity and storytelling"
    ],
    emailSubject: "NSS Application – Social Media Manager"
  },
  {
    subtitle: "NSS Opportunity",
    title: "Video\nEditor",
    desc: "The Video Editor will be responsible for producing engaging visual content that communicates The Honey Palace Africa Ltd's brand, products, activities, and stories.\n\nKey Requirement: Must be able to edit videos according to the company's brand and content needs.",
    image: "/assets/cloud/WhatsApp_Image_2026-08-22_at_20.42.56_gubozy.jpg",
    modalTitle: "Video Editor (NSS)",
    modalSubtitle: "The Video Editor will be responsible for producing engaging visual content that communicates The Honey Palace Africa Ltd's brand, products, activities, and stories. The successful candidate should have a strong creative eye and be comfortable producing content for social media and other digital platforms.",
    requirements: [
      "Must have good knowledge of video editing software and how they work.",
      "Must be able to create engaging, creative, and high-quality videos.",
      "Must have a good understanding of storytelling, visuals, music, and sound.",
      "Must be able to edit videos according to the company's brand and content needs.",
      "Must have good attention to detail and a strong sense of creativity.",
      "Must be able to work within deadlines and manage multiple projects.",
      "Must be willing to learn new editing techniques and tools.",
      "Experience with CapCut, Adobe Premiere Pro, DaVinci Resolve, Final Cut Pro, or similar software is an advantage.",
      "Basic knowledge of graphic design and motion graphics is an advantage.",
      "Must be available for National Service."
    ],
    rolesHeading: "Preferred Skills:",
    roles: [
      "Video editing",
      "Visual storytelling",
      "Cinematography",
      "Motion graphics",
      "Sound and music editing",
      "Social media content production",
      "Creativity and attention to detail"
    ],
    emailSubject: "NSS Application – Video Editor"
  },
  {
    subtitle: "NSS Opportunity",
    title: "Marketing\nExecutive",
    desc: "The Marketing Executive will support the planning and execution of marketing activities designed to increase brand awareness, promote products, attract customers, and support the growth of The Honey Palace Africa Ltd.\n\nKey Requirement: Must have good communication, presentation, and interpersonal skills.",
    image: "/assets/cloud/WhatsApp_Image_2026-08-22_at_20.42.57_1_n2owxc.jpg",
    modalTitle: "Marketing Executive (NSS)",
    modalSubtitle: "The Marketing Executive will support the planning and execution of marketing activities designed to increase brand awareness, promote products, attract customers, and support the growth of The Honey Palace Africa Ltd.",
    requirements: [
      "Must have good knowledge of marketing strategies and how they work.",
      "Must be able to develop creative ideas to promote the company's products and services.",
      "Must have good communication, presentation, and interpersonal skills.",
      "Must be able to conduct basic market research and analyze information.",
      "Must have an understanding of digital marketing and social media.",
      "Must be creative, proactive, and willing to take initiative.",
      "Must have good organizational and time-management skills.",
      "Must be able to work effectively as part of a team.",
      "Basic knowledge of marketing tools and analytics is an advantage.",
      "Must be willing to learn and adapt to new marketing approaches.",
      "Must be available for National Service."
    ],
    rolesHeading: "Preferred Skills:",
    roles: [
      "Marketing",
      "Digital marketing",
      "Market research",
      "Communication",
      "Customer engagement",
      "Campaign planning",
      "Brand promotion",
      "Presentation and negotiation"
    ],
    emailSubject: "NSS Application – Marketing Executive"
  },
  {
    subtitle: "NSS Opportunity",
    title: "Human Resource\nManager",
    desc: "The Human Resource Manager will support the company's people and administrative functions by assisting with recruitment, employee engagement, records management, workplace communication, and staff development.\n\nKey Requirement: Must be able to handle employee information with confidentiality and professionalism.",
    image: "/assets/cloud/WhatsApp_Image_2026-08-22_at_20.42.57_jjzwcr.jpg",
    modalTitle: "Human Resource Manager (NSS)",
    modalSubtitle: "The Human Resource Manager will support the company's people and administrative functions by assisting with recruitment, employee engagement, records management, workplace communication, and staff development.",
    requirements: [
      "Must have good knowledge of human resource practices and workplace policies.",
      "Must have good communication, leadership, and interpersonal skills.",
      "Must be able to handle employee information with confidentiality and professionalism.",
      "Must have good organizational and administrative skills.",
      "Must be able to communicate effectively with employees at different levels.",
      "Must be approachable, responsible, and able to handle sensitive situations professionally.",
      "Must have good attention to detail and record-keeping skills.",
      "Must be able to work independently and as part of a team.",
      "Basic knowledge of HR software and Microsoft Office or Google Workspace is an advantage.",
      "Must be willing to learn and develop practical HR skills.",
      "Must be available for National Service."
    ],
    rolesHeading: "Preferred Skills:",
    roles: [
      "Human resource management",
      "Recruitment and onboarding",
      "Employee relations",
      "Communication",
      "Administration",
      "Record keeping",
      "Conflict resolution",
      "Confidentiality and professionalism"
    ],
    emailSubject: "NSS Application – Human Resource Manager"
  },
  {
    subtitle: "NSS Opportunity",
    title: "Project\nManager",
    desc: "The Project Manager will support the planning, coordination, implementation, monitoring, and reporting of projects and activities undertaken by The Honey Palace Africa Ltd.\n\nKey Requirement: Must be able to manage multiple tasks and meet deadlines.",
    image: "/assets/cloud/WhatsApp_Image_2026-08-22_at_20.42.57_2_e0r1vj.jpg",
    modalTitle: "Project Manager (NSS)",
    modalSubtitle: "The Project Manager will support the planning, coordination, implementation, monitoring, and reporting of projects and activities undertaken by The Honey Palace Africa Ltd. The successful candidate should be organized, proactive, and able to coordinate people and tasks effectively.",
    requirements: [
      "Must have good knowledge of project management principles and processes.",
      "Must be able to plan, coordinate, and manage projects effectively.",
      "Must have good communication, leadership, and organizational skills.",
      "Must be able to manage multiple tasks and meet deadlines.",
      "Must have strong problem-solving and decision-making abilities.",
      "Must be proactive and able to follow up on assigned tasks.",
      "Must have good attention to detail and documentation skills.",
      "Must be comfortable working with teams and coordinating different stakeholders.",
      "Knowledge of project management tools such as Trello, ClickUp, Asana, Microsoft Project, or similar tools is an advantage.",
      "Must be willing to learn and take responsibility for assigned projects.",
      "Must be available for National Service."
    ],
    rolesHeading: "Preferred Skills:",
    roles: [
      "Project planning",
      "Team coordination",
      "Leadership",
      "Communication",
      "Reporting and documentation",
      "Time management",
      "Problem-solving",
      "Task and deadline management"
    ],
    emailSubject: "NSS Application – Project Manager"
  }
];

export default function CareersPage() {
  const [isNssModalOpen, setIsNssModalOpen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex((prevIndex) => (prevIndex + 1) % carouselData.length);
    }, 7000); // 7-second wait time per slide
    return () => clearInterval(timer);
  }, [currentSlideIndex]);

  const nextSlide = () => {
    setCurrentSlideIndex((prevIndex) => (prevIndex + 1) % carouselData.length);
  };
  
  const prevSlide = () => {
    setCurrentSlideIndex((prevIndex) => (prevIndex - 1 + carouselData.length) % carouselData.length);
  };

  const currentSlide = carouselData[currentSlideIndex];

  return (
    <div className="pixel-careers-page">
      
      {/* ==========================================================================
           HERO SECTION
           ========================================================================== */}
      <section className="pixel-hero">
        <div className="container text-center">
          <h1>Join Our Hive of Innovators<br />and <span>Changemakers!</span></h1>
          <p className="pixel-hero-sub">
            At The Honey Palace Africa, we believe in the power of people to transform communities and protect the environment. 
            Our work goes beyond producing premium honey; we are building a sustainable future by empowering farmers, 
            restoring nature, and fostering innovation in the honey industry.
          </p>
        </div>
      </section>

      {/* ==========================================================================
           NSS PERSONNEL RECRUITMENT SECTION
           ========================================================================== */}
      <section className="nss-recruitment-section">
        <style>{`
          .nss-recruitment-section {
            position: relative;
            background-color: #111;
            padding: 100px 0;
            color: #fff;
            overflow: hidden;
            z-index: 1;
          }
          .nss-recruitment-section::before {
            content: '';
            position: absolute;
            top: 50%;
            right: 10%;
            width: 800px;
            height: 800px;
            background: radial-gradient(circle, rgba(255, 162, 0, 0.15) 0%, rgba(17, 17, 17, 0) 60%);
            transform: translateY(-50%);
            z-index: -1;
            border-radius: 50%;
          }
          .nss-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 24px;
            display: grid;
            grid-template-columns: 1fr;
            gap: 40px;
            align-items: center;
          }
          @media (min-width: 992px) {
            .nss-container {
              grid-template-columns: 1fr 1fr;
              gap: 60px;
            }
          }
          .nss-content-left {
            background: rgba(255, 255, 255, 0.08);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            border-radius: 24px;
            padding: 40px;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            border: 1px solid rgba(255, 255, 255, 0.15);
            box-shadow: 0 16px 40px 0 rgba(0, 0, 0, 0.4), inset 0 0 0 1px rgba(255, 255, 255, 0.1);
          }
          .nss-subtitle {
            color: #ffa200;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            font-weight: 700;
            margin-bottom: 16px;
            font-family: 'Poppins', sans-serif;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .nss-title {
            font-family: 'Tango Sans', sans-serif;
            font-size: clamp(32px, 4vw, 48px);
            font-weight: 700;
            text-transform: uppercase;
            color: #ffa200;
            margin-bottom: 24px;
            line-height: 1.1;
          }
          .nss-desc {
            font-family: 'Poppins', sans-serif;
            font-size: 18px;
            color: #ffffff !important;
            white-space: pre-line;
            line-height: 1.6;
            margin-bottom: 32px;
          }
          .nss-buttons {
            display: flex;
            gap: 16px;
            flex-wrap: wrap;
          }
          .nss-btn-primary {
            background-color: #ffa200;
            color: #000;
            font-family: 'Poppins', sans-serif;
            font-size: 14px;
            font-weight: 600;
            padding: 12px 24px;
            border-radius: 999px;
            border: none;
            cursor: pointer;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
          }
          .nss-btn-primary:hover {
            background-color: #e59100;
            transform: translateY(-2px);
          }
          .nss-image-right {
            border-radius: 24px;
            overflow: hidden;
            height: 100%;
            aspect-ratio: 4 / 5;
            position: relative;
          }
          .nss-image-right img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            position: absolute;
            top: 0;
            left: 0;
          }
          @keyframes slide-in-right {
            from { opacity: 0; transform: translateX(30px); }
            to { opacity: 1; transform: translateX(0); }
          }
          .animate-slide {
            animation: slide-in-right 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards;
          }
          .nss-nav-arrow {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            width: 50px;
            height: 50px;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(8px);
            color: #ffa200;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            cursor: pointer;
            transition: all 0.3s ease;
            z-index: 10;
          }
          .nss-nav-arrow:hover {
            background-color: rgba(255, 162, 0, 0.2);
            color: #fff;
            border-color: #ffa200;
          }
          .nss-arrow-left {
            left: 10px;
          }
          .nss-arrow-right {
            right: 10px;
          }
          @media (min-width: 1300px) {
            .nss-arrow-left { left: -60px; }
            .nss-arrow-right { right: -60px; }
          }
          .nss-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.8);
            z-index: 9999;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
            backdrop-filter: blur(5px);
          }
          .nss-modal-content::-webkit-scrollbar {
            display: none;
          }
          .nss-modal-content {
            background-color: #ffffff;
            border: none;
            border-radius: 24px;
            width: 100%;
            max-width: 600px;
            max-height: 90vh;
            overflow-y: scroll;
            -ms-overflow-style: none;
            scrollbar-width: none;
            padding: 40px;
            position: relative;
            color: #111111;
          }
          .nss-modal-close {
            position: absolute;
            top: 20px;
            right: 20px;
            background: none;
            border: none;
            color: #666666;
            font-size: 24px;
            cursor: pointer;
            transition: color 0.3s ease;
          }
          .nss-modal-close:hover {
            color: #111111;
          }
          .nss-modal-title {
            font-family: 'Tango Sans', sans-serif;
            font-size: 28px;
            margin-bottom: 24px;
            color: #111111;
          }
          .nss-modal-body h4 {
            font-family: 'Poppins', sans-serif;
            font-size: 18px;
            margin-top: 24px;
            margin-bottom: 12px;
            color: #111111;
          }
          .nss-modal-body ul {
            font-family: 'Poppins', sans-serif;
            color: #555555;
            line-height: 1.6;
            padding-left: 20px;
          }
          .nss-modal-body ul li {
            margin-bottom: 8px;
          }
          .nss-modal-actions {
            margin-top: 32px;
            display: flex;
            gap: 16px;
          }
        `}</style>
        <div className="nss-container" style={{ position: 'relative' }}>
          <button className="nss-nav-arrow nss-arrow-left" onClick={prevSlide} aria-label="Previous Slide">
            <i className="fas fa-chevron-left"></i>
          </button>
          
          <div className="nss-image-right">
            <img key={`img-${currentSlideIndex}`} className="animate-slide" src={currentSlide.image} alt={currentSlide.title.replace('\n', ' ')} />
          </div>
          <div key={`text-${currentSlideIndex}`} className="nss-content-left animate-slide">
            <div className="nss-subtitle">
              <i className="fas fa-bullhorn"></i> {currentSlide.subtitle}
            </div>
            <div className="nss-title" style={{ whiteSpace: 'pre-line', color: '#ffa200' }}>{currentSlide.title}</div>
            <div className="nss-desc" style={{ color: '#ffffff', whiteSpace: 'pre-line' }}>
              {currentSlide.desc}
            </div>
            <div className="nss-buttons">
              <button onClick={() => setIsNssModalOpen(true)} className="nss-btn-primary">
                Read Requirements <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
          
          <button className="nss-nav-arrow nss-arrow-right" onClick={nextSlide} aria-label="Next Slide">
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      </section>

      {/* ==========================================================================
           WHY CHOOSE US & VALUES SECTION
           ========================================================================== */}
      <section className="pixel-section" style={{ backgroundColor: '#fff' }}>
        <div className="container">
          
          <div className="careers-two-column">
            
            {/* Why Choose Us */}
            <div className="careers-why-choose">
              <div className="pixel-featured-header" style={{ textAlign: 'left', marginBottom: '30px' }}>
                <h2>Why Choose Us</h2>
                <p>If you are passionate about making an impact, solving real-world challenges, and growing in a purpose-driven organization, we would love to have you on our team!</p>
              </div>

              <div className="careers-reasons-grid">
                <div className="reason-item">
                  <div className="reason-icon"><i className="fas fa-globe-africa"></i></div>
                  <div>
                    <h4>Purpose-Driven Impact</h4>
                    <p>Contribute to life-changing initiatives that empower rural communities and protect the planet.</p>
                  </div>
                </div>
                <div className="reason-item">
                  <div className="reason-icon"><i className="fas fa-lightbulb"></i></div>
                  <div>
                    <h4>Innovative Culture</h4>
                    <p>Be part of a dynamic team that values creativity, innovation, and collaboration.</p>
                  </div>
                </div>
                <div className="reason-item">
                  <div className="reason-icon"><i className="fas fa-chart-line"></i></div>
                  <div>
                    <h4>Personal Growth</h4>
                    <p>Gain hands-on experience, mentorship, and opportunities for professional development.</p>
                  </div>
                </div>
                <div className="reason-item">
                  <div className="reason-icon"><i className="fas fa-leaf"></i></div>
                  <div>
                    <h4>Sustainability at Heart</h4>
                    <p>Work with a company committed to environmental stewardship and sustainable practices.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Values */}
            <div className="careers-values">
              <div className="pixel-featured-header" style={{ textAlign: 'left', marginBottom: '30px' }}>
                <h2>Our Values</h2>
              </div>
              
              <div className="values-cards">
                <div className="value-card">
                  <div className="value-header">
                    <i className="fas fa-star" style={{ color: '#ffa200' }}></i>
                    <h4>Excellence</h4>
                  </div>
                  <p>We strive to exceed expectations in everything we do.</p>
                </div>
                <div className="value-card">
                  <div className="value-header">
                    <i className="fas fa-seedling" style={{ color: '#22c55e' }}></i>
                    <h4>Sustainability</h4>
                  </div>
                  <p>We prioritize practices that protect the environment and nurture our communities.</p>
                </div>
                <div className="value-card">
                  <div className="value-header">
                    <i className="fas fa-users" style={{ color: '#3b82f6' }}></i>
                    <h4>Empowerment</h4>
                  </div>
                  <p>We believe in unlocking the potential of individuals to create lasting change.</p>
                </div>
                <div className="value-card">
                  <div className="value-header">
                    <i className="fas fa-rocket" style={{ color: '#ec4899' }}></i>
                    <h4>Innovation</h4>
                  </div>
                  <p>We embrace forward-thinking ideas to revolutionize the honey industry.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==========================================================================
           EXPLORE OPPORTUNITIES
           ========================================================================== */}
      <section className="explore-opportunities-section">
        <style>{`
          .explore-opportunities-section {
            padding: 100px 0;
            background-color: #ffffff;
            position: relative;
            overflow: hidden;
            border-top: 1px solid #f3f4f6;
            border-bottom: 1px solid #f3f4f6;
          }
          .explore-header {
            margin-bottom: 60px;
            max-width: 800px;
            text-align: left;
          }
          .explore-title {
            font-size: clamp(2rem, 4vw, 3rem);
            font-weight: 850;
            color: #111111;
            margin-bottom: 16px;
            font-family: 'Tango Sans', 'Poppins', sans-serif;
          }
          .explore-subtitle {
            font-size: 1.25rem;
            color: #ffa200;
            margin-bottom: 24px;
            font-weight: 700;
            font-family: 'Poppins', sans-serif;
          }
          .explore-desc {
            color: #555555;
            font-size: 1.1rem;
            line-height: 1.8;
            font-family: 'Poppins', sans-serif;
          }
          .explore-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 24px;
          }
          @media (min-width: 992px) {
            .explore-grid {
              grid-template-columns: repeat(4, 1fr);
            }
          }
          .opp-card {
            padding: 36px;
            border-radius: 24px;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            transition: transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.4s ease, border-color 0.4s ease;
          }
          @media (min-width: 992px) {
            .opp-card {
              min-height: 280px;
              height: auto;
            }
            .opp-card.highlight {
              grid-column: span 2;
            }
            .opp-card.image-card {
              grid-column: span 2;
            }
          }
          .opp-card.highlight {
            background-color: #ffa200;
            color: #000;
          }
          .opp-card.standard {
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            position: relative;
            overflow: hidden;
          }
          .opp-card.standard::before {
            content: '';
            position: absolute;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 70%;
            background: linear-gradient(to top, rgba(255, 162, 0, 0.25) 0%, rgba(255, 162, 0, 0) 100%);
            opacity: 0;
            transition: opacity 0.4s ease;
            z-index: 0;
            pointer-events: none;
          }
          .opp-card.standard:hover {
            border-color: #ffa200;
            box-shadow: 0 15px 35px rgba(255, 162, 0, 0.25);
            transform: translateY(-5px);
          }
          .opp-card.standard:hover::before {
            opacity: 1;
          }
          .opp-icon-wrapper {
            margin-bottom: 20px;
            color: #ffa200;
            font-size: 1.7rem;
            display: flex;
            align-items: center;
            position: relative;
            z-index: 1;
          }
          .opp-card.highlight .opp-icon-wrapper {
            color: #000;
          }
          .opp-card-title {
            font-size: 1.3rem;
            font-weight: 700;
            margin-bottom: 12px;
            color: #111111;
            font-family: 'Poppins', sans-serif;
            position: relative;
            z-index: 1;
          }
          .opp-card.highlight .opp-card-title {
            color: #000;
          }
          .opp-card-desc {
            font-size: 0.95rem;
            line-height: 1.6;
            color: #555555;
            font-family: 'Poppins', sans-serif;
            position: relative;
            z-index: 1;
          }
          .opp-card.highlight .opp-card-desc {
            color: rgba(0, 0, 0, 0.8);
          }
          .opp-card.image-card {
            padding: 0;
            border: none;
            background: none;
            overflow: hidden;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.02);
          }
        `}</style>
        <div className="container">
          <div className="explore-header">
            <h2 className="explore-title">Explore Opportunities</h2>
            <h3 className="explore-subtitle">Build a Purpose-Driven Career</h3>
            <p className="explore-desc">
              We are always looking for passionate individuals to join us in transforming commercial beekeeping and community livelihoods in Ghana. Find your fit below:
            </p>
          </div>

          <div className="explore-grid">
            {/* Card 1: Double-Width Image Card */}
            <div className="opp-card image-card">
              <img 
                src="/assets/cloud/445793810_1790913704731859_8021975782237172503_n_yiqtkk.jpg" 
                alt="Beekeeping Training and Farmer Empowerment" 
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '24px', display: 'block' }}
              />
            </div>

            {/* Card 2: Standard Single-Width */}
            <div className="opp-card standard">
              <div className="opp-icon-wrapper">
                <i className="fas fa-graduation-cap"></i>
              </div>
              <h4 className="opp-card-title">Beekeeping Training & Development</h4>
              <p className="opp-card-desc">Employing modern beekeeping techniques to empower rural farmers, manage hives, and monitor honey production across remote apiaries.</p>
            </div>

            {/* Card 3: Standard Single-Width */}
            <div className="opp-card standard">
              <div className="opp-icon-wrapper">
                <i className="fas fa-bullhorn"></i>
              </div>
              <h4 className="opp-card-title">Sales & Marketing</h4>
              <p className="opp-card-desc">Expanding our brand presence, managing retail chains, and sharing our organic story with global markets.</p>
            </div>

            {/* Card 4: Standard Single-Width */}
            <div className="opp-card standard">
              <div className="opp-icon-wrapper">
                <i className="fas fa-microscope"></i>
              </div>
              <h4 className="opp-card-title">Environmental Sustainability</h4>
              <p className="opp-card-desc">Designing forest regeneration projects, carbon offset measures, and research to support local biodiversity.</p>
            </div>

            {/* Card 5: Standard Single-Width */}
            <div className="opp-card standard">
              <div className="opp-icon-wrapper">
                <i className="fas fa-flask"></i>
              </div>
              <h4 className="opp-card-title">Quality Control</h4>
              <p className="opp-card-desc">Ensuring premium product standards are met, managing food safety compliance, and testing raw batches.</p>
            </div>

            {/* Card 6: Standard Single-Width */}
            <div className="opp-card standard">
              <div className="opp-icon-wrapper">
                <i className="fas fa-truck-fast"></i>
              </div>
              <h4 className="opp-card-title">Supply Chain & Operations</h4>
              <p className="opp-card-desc">Coordinating logistics, managing distribution, and optimizing apiary-to-bottle operations.</p>
            </div>

            {/* Card 7: Standard Single-Width */}
            <div className="opp-card standard">
              <div className="opp-icon-wrapper">
                <i className="fas fa-headset"></i>
              </div>
              <h4 className="opp-card-title">Customer Support</h4>
              <p className="opp-card-desc">Managing relationships with clients, retail distributors, and offering exceptional corporate support.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================================
           CURRENT OPENINGS
           ========================================================================== */}
      <section id="openings" className="pixel-section" style={{ backgroundColor: '#fff', paddingBottom: '120px' }}>
        <style>{`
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
          box-shadow: none;
          border: 1px solid rgba(20, 16, 6, 0.08);
          border-radius: 24px;
          overflow: hidden;
          display: block;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .visual-card-wrapper:hover {
          transform: translateY(-8px);
        }
        .visual-card-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 24px;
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
          text-decoration: none;
        }
        .problem-btn:hover {
          background-color: #e59100;
          transform: translateY(-2px);
          color: #fff;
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
        }
        `}</style>
        <div className="container">
          <div className="pixel-featured-header text-center" style={{ marginBottom: '80px' }}>
            <h2>Current Openings</h2>
            <p>Looking for your next adventure? Check out our current openings and find a role that’s perfect for you.</p>
          </div>

          <div className="openings-list-redesigned">
            
            {/* Opening 1 */}
            <div className="problem-row">
              <div className="problem-visual-col">
                <div className="visual-card-wrapper">
                  <img src="/assets/cloud/volunteers-filling-up-holes-after-planting-trees-a-2024-10-16-17-31-12-utc_50_2_85_ewz8wq_rknk5i.jpg" alt="Volunteer With Us" />
                </div>
              </div>
              <div className="problem-text-col">
                <h3 className="problem-title">Volunteer With Us</h3>
                <h4 className="problem-tagline">Looking for a way to make an immediate impact?</h4>
                <p className="problem-desc">
                  Volunteer with us on our environmental and community outreach initiatives, including beekeeping training and tree planting.
                </p>
                <div>
                  <a href="mailto:recruitment@thehoneypalaceafrica.com?subject=Volunteer Application" className="problem-btn">Apply Now! ↗</a>
                </div>
              </div>
            </div>

            {/* Opening 2 */}
            <div className="problem-row reverse">
              <div className="problem-visual-col">
                <div className="visual-card-wrapper">
                  <img src="/assets/cloud/467403144_551796587605088_3387825819876291609_n_jkpknn_mvrjho.jpg" alt="Internship Program" />
                </div>
              </div>
              <div className="problem-text-col">
                <h3 className="problem-title">Internship Program</h3>
                <h4 className="problem-tagline">Kickstart your career with hands-on learning opportunities.</h4>
                <p className="problem-desc">
                  Our internship program is designed to give students and recent graduates real-world experience in a thriving industry.
                </p>
                <div>
                  <a href="mailto:recruitment@thehoneypalaceafrica.com?subject=Internship Application" className="problem-btn">Apply Now! ↗</a>
                </div>
              </div>
            </div>

            {/* Opening 3 */}
            <div className="problem-row">
              <div className="problem-visual-col">
                <div className="visual-card-wrapper">
                  <img src="/assets/cloud/file_n9neox_j0zvyd.jpg" alt="Open Application" />
                </div>
              </div>
              <div className="problem-text-col">
                <h3 className="problem-title">No Match? No Problem!</h3>
                <h4 className="problem-tagline">We'd still love to hear from you.</h4>
                <p className="problem-desc">
                  If there are no openings that match your skills right now, send us your CV and a cover letter, and we’ll keep your profile on file for future opportunities.
                </p>
                <div>
                  <a href="mailto:recruitment@thehoneypalaceafrica.com?subject=Open Application" className="problem-btn">Send CV ↗</a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* NSS Modal */}
      {isNssModalOpen && (
        <div className="nss-modal-overlay" onClick={() => setIsNssModalOpen(false)}>
          <div className="nss-modal-content" onClick={e => e.stopPropagation()}>
            <button className="nss-modal-close" onClick={() => setIsNssModalOpen(false)}>
              &times;
            </button>
            <h3 className="nss-modal-title">{currentSlide.modalTitle}</h3>
            <div className="nss-modal-body">
              <p style={{ color: '#555555', fontFamily: 'Poppins, sans-serif' }}>
                {currentSlide.modalSubtitle}
              </p>
              
              <h4>Requirements:</h4>
              <ul>
                {currentSlide.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
              
              <h4>{currentSlide.rolesHeading}</h4>
              <ul>
                {currentSlide.roles.map((role, idx) => (
                  <li key={idx}>{role}</li>
                ))}
              </ul>
              
              <div className="nss-modal-actions">
                <a href={`mailto:recruitment@thehoneypalaceafrica.com?subject=${encodeURIComponent(currentSlide.emailSubject)}`} className="nss-btn-primary">
                  Apply via Email <i className="fas fa-envelope"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
