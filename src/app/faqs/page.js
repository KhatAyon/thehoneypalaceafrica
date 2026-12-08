'use client';

import React, { useState } from 'react';
import Link from 'next/link';

const faqCategories = [
  {
    category: "About Us & Sourcing",
    items: [
      {
        question: "What is The Honey Palace and where is it located?",
        answer: "The Honey Palace is a leading producer and distributor of bulk and retail honey. Our production house is located at Adenta Frafraha and our beekeeping operations are primarily located in Northern Ghana, with additional bee farms in Somanya and Nkwanta in the Volta region."
      },
      {
        question: "Is The Honey Palace licensed and regulated by any authorities for its honey products?",
        answer: "Yes, we are licensed by the Food and Drugs Authority (FDA), ensuring that our honey products meet the highest quality and safety standards. This certification reflects our commitment to providing you with the finest and most trustworthy honey."
      },
      {
        question: "How does The Honey Palace source its honey products?",
        answer: "We utilise a beekeeping outgrower model, partnering with local beekeepers to set up and expand their bee farms in exchange for the off-take of their honey when harvested. This sustainable approach supports local communities and ensures high-quality honey."
      }
    ]
  },
  {
    category: "Our Honey Products",
    items: [
      {
        question: "What types of honey does The Honey Palace offer?",
        answer: "As a leading and innovative brand, The Honey Palace offers both farmed and wild-sourced honey to cater to different customer preferences. We also provide multi-floral honey, produced from medicinal tree nectars, and mono-floral honey, sourced from single tree nectars such as mango honey, moringa honey, acacia honey, cashew honey, and more."
      },
      {
        question: "Is The Honey Palace's honey organic and free from additives?",
        answer: "Yes, our honey is produced using natural and sustainable practices. We prioritise purity and do not add any artificial additives to our honey products."
      },
      {
        question: "How should I store The Honey Palace honey products for optimal freshness?",
        answer: "To maintain the freshness of our honey, store it in a cool, dry place away from direct sunlight. Honey does not require refrigeration and has a long shelf life. If it crystallises, it's a natural process and doesn't affect its quality."
      }
    ]
  },
  {
    category: "Purchasing & Delivery",
    items: [
      {
        question: "Can I purchase honey in bulk for commercial use?",
        answer: "Absolutely, The Honey Palace offers bulk honey options for commercial and wholesale customers. Please contact us for more information on bulk ordering."
      },
      {
        question: "Is The Honey Palace involved in ethical beekeeping practices?",
        answer: "Yes, The Honey Palace is committed to ethical beekeeping. Our outgrower model supports local beekeepers and encourages responsible bee farming that benefits both the environment and communities."
      },
      {
        question: "Does The Honey Palace offer international shipping for customers outside of Ghana?",
        answer: "Yes, we do offer international shipping for customers located outside of Ghana. We're excited to share our authentic Ghanaian honey with the world."
      }
    ]
  }
];

export default function FaqsPage() {
  const [activeCategory, setActiveCategory] = useState(0);
  const [openIndex, setOpenIndex] = useState(0); 
  const [searchQuery, setSearchQuery] = useState("");

  // Search filter logic
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setOpenIndex(0); // reset open accordion when searching
  };

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // If there is a search query, flatten and filter all FAQs. 
  // Otherwise, just show the active category's items.
  const isSearching = searchQuery.trim().length > 0;
  
  let displayedItems = [];
  if (isSearching) {
    const allItems = faqCategories.flatMap(cat => cat.items);
    displayedItems = allItems.filter(item => 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );
  } else {
    displayedItems = faqCategories[activeCategory].items;
  }

  return (
    <div className="faq-page-wrapper">
      
      {/* ==========================================================================
           HEADER & SEARCH
           ========================================================================== */}
      <section className="faq-header-section">
        <div className="container">

          <h1>Frequently Asked <span>Questions</span></h1>
          
          <div className="faq-search-bar">
            <i className="fas fa-search"></i>
            <input 
              type="text" 
              placeholder="Ask us something you would like to know..." 
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
        </div>
      </section>

      {/* ==========================================================================
           TAB LAYOUT & ACCORDION
           ========================================================================== */}
      <section className="faq-main-content">
        <div className="container">
          <div className="faq-tab-container">
            
            {/* Sidebar Categories */}
            <div className="faq-sidebar-menu">
              {faqCategories.map((cat, index) => (
                <button
                  key={index}
                  className={`faq-sidebar-item ${!isSearching && activeCategory === index ? 'active' : ''}`}
                  onClick={() => {
                    setActiveCategory(index);
                    setSearchQuery(""); // Clear search when clicking a tab manually
                    setOpenIndex(0);
                  }}
                >
                  {cat.category}
                </button>
              ))}
            </div>

            {/* Accordion List */}
            <div className="faq-accordion-list">
              {isSearching && displayedItems.length === 0 ? (
                <div className="faq-empty-state">
                  <i className="fas fa-search" style={{ fontSize: '2rem', marginBottom: '15px', color: '#ddd' }}></i>
                  <h4>No questions found</h4>
                  <p>We couldn't find anything matching "{searchQuery}". Try another keyword.</p>
                </div>
              ) : (
                displayedItems.map((faq, index) => (
                  <div 
                    key={index} 
                    className={`faq-accordion-item ${openIndex === index ? 'active' : ''}`}
                  >
                    <button 
                      className="faq-accordion-header"
                      onClick={() => toggleFaq(index)}
                    >
                      <span>{faq.question}</span>
                      <span className="faq-toggle-icon"></span>
                    </button>
                    <div className="faq-accordion-body">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            
          </div>
        </div>
      </section>

      {/* ==========================================================================
           CTA BANNER
           ========================================================================== */}
      <section>
        <div className="container">
          <div className="faq-cta-banner">
            <div className="faq-cta-content">
              <h2>Let's try our honey now!</h2>
              <p>Experience the pure, organic sweetness of Northern Ghana's finest yields today.</p>
            </div>
            <Link href="/shop" className="btn-cta">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* ==========================================================================
           GOOGLE BUSINESS REVIEWS SECTION (MIGRATED FROM HOME)
           ========================================================================== */}
      <section className="reviews-section section-padding" style={{ backgroundColor: '#ffffff' }} data-theme="light">
        <div className="container">
          <div className="section-header">
            <h2>Transformative Client Experiences</h2>
            <p>Hear from honey lovers and smart agriculture directors supporting our ethical ecosystem.</p>
          </div>
          
          <div className="reviews-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
            {/* Review 1 */}
            <div className="review-card">
              <div className="review-card-content">
                <div className="quote-icon"><i className="fas fa-quote-left"></i></div>
                <p>Impressed by the professionalism and attention to detail.</p>
                <div className="review-author">
                  <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="Guy Hawkins" />
                  <div>
                    <h4>Guy Hawkins</h4>
                    <span>@guyhawkins</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="review-card">
              <div className="review-card-content">
                <div className="quote-icon"><i className="fas fa-quote-left"></i></div>
                <p>A seamless experience from start to finish. Highly recommend!</p>
                <div className="review-author">
                  <img src="https://i.pravatar.cc/150?img=5" alt="Karla Lynn" />
                  <div>
                    <h4>Karla Lynn</h4>
                    <span>@karlalynn98</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="review-card">
              <div className="review-card-content">
                <div className="quote-icon"><i className="fas fa-quote-left"></i></div>
                <p>Reliable and trustworthy. Made my life so much easier!</p>
                <div className="review-author">
                  <img src="https://i.pravatar.cc/150?img=11" alt="Jane Cooper" />
                  <div>
                    <h4>Jane Cooper</h4>
                    <span>@janecooper</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Carousel Dots Placeholder */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '50px' }}>
            <div style={{ width: '24px', height: '4px', backgroundColor: '#111', borderRadius: '2px' }}></div>
            <div style={{ width: '12px', height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px' }}></div>
            <div style={{ width: '12px', height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px' }}></div>
          </div>
        </div>
      </section>

    </div>
  );
}
