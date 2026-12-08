'use client';

import React, { useState } from 'react';
import './gallery.css';

const galleryImages = [
  { id: 2, src: "/assets/cloud/IMG_8602_hh4uks.jpg", category: "farm", alt: "farm view" },
  { id: 4, src: "/assets/cloud/photo_5969647831981165391_y_s2h1hq.jpg", category: "farm", alt: "Beekeeping services" },
  { id: 33, src: "/assets/cloud/IMG_8601_nzwxwq.jpg", category: "farm", alt: "farm 1" },
  { id: 34, src: "/assets/cloud/photo_5969647831981165387_y_1_xpo4dw.jpg", category: "farm", alt: "farm 2" },
  
  // Products
  { id: 10, src: "/assets/cloud/12_r8qinq.jpg", category: "Products", alt: "Product 12" },
  { id: 11, src: "/assets/cloud/5_rujwxm.jpg", category: "Products", alt: "Product 5" },
  { id: 12, src: "/assets/cloud/7_qofx7v.jpg", category: "Products", alt: "Product 7" },
  { id: 13, src: "/assets/cloud/3_b9sqse.jpg", category: "Products", alt: "Product 3" },
  { id: 14, src: "/assets/cloud/8_vpcun9.jpg", category: "Products", alt: "Product 8" },
  { id: 15, src: "/assets/cloud/9_pbpoix.jpg", category: "Products", alt: "Product 9" },
  { id: 16, src: "/assets/cloud/2_qgjjbl.jpg", category: "Products", alt: "Product 2" },
  { id: 17, src: "/assets/cloud/1_pnwgy1.jpg", category: "Products", alt: "Product 1" },
  { id: 18, src: "/assets/cloud/4_s9wagf.jpg", category: "Products", alt: "Product 4" },

  // Team
  { id: 19, src: "/assets/cloud/IMG_5773_clmvq3.jpg", category: "Team", alt: "Team 1" },
  { id: 20, src: "/assets/cloud/445793810_1790913704731859_8021975782237172503_n_yiqtkk.jpg", category: "Team", alt: "Team 2" },
  { id: 21, src: "/assets/cloud/467403144_551796587605088_3387825819876291609_n_h384n2.jpg", category: "Team", alt: "Team 3" },
  { id: 22, src: "/assets/cloud/photo_2025-01-15_01-10-35_u76fef.jpg", category: "Team", alt: "Team 4" },
  { id: 23, src: "/assets/cloud/404557910_325238000260949_34126870414223290_n_qmqwbw.jpg", category: "Team", alt: "Team 5" },
  { id: 24, src: "/assets/cloud/IMG_0717_5543a1d30.jpg", category: "Team", alt: "Team 6" },
  { id: 25, src: "/assets/cloud/IMG_0715_56603fe1f.jpg", category: "Team", alt: "Team 7" },
  { id: 26, src: "/assets/cloud/IMG_0730.jpg", category: "Team", alt: "Team 8" },
  { id: 27, src: "/assets/cloud/IMG_0747.jpg", category: "Team", alt: "Team 9" },
  { id: 28, src: "/assets/cloud/IMG_0684.jpg", category: "Team", alt: "Team 10" },
  { id: 29, src: "/assets/cloud/IMG_0693_5849e04d0.jpg", category: "Team", alt: "Team 11" },
  { id: 30, src: "/assets/cloud/IMG_0689.jpg", category: "Team", alt: "Team 12" },
  { id: 32, src: "/assets/cloud/PXL_20230707_154639359.MP_.jpg", category: "Team", alt: "Team 14" },

  // Training
  { id: 35, src: "/assets/cloud/IMG_7830_lvsvg6.jpg", category: "Training", alt: "Training 1" },
  { id: 36, src: "/assets/cloud/IMG_7831_m3wsgk.jpg", category: "Training", alt: "Training 2" },
  { id: 37, src: "/assets/cloud/IMG_8181_iyghv5.jpg", category: "Training", alt: "Training 3" },
  { id: 38, src: "/assets/cloud/IMG_8277_xx8368.jpg", category: "Training", alt: "Training 4" },
  { id: 39, src: "/assets/cloud/IMG_8379_gjoean.jpg", category: "Training", alt: "Training 5" },
  { id: 40, src: "/assets/cloud/IMG_8408_bv8peg.jpg", category: "Training", alt: "Training 6" },
  { id: 41, src: "/assets/cloud/IMG_8513_ptn0eq.jpg", category: "Training", alt: "Training 7" },
  { id: 42, src: "/assets/cloud/IMG_8616_kd2vki.jpg", category: "Training", alt: "Training 8" },
  { id: 43, src: "/assets/cloud/IMG_7404_la1xel.jpg", category: "Training", alt: "Training 9" }
];

const filters = ["All", "Team", "Training", "farm", "Products"];

export default function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredImages = activeFilter === "All" 
    ? galleryImages 
    : galleryImages.filter(img => img.category === activeFilter);

  return (
    <div className="gallery-page-wrapper">
      <div className="container">
        
        {/* ==========================================================================
             HERO SPLIT CARD
             ========================================================================== */}
        <section className="gallery-hero-section">
          <div className="gallery-hero-card">
            <div className="gallery-hero-content">
              <span className="badge">Our Stories</span>
              <h1>Photo Gallery</h1>
              <p>Captured moments from our farms, training sessions, and honey yields across rural Ghana.</p>
            </div>
            <div className="gallery-hero-image">
              <img 
                src="/assets/cloud/445793810_1790913704731859_8021975782237172503_n_yiqtkk.jpg" 
                alt="Beekeeping Gallery Hero" 
              />
            </div>
          </div>
        </section>

        {/* ==========================================================================
             FILTERS
             ========================================================================== */}
        <section className="gallery-filters-section">
          <div className="gallery-filters">
            {filters.map(filter => (
              <button 
                key={filter}
                className={`filter-btn ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        {/* ==========================================================================
             MASONRY GRID
             ========================================================================== */}
        <section className="gallery-masonry-section">
          <div className="gallery-masonry">
            {filteredImages.map((img) => (
              <div key={img.id} className="gallery-item">
                <img src={img.src} alt={img.alt} loading="lazy" />
                <div className="gallery-item-overlay">
                  <span className="gallery-item-category">{img.category}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
