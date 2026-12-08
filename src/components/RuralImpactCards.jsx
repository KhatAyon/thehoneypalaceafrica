'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import './rural_impact.css';

const EASE = [0.16, 1, 0.3, 1];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.1
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 60, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: EASE
    }
  }
};

export default function RuralImpactCards({ theme = 'dark' }) {
  const sectionClass = `rural-impact-section ${theme === 'light' ? 'light-theme' : ''}`;
  
  return (
    <section className={sectionClass}>
      <div className="container">
        <motion.div
          className="rural-impact-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15, margin: "-40px" }}
        >
          {/* CARD 1 */}
          <motion.div
            variants={cardVariants}
            whileHover={{ y: -10, transition: { duration: 0.25, ease: EASE } }}
            style={{ display: 'flex' }}
          >
            <Link href="/about" className="impact-card white-card" style={{ width: '100%' }}>
              <div className="card-arrow" aria-label="Learn more about Who We Are">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="19" x2="19" y2="5"></line>
                  <polyline points="9 5 19 5 19 15"></polyline>
                </svg>
              </div>
              <h3>A Social Enterprise Transforming Beekeeping into Livelihoods</h3>
              
              <div className="card-img-container">
                <img 
                  src="/assets/cloud/IMG_8513_ptn0eq.jpg" 
                  alt="Who We Are" 
                />
              </div>
            </Link>
          </motion.div>

          {/* CARD 2 (Middle Abstract Card) */}
          <motion.div
            variants={cardVariants}
            whileHover={{ y: -10, transition: { duration: 0.25, ease: EASE } }}
            style={{ display: 'flex' }}
          >
            <Link href="/impact" className="impact-card vibrant-card" style={{ width: '100%' }}>
              <div className="abstract-img-container">
                <img 
                  src="/assets/cloud/IMG_8602_hh4uks.jpg" 
                  alt="Impact Track Record" 
                  className="abstract-cutout-img"
                />
              </div>
              
              <div className="card-arrow" aria-label="Learn more about Our Impact">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="19" x2="19" y2="5"></line>
                  <polyline points="9 5 19 5 19 15"></polyline>
                </svg>
              </div>
              <h3>3,000+ Farmers Trained &amp; 5,000+ Hives Deployed</h3>
            </Link>
          </motion.div>

          {/* CARD 3 */}
          <motion.div
            variants={cardVariants}
            whileHover={{ y: -10, transition: { duration: 0.25, ease: EASE } }}
            style={{ display: 'flex' }}
          >
            <Link href="/impact#commitment-section" className="impact-card white-card" style={{ width: '100%' }}>
              <div className="card-arrow" aria-label="Learn more about Climate Action">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="19" x2="19" y2="5"></line>
                  <polyline points="9 5 19 5 19 15"></polyline>
                </svg>
              </div>
              <h3>Prioritizing Women, Youth &amp; Forest Conservation</h3>
              
              <div className="card-img-container">
                <img 
                  src="/assets/cloud/volunteers-filling-up-holes-after-planting-trees-a-2024-10-16-17-31-12-utc_50_2_85_ewz8wq.jpg" 
                  alt="Climate Action" 
                />
              </div>
            </Link>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}
