'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Layers, 
  Wrench, 
  RotateCw, 
  Flame, 
  PlusCircle, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  Award, 
  Users2,
  FileText,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';

// ---------- Reveal-on-scroll hook & component ----------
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

export default function EquipmentPage() {
  const categories = [
    {
      title: "Hives",
      icon: <Layers size={22} className="text-gold" />,
      items: ["Kenyan Top Bar Hive", "Langstroth Hive", "Hive Stand", "Hive Roof", "Nucleus Hive"],
      image: "/assets/cloud/photo_5969647831981165393_y_pcxv5w.jpg"
    },
    {
      title: "Protective Wear",
      icon: <ShieldCheck size={22} className="text-gold" />,
      items: ["Full Beekeeping Suit", "Bee Jacket", "Veil", "Leather Gloves", "Wellington Boots"],
      image: "/assets/cloud/Gemini_Generated_Image_avo2b5avo2b5avo2_kw8v1q.png"
    },
    {
      title: "Apiary Tools",
      icon: <Wrench size={22} className="text-gold" />,
      items: ["Smoker", "Hive Tool", "Bee Brush", "Queen Excluder", "Frame Grip", "Queen Catcher"],
      image: "/assets/cloud/Gemini_Generated_Image_3ttxaw3ttxaw3ttx_z4vcgp.png"
    },
    {
      title: "Harvesting & Processing",
      icon: <RotateCw size={22} className="text-gold" />,
      items: ["Manual Honey Extractor", "Electric Honey Extractor", "Settling Tank", "Honey Filter", "Honey Bucket", "Stainless Steel Storage"],
      image: "/assets/cloud/Gemini_Generated_Image_c3fbjuc3fbjuc3fb_b8iov0.png"
    },
    {
      title: "Beeswax",
      icon: <Flame size={22} className="text-gold" />,
      items: ["Beeswax Press", "Wax Melter", "Wax Moulds"],
      image: "/assets/cloud/Gemini_Generated_Image_mf708amf708amf70_iwrxpx.png"
    },
    {
      title: "Accessories",
      icon: <PlusCircle size={22} className="text-gold" />,
      items: ["Feeders", "Entrance Reducers", "Pollen Traps", "Hive Scales", "Swarm Traps"],
      image: "/assets/cloud/Gemini_Generated_Image_h2ox4wh2ox4wh2ox_kz05m1.png"
    }
  ];

  const whoWeSupply = [
    "Development Partners",
    "NGOs",
    "Government Agencies",
    "International Organizations",
    "Corporate CSR Programmes",
    "Farmer Cooperatives",
    "Commercial Apiaries",
    "Agricultural Projects"
  ];

  const chooseUsBenefits = [
    "Reliable Bulk Supply",
    "Competitive Pricing",
    "Quality-Assured Equipment",
    "Nationwide Delivery",
    "Project Procurement Support",
    "Technical Guidance",
    "Installation Support",
    "Training Available",
    "After-Sales Support"
  ];

  const beyondEquipmentServices = [
    "Commercial Beekeeping Training",
    "Apiary Design & Setup",
    "Community Mobilization",
    "Project Implementation",
    "Technical Extension Services",
    "Monitoring & Evaluation",
    "Market Linkages",
    "Guaranteed Off-take Opportunities"
  ];

  const categoriesTrackRef = useRef(null);

  const scrollCategories = (direction) => {
    if (categoriesTrackRef.current) {
      const scrollAmount = 370; // card width (340px) + gap (30px)
      categoriesTrackRef.current.scrollBy({
        left: direction === 'next' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="equipment-page-wrapper">
      <style>{`
        .equipment-page-wrapper {
          background-color: #fcfbf7;
          color: #141006;
          padding-bottom: 0;
        }

        /* Reveal utility CSS */
        .reveal {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .reveal.in {
          opacity: 1;
          transform: translateY(0);
        }

        /* Hero Section - Mockup Layout */
        .equip-hero-wrapper {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .equip-hero {
          background: #141006;
          padding: 120px 0 60px 0;
          overflow: hidden;
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
          width: 100%;
        }
        .equip-hero-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 80px;
          align-items: center;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          width: 100%;
        }
        .equip-hero-left {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          z-index: 2;
        }
        .equip-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(38px, 5.5vw, 64px);
          font-weight: 800;
          line-height: 1.1;
          text-transform: uppercase;
          margin: 0 0 20px 0;
          color: #ffffff;
          letter-spacing: -0.02em;
        }
        .equip-title span {
          color: #ffa200;
        }
        .equip-description {
          font-family: 'Poppins', sans-serif;
          font-size: 16px;
          line-height: 1.75;
          color: rgba(255, 255, 255, 0.75);
          margin-bottom: 40px;
          max-width: 620px;
        }
        .equip-hero-btn-row {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .equip-hero-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background-color: #ffa200;
          color: #ffffff !important;
          border: none;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 8px 20px rgba(255, 162, 0, 0.2);
        }
        .equip-hero-btn:hover {
          background-color: #e59100;
          transform: scale(1.08);
          box-shadow: 0 12px 24px rgba(255, 162, 0, 0.3);
        }
        .equip-hero-btn-label {
          font-family: 'Poppins', sans-serif;
          font-weight: 700;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #ffffff;
        }

        /* Mockup Diagonal Mask for Hero Image */
        .equip-hero-right {
          position: relative;
          width: 100%;
          height: 480px;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          z-index: 2;
        }
        .hero-masked-wrapper {
          width: 100%;
          height: 100%;
          position: relative;
          overflow: hidden;
          /* Mockup curved diagonal clip path shape */
          clip-path: polygon(15% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 35%);
          border-radius: 0 32px 32px 32px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.08);
        }
        .hero-masked-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s ease;
        }
        .hero-masked-wrapper:hover .hero-masked-img {
          transform: scale(1.03);
        }

        /* Highlights Bar (Statcards) */
        .equip-highlights-section {
          padding: 40px 0;
          background-color: #ffa200;
          flex-shrink: 0;
        }
        .equip-highlights-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        .highlight-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          border-radius: 16px;
          background: #ffffff;
          border: none;
          transition: all 0.3s ease;
        }
        .highlight-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
        }
        .highlight-icon-box {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background-color: rgba(255, 162, 0, 0.08);
          color: #ffa200;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .highlight-text {
          font-family: 'Poppins', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #141006;
          line-height: 1.3;
        }

        /* Gold Statement Section - positioned just below statcards */
        .bottom-statement-section {
          background-color: #ffa200;
          color: #141006 !important;
          padding: 80px 0;
          text-align: center;
          position: relative;
        }
        .bottom-statement-container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .bottom-statement-text {
          font-family: 'Poppins', sans-serif;
          font-size: clamp(16px, 2.2vw, 21px);
          line-height: 1.8;
          font-weight: 600;
          margin: 0;
          color: #141006 !important;
        }
        body.theme-light-page .bottom-statement-section p {
          color: #141006 !important;
        }

        /* Template Grid Alternating Content Sections */
        .page-content-block {
          padding: 120px 0;
        }
        .page-content-grid {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 80px;
          align-items: stretch;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .page-content-grid.reverse {
          grid-template-columns: 1.1fr 0.9fr;
        }

        /* Solid Color Left Badge card */
        .badge-card-container {
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .solid-badge-card {
          background-color: #ffa200;
          color: #ffffff;
          border-radius: 24px;
          padding: 40px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          min-height: 280px;
          position: relative;
          overflow: hidden;
          transition: transform 0.4s ease;
        }
        .solid-badge-card:hover {
          transform: translateY(-4px);
        }
        .solid-badge-card h2 {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(26px, 3.5vw, 42px);
          font-weight: 800;
          line-height: 1.15;
          text-transform: uppercase;
          margin: 0;
          letter-spacing: -0.01em;
        }
        .solid-badge-card-glow {
          position: absolute;
          width: 250px;
          height: 250px;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0) 70%);
          top: -50px;
          right: -50px;
          pointer-events: none;
        }

        /* About & Press visual grid layouts */
        .visual-grid-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 240px 180px;
          gap: 20px;
          height: 100%;
        }
        .visual-grid-container > .reveal:nth-child(1) {
          grid-column: 1;
          grid-row: 1;
          height: 100%;
        }
        .visual-grid-container > .reveal:nth-child(2) {
          grid-column: 2;
          grid-row: 1;
          height: 100%;
        }
        .visual-grid-container > .reveal:nth-child(3) {
          grid-column: 1 / span 2;
          grid-row: 2;
          height: 100%;
        }
        .visual-badge-card {
          background-color: #141006;
          color: #ffffff;
          border-radius: 24px;
          padding: 32px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          position: relative;
          overflow: hidden;
          height: 100%;
        }
        .visual-badge-card.gold-bg {
          background-color: #ffa200;
          color: #141006;
        }
        .visual-badge-card h3 {
          font-family: 'Tango Sans', sans-serif;
          font-size: 24px;
          font-weight: 700;
          line-height: 1.2;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: -0.01em;
        }
        .visual-img-vertical {
          border-radius: 24px;
          background-size: cover;
          background-position: center;
          box-shadow: 0 10px 30px rgba(0,0,0,0.03);
          height: 100%;
        }
        .visual-img-horizontal {
          border-radius: 24px;
          background-size: cover;
          background-position: center;
          box-shadow: 0 10px 30px rgba(0,0,0,0.03);
          height: 100%;
        }

        /* Products list cards */
        .template-products-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .template-product-card {
          position: relative;
          overflow: hidden;
          background-color: #ffffff;
          border: 1px solid rgba(255, 162, 0, 0.12);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 8px 30px rgba(20, 16, 6, 0.02);
          transform: translateZ(0);
          -webkit-mask-image: -webkit-radial-gradient(white, black);
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          flex-direction: column;
        }
        .template-product-card:hover {
          border-color: #ffa200;
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(255, 162, 0, 0.08);
        }
        
        .card-main-content {
          display: flex;
          flex-direction: column;
          flex: 1;
          transition: transform 0.4s ease, opacity 0.4s ease;
        }
        .template-product-card:hover .card-main-content {
          transform: translateY(-10px);
          opacity: 0.15;
        }

        .liquid-slide-drawer {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 68%;
          background: #000000;
          z-index: 10;
          border-radius: 24px 24px 0 0;
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease;
          opacity: 0;
          pointer-events: none;
          transform: translateY(100%);
        }
        .liquid-slide-drawer img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 24px 24px 0 0;
        }
        .template-product-card:hover .liquid-slide-drawer {
          opacity: 1;
          pointer-events: auto;
          transform: translateY(0);
        }
        .template-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .template-card-icon-box {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background-color: rgba(255, 162, 0, 0.08);
          color: #ffa200;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .template-card-title {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(16px, 1.8vw, 19px);
          font-weight: 700;
          margin: 0;
          text-transform: capitalize;
          color: #141006;
        }
        .template-card-link {
          font-family: 'Poppins', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #ffa200;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 24px;
          background: none;
          border: none;
          cursor: pointer;
        }
        .template-card-link:hover {
          color: #e59100;
        }

        /* Why Choose Us & Beyond content panels */
        .content-panel-right {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .content-panel-right h3 {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(28px, 4vw, 42px);
          font-weight: 800;
          text-transform: uppercase;
          margin: 0 0 16px 0;
          line-height: 1.15;
        }
        .panel-desc-text {
          font-family: 'Poppins', sans-serif;
          font-size: 15.5px;
          line-height: 1.7;
          color: #5d5a4f;
          margin-bottom: 32px;
        }
        
        .benefits-checklist {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 40px;
        }
        .benefit-check-item {
          display: flex;
          align-items: center;
          gap: 14px;
          font-family: 'Poppins', sans-serif;
          font-size: 14.5px;
          color: #ffffff;
          font-weight: 500;
          padding: 12px 18px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          transition: all 0.3s ease;
          cursor: default;
        }
        .benefit-check-item:hover {
          background: rgba(255, 162, 0, 0.1);
          border-color: rgba(255, 162, 0, 0.3);
          transform: translateY(-2px);
        }
        .check-icon-wrapper {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: rgba(255, 162, 0, 0.2);
          color: #ffa200;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.3s ease;
        }
        .benefit-check-item:hover .check-icon-wrapper {
          background-color: #ffa200;
          color: #141006;
          box-shadow: 0 0 12px rgba(255, 162, 0, 0.4);
        }

        .panel-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #141006;
          color: #ffffff !important;
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 13.5px;
          padding: 16px 36px;
          border-radius: 999px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          width: max-content;
        }
        .panel-cta-btn:hover {
          background: #ffa200;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(255, 162, 0, 0.15);
        }
        
        /* Dark Theme Section Overrides */
        .theme-dark-section {
          background-color: #000000 !important;
          color: #ffffff;
        }
        .theme-dark-section .content-panel-right h3 {
          color: #ffffff;
        }
        .theme-dark-section .panel-desc-text,
        .theme-dark-section .benefit-check-item {
          color: #ffffff;
        }
        .theme-dark-section .check-icon-wrapper {
          background-color: rgba(34, 197, 94, 0.2);
        }
        .theme-dark-section .panel-cta-btn {
          background: #ffa200;
          color: #000000 !important;
        }
        .theme-dark-section .panel-cta-btn:hover {
          background: #ffffff;
        }

        /* Beyond panel contact box card */
        .beyond-contact-card {
          background-color: #ffffff;
          border: 1px solid rgba(255, 162, 0, 0.12);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 8px 30px rgba(20, 16, 6, 0.02);
          margin-bottom: 30px;
        }
        .contact-info-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .contact-info-item {
          display: flex;
          align-items: center;
          gap: 16px;
          font-family: 'Poppins', sans-serif;
          font-size: 14.5px;
          color: #5d5a4f;
          font-weight: 500;
        }
        .contact-icon-box {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background-color: rgba(255, 162, 0, 0.06);
          color: #ffa200;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        /* Styled map section matching mockup */
        .styled-map-container {
          width: 100%;
          height: 100%;
          min-height: 380px;
          border-radius: 24px;
          overflow: hidden;
          position: relative;
        }
        .styled-map-iframe {
          width: 100%;
          height: 100%;
          border: 0;
        }

        /* Global body/heading color light theme page overrides */
        body.theme-light-page .equipment-page-wrapper h1:not(.theme-dark-section *),
        body.theme-light-page .equipment-page-wrapper h2:not(.theme-dark-section *),
        body.theme-light-page .equipment-page-wrapper h3:not(.theme-dark-section *),
        body.theme-light-page .equipment-page-wrapper h4:not(.theme-dark-section *) {
          color: #141006 !important;
        }
        body.theme-light-page .equipment-page-wrapper p:not(.theme-dark-section *),
        body.theme-light-page .equipment-page-wrapper li:not(.theme-dark-section *),
        body.theme-light-page .equipment-page-wrapper span:not(.theme-dark-section *) {
          color: #5d5a4f !important;
        }

        /* Re-ensure solid colored panels have white text */
        body.theme-light-page .solid-badge-card h2,
        body.theme-light-page .visual-badge-card h3,
        body.theme-light-page .visual-badge-card.gold-bg h3 {
          color: #ffffff !important;
        }
        body.theme-light-page .visual-badge-card.gold-bg {
          color: #141006 !important;
        }
        body.theme-light-page .visual-badge-card.gold-bg h3 {
          color: #141006 !important;
        }
        body.theme-light-page .vertical-title-card h2 {
          color: #ffffff !important;
        }
        body.theme-light-page .pill-readmore-btn span {
          color: #141006 !important;
        }
        
        /* Hero overrides for dark background */
        body.theme-light-page .equipment-page-wrapper .equip-hero h1 {
          color: #ffffff !important;
        }
        body.theme-light-page .equipment-page-wrapper .equip-hero h1 span {
          color: #ffa200 !important;
        }
        body.theme-light-page .equipment-page-wrapper .equip-hero p {
          color: rgba(255, 255, 255, 0.75) !important;
        }
        body.theme-light-page .equipment-page-wrapper .equip-hero span.equip-hero-btn-label {
          color: #ffffff !important;
        }

        body.theme-light-page .visual-badge-card.gold-bg h3 {
          color: #141006 !important;
        }

        /* Pill Readmore Button design matching mockup */
        .pill-readmore-btn {
          display: inline-flex;
          align-items: center;
          gap: 16px;
          background-color: #ffffff;
          border: 1px solid rgba(255, 162, 0, 0.15);
          padding: 10px 10px 10px 24px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 4px 12px rgba(20, 16, 6, 0.04);
          width: max-content;
        }
        .pill-readmore-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 162, 0, 0.1);
          border-color: #ffa200;
        }
        .pill-readmore-btn span {
          font-family: 'Poppins', sans-serif;
          font-weight: 700;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #141006 !important;
        }
        .pill-btn-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: #ffa200;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s ease;
        }
        .pill-readmore-btn:hover .pill-btn-circle {
          transform: translateX(2px);
        }
        body.theme-light-page .pill-readmore-btn span {
          color: #141006 !important;
        }

        /* Horizontal scroll layout for categories */
        .categories-scroll-wrapper {
          display: flex;
          align-items: stretch;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          gap: 2%;
        }
        .categories-left-panel {
          width: 10%;
          min-width: 100px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .vertical-title-card {
          flex: 1; /* Stretch to fill available height */
          min-height: 380px;
          background-color: #ffa200;
          color: #ffffff;
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 0;
          position: relative;
          overflow: hidden;
        }
        .vertical-title-card h2 {
          font-family: 'Tango Sans', sans-serif;
          font-size: clamp(20px, 2.5vw, 28px);
          font-weight: 800;
          line-height: 1.15;
          text-transform: uppercase;
          margin: 0;
          letter-spacing: -0.01em;
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          text-align: center;
          white-space: nowrap;
        }
        .categories-scroll-track {
          display: flex;
          gap: 2%;
          overflow-x: auto;
          scroll-behavior: smooth;
          scroll-snap-type: x mandatory;
          padding: 10px 10px 30px 10px;
          scrollbar-width: none; /* Hide scrollbar Firefox */
          flex: 1;
        }
        .categories-scroll-track::-webkit-scrollbar {
          display: none; /* Hide scrollbar Webkit */
        }
        .scroll-card-item {
          flex: 0 0 32%; /* approx 30% each */
          min-width: 260px;
          scroll-snap-align: center;
        }
        
        /* Navigation arrow buttons */
        .scroll-controls {
          display: flex;
          flex-direction: row;
          justify-content: center;
          gap: 8px;
          padding-bottom: 20px;
        }
        .scroll-arrow-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background-color: #ffffff;
          border: 1px solid rgba(255, 162, 0, 0.15);
          color: #141006;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 4px 10px rgba(0,0,0,0.03);
          font-size: 16px;
          font-weight: bold;
        }
        .scroll-arrow-btn:hover {
          background-color: #ffa200;
          color: #ffffff;
          border-color: #ffa200;
          transform: translateY(-2px);
          box-shadow: 0 6px 15px rgba(255, 162, 0, 0.2);
        }

        /* Responsive Breakpoints */
        @media (max-width: 991px) {
          .categories-scroll-wrapper {
            flex-direction: column;
            gap: 40px;
          }
          .equip-hero-grid, .page-content-grid, .page-content-grid.reverse {
            grid-template-columns: 1fr !important;
            gap: 48px;
          }
          .equip-hero {
            padding: 120px 0 60px 0;
            text-align: center;
          }
          .equip-hero-left {
            align-items: center;
          }
          .equip-hero-btn-row {
            justify-content: center;
          }
          .equip-highlights-container {
            grid-template-columns: repeat(2, 1fr);
          }
          .template-products-grid {
            grid-template-columns: 1fr;
          }
          .visual-grid-container {
            grid-template-rows: 200px 150px;
          }
        }

        @media (max-width: 767px) {
          .equip-highlights-container, .benefits-checklist {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* ==========================================
           1. HERO SECTION & STATCARDS (Wrapped to fit 100vh together)
           ========================================== */}
      <div className="equip-hero-wrapper">
        <section className="equip-hero theme-dark-section">
        <div className="equip-hero-grid">
          <div className="equip-hero-left">

            <Reveal delay={100}>
              <h1 className="equip-title">Everything You Need to <span>Build</span> a Successful Apiary</h1>
            </Reveal>
            <Reveal delay={150}>
              <p className="equip-description">
                The Honey Palace Africa is one of Ghana's trusted suppliers of commercial beekeeping equipment and a procurement partner for governments, NGOs, development agencies, and private sector organizations implementing large-scale beekeeping and rural livelihood programmes.
              </p>
            </Reveal>
            <Reveal delay={200}>
              <div className="equip-hero-btn-row">
                <button 
                  type="button" 
                  onClick={() => window.location.href = '/contact?subject=equipment_quote'} 
                  className="equip-hero-btn"
                  aria-label="Request a Bulk Quote"
                >
                  <ArrowRight size={20} />
                </button>
                <span className="equip-hero-btn-label">Request a Bulk Quote</span>
              </div>
            </Reveal>
          </div>

          <div className="equip-hero-right">
            <Reveal delay={300}>
              <div className="hero-masked-wrapper">
                <img 
                  src="/assets/beekeeping_equipment_showcase.png" 
                  alt="Modern Beekeeping Equipment Showcase" 
                  className="hero-masked-img"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ==========================================
           2. BENEFITS BAR (STATCARDS)
           ========================================== */}
      <section className="equip-highlights-section">
        <div className="equip-highlights-container">
          <div className="highlight-item">
            <div className="highlight-icon-box">
              <ShieldCheck size={20} />
            </div>
            <span className="highlight-text">Reliable Bulk Supply</span>
          </div>
          <div className="highlight-item">
            <div className="highlight-icon-box">
              <Award size={20} />
            </div>
            <span className="highlight-text">Quality Assured</span>
          </div>
          <div className="highlight-item">
            <div className="highlight-icon-box">
              <Truck size={20} />
            </div>
            <span className="highlight-text">Nationwide Delivery</span>
          </div>
          <div className="highlight-item">
            <div className="highlight-icon-box">
              <Users2 size={20} />
            </div>
            <span className="highlight-text">Full Project Support</span>
          </div>
        </div>
      </section>
      </div>

      {/* ==========================================
           3. INTRO STATEMENT SECTION (Mockup "About Us" style design) - Now below statcards
           ========================================== */}
      <section className="page-content-block" style={{ backgroundColor: '#ffffff' }}>
        <div className="page-content-grid">
          
          {/* Left Column: Visual Grid Layout with "WHO WE ARE" badge card */}
          <div className="visual-grid-container">
            <Reveal className="height-100">
              <div className="visual-badge-card gold-bg">
                <h3>Who<br />We Are</h3>
              </div>
            </Reveal>
            <Reveal delay={100} className="height-100">
              <div 
                className="visual-img-vertical" 
                style={{ backgroundImage: 'url(/assets/cloud/gold-honey-in-honeycomb-closeup-bee-products-with-2023-11-27-05-11-21-utc_iwfm8v.jpg)' }}
              />
            </Reveal>
            <Reveal delay={200} className="height-100">
              <div 
                className="visual-img-horizontal" 
                style={{ backgroundImage: 'url(/assets/cloud/IMG_8616_kkxxef.jpg)' }}
              />
            </Reveal>
          </div>

          {/* Right Column: Text content block exactly styled like About Us */}
          <div className="content-panel-right">
            <Reveal>
              <h3 style={{ textTransform: 'none', fontWeight: '400', fontSize: 'clamp(20px, 2.5vw, 26px)', lineHeight: '1.45', marginBottom: '24px' }}>
                The Honey Palace Africa is a reliable bulk supplier of commercial beekeeping equipment and a procurement partner for governments, NGOs, development agencies, and private sector organizations implementing large-scale beekeeping and rural livelihood programmes.
              </h3>
            </Reveal>
            <Reveal delay={100}>
              <p className="panel-desc-text" style={{ fontSize: '15px', color: '#5d5a4f', lineHeight: '1.75', marginBottom: '32px' }}>
                From sourcing and quality assurance to nationwide delivery, we provide complete procurement solutions backed by technical expertise and project implementation experience.
              </p>
            </Reveal>
            <Reveal delay={150}>
              <button 
                type="button" 
                onClick={() => window.location.href = '/contact?subject=bulk_procurement'} 
                className="pill-readmore-btn"
              >
                <span>Request a Quote</span>
                <div className="pill-btn-circle">
                  <ArrowRight size={14} />
                </div>
              </button>
            </Reveal>
          </div>

        </div>
      </section>

      {/* ==========================================
           4. EQUIPMENT CATEGORIES SECTION (Scrollable horizontal mockup design)
           ========================================== */}
      <section className="page-content-block" style={{ overflow: 'hidden' }}>
        <div className="categories-scroll-wrapper">
          
          {/* Left Column: Title Card */}
          <div className="categories-left-panel">
            <div className="vertical-title-card">
              <div className="solid-badge-card-glow"></div>
              <h2>Equipment Categories</h2>
            </div>
          </div>

          {/* Right Column: Horizontally Scrollable Categories Track */}
          <div className="categories-scroll-track" ref={categoriesTrackRef}>
            {categories.map((cat, idx) => (
              <div className="scroll-card-item" key={idx}>
                <Reveal delay={idx * 50} className="height-100">
                  <div className="template-product-card" style={{ height: '100%', minHeight: '360px' }}>
                    <div className="card-main-content">
                      <div className="template-card-header">
                        <h3 className="template-card-title">{cat.title}</h3>
                        <div className="template-card-icon-box">
                          {cat.icon}
                        </div>
                      </div>
                      <ul className="category-items-list" style={{ flex: 1 }}>
                        {cat.items.map((item, itemIdx) => (
                          <li key={itemIdx}>
                            <span className="dot-bullet"></span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button 
                      type="button" 
                      onClick={() => window.location.href = `/contact?subject=quote_${cat.title.toLowerCase()}`}
                      className="pill-readmore-btn"
                      style={{ marginTop: '24px', position: 'relative', zIndex: 20 }}
                    >
                      <span>Request Quote</span>
                      <div className="pill-btn-circle">
                        <ArrowRight size={12} />
                      </div>
                    </button>

                    {/* Liquid Slide Drawer containing the Image */}
                    <div className="liquid-slide-drawer">
                      <img src={cat.image} alt={cat.title} />
                    </div>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>

        </div>

        {/* Centered Controls */}
        <div className="scroll-controls" style={{ paddingTop: '24px' }}>
          <button 
            type="button" 
            onClick={() => scrollCategories('prev')} 
            className="scroll-arrow-btn" 
            aria-label="Previous Category"
          >
            &larr;
          </button>
          <button 
            type="button" 
            onClick={() => scrollCategories('next')} 
            className="scroll-arrow-btn" 
            aria-label="Next Category"
          >
            &rarr;
          </button>
        </div>
      </section>

      {/* ==========================================
           5. WE SUPPLY & WHY CHOOSE US SECTION (Alternating layout, About grid style)
           ========================================== */}
      <section className="page-content-block theme-dark-section" data-theme="dark" style={{ backgroundColor: '#000000' }}>
        <div className="page-content-grid reverse">
          
          {/* Left Column: Info Content Panel */}
          <div className="content-panel-right">
            <Reveal>
              <h3 style={{ color: '#ffffff' }}>Why Organizations Choose Us</h3>
            </Reveal>
            <Reveal delay={100}>
              <p className="panel-desc-text" style={{ color: '#ffffff' }}>
                Whether your project requires 100 or 10,000 beehives, we have the capacity to source, supply, and coordinate deliveries efficiently. Organizations across the continent trust us for our transparent supply chain and execution support.
              </p>
            </Reveal>
            <div className="benefits-checklist">
              {chooseUsBenefits.map((benefit, idx) => (
                <Reveal key={idx} delay={idx * 50}>
                  <div className="benefit-check-item">
                    <div className="check-icon-wrapper">
                      <Check size={14} color="currentColor" />
                    </div>
                    <span>{benefit}</span>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={200}>
              <button 
                type="button" 
                onClick={() => window.location.href = '/contact?subject=bulk_procurement'} 
                className="panel-cta-btn"
              >
                Request a Bulk Quote &rarr;
              </button>
            </Reveal>
          </div>

          {/* Right Column: Visual Grid Layout with "WE SUPPLY" badge card */}
          <div className="visual-grid-container">
            <Reveal className="height-100">
              <div className="visual-badge-card gold-bg">
                <h3>We<br />Supply</h3>
              </div>
            </Reveal>
            <Reveal delay={100} className="height-100">
              <div 
                className="visual-img-vertical" 
                style={{ backgroundImage: 'url(/assets/cloud/IMG_8664_jfe3w8.jpg)' }}
              />
            </Reveal>
            <Reveal delay={200} className="height-100">
              <div 
                className="visual-img-horizontal" 
                style={{ backgroundImage: 'url(/assets/cloud/gold-honey-in-honeycomb-closeup-bee-products-with-2023-11-27-05-11-21-utc_iwfm8v.jpg)' }}
              />
            </Reveal>
          </div>

        </div>
      </section>

      {/* ==========================================
           6. BEYOND EQUIPMENT SECTION (Alternating layout, Contact grid style)
           ========================================== */}
      <section className="page-content-block">
        <div className="page-content-grid">
          
          {/* Left Column: Visual Grid Layout with "BEYOND EQUIPMENT" badge card */}
          <div className="visual-grid-container">
            <Reveal className="height-100">
              <div className="visual-badge-card theme-dark-section">
                <h3>Beyond<br />Equipment</h3>
              </div>
            </Reveal>
            <Reveal delay={100} className="height-100">
              <div 
                className="visual-img-vertical" 
                style={{ backgroundImage: 'url(/assets/cloud/IMG_8616_kkxxef.jpg)' }}
              />
            </Reveal>
            <Reveal delay={200} className="height-100">
              <div 
                className="visual-img-horizontal" 
                style={{ backgroundImage: 'url(/assets/cloud/photo_5969647831981165391_y_s2h1hq.jpg)' }}
              />
            </Reveal>
          </div>

          {/* Right Column: Beyond Content Info panel */}
          <div className="content-panel-right">
            <Reveal>
              <h3>Complete Beekeeping Solutions</h3>
            </Reveal>
            <Reveal delay={100}>
              <p className="panel-desc-text">
                Need more than equipment? From project design and community sensitization to technical apiary extension and guaranteed raw product off-take, we support every stage of your development or commercial apiculture journey.
              </p>
            </Reveal>
            
            <div className="beyond-contact-card">
              <div className="contact-info-list">
                <div className="contact-info-item">
                  <div className="contact-icon-box">
                    <FileText size={18} />
                  </div>
                  <span><strong>Training & setup:</strong> Commercial Beekeeping Training, Apiary Design & Setup</span>
                </div>
                <div className="contact-info-item">
                  <div className="contact-icon-box">
                    <Users2 size={18} />
                  </div>
                  <span><strong>Project execution:</strong> Community Mobilization, Project Implementation</span>
                </div>
                <div className="contact-info-item">
                  <div className="contact-icon-box">
                    <Check size={18} />
                  </div>
                  <span><strong>Long term off-take:</strong> Market Linkages & Guaranteed Raw Product Sourcing</span>
                </div>
              </div>
            </div>

            <Reveal delay={200}>
              <button 
                type="button" 
                onClick={() => window.location.href = '/contact?subject=commercial_solutions'} 
                className="panel-cta-btn"
              >
                Talk To Us &rarr;
              </button>
            </Reveal>
          </div>

        </div>
      </section>
    </div>
  );
}
