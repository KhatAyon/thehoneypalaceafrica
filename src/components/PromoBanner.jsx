import React from 'react';
import Link from 'next/link';
import './promo_banner.css';

export default function PromoBanner() {
  return (
    <section className="promo-banner-section" data-theme="light">
      <div className="container">
        <div className="promo-card" style={{ backgroundColor: '#d07b00' }}>
          
          <div className="promo-content">
            <h2>The Honey Palace—<br/><span className="highlight">Your Wellness Partner</span></h2>
            <p>Experience the pure, organic sweetness of Northern Ghana's finest yields today.</p>
            
            <div className="promo-buttons">
              <Link href="/black-friday" className="btn btn-white-solid" style={{ background: '#000000', color: '#ffa200', borderColor: '#ffa200', fontWeight: 800 }}>
                🔥 Black Friday Deals (10% OFF Bundles • 8% OFF 25L)
              </Link>
              <Link href="/shop" className="btn btn-white-solid">
                Shop All Honey
              </Link>
            </div>
          </div>

          <div className="promo-image-wrapper">
            <div className="promo-circles">
              <div className="circle circle-1"></div>
              <div className="circle circle-2"></div>
            </div>
            <img 
              src="/assets/cloud/Gemini_Generated_Image_vdyzfzvdyzfzvdyz_qvgtew.png" 
              alt="The Honey Palace Products" 
              className="promo-bottles"
            />
          </div>

        </div>
      </div>
    </section>
  );
}
