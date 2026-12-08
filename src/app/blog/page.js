'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function BlogNewsPage() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('Blogs');
  const [searchQuery, setSearchQuery] = useState('');
  const [allArticles, setAllArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const filters = ['Blogs', 'News'];

  // Handle tab routing from navigation query (e.g. /blog?tab=news)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab === 'news' || tab === 'News') {
        setActiveFilter('News');
      } else if (tab === 'blogs' || tab === 'Blogs') {
        setActiveFilter('Blogs');
      }
    }
  }, []);

  // Fetch dynamic articles from API (connected to Firestore)
  useEffect(() => {
    async function loadArticles() {
      try {
        const res = await fetch('/api/articles');
        const data = await res.json();
        if (data.success && Array.isArray(data.articles)) {
          setAllArticles(data.articles);
        }
      } catch (err) {
        console.error('Failed to load dynamic articles:', err);
      } finally {
        setLoading(false);
      }
    }
    loadArticles();
  }, []);

  // Filter articles by active tab
  const currentType = activeFilter === 'News' ? 'news' : 'blog';
  const filteredByType = allArticles.filter(a => (a.type || 'blog') === currentType);

  // Derive layout sections: Featured Hero, Top Picks, Stack
  const featuredLarge = filteredByType.find(a => a.isFeatured) || filteredByType[0] || null;
  const otherStories = filteredByType.filter(a => a !== featuredLarge);
  const topPicks = otherStories.slice(0, 3).length > 0 ? otherStories.slice(0, 3) : filteredByType.slice(0, 3);
  const featuredList = otherStories.slice(3, 5);
  const featuredWide = otherStories[5] || null;

  // Search filter
  const displayedTopPicks = topPicks.filter(post => {
    const title = post.title || '';
    const sub = post.subtitle || '';
    return title.toLowerCase().includes(searchQuery.toLowerCase()) || 
           sub.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleCardClick = (post) => {
    if (activeFilter === 'News' && post.link) {
      window.open(post.link, '_blank');
    } else {
      router.push(`/blog/${post.slug || post.id}`);
    }
  };

  return (
    <div className="pixel-blog-page">
      
      {/* ==========================================================================
           HERO SECTION
           ========================================================================== */}
      <section className="pixel-hero">
        <div className="container text-center">
          <h1>Insights and Inspiration,<br />Explore Our {activeFilter}</h1>
          <p className="pixel-hero-sub">
            {activeFilter === 'Blogs' 
              ? 'Discover the therapeutic art of beekeeping, raw single-origin honey varieties, and healthy recipes from The Honey Palace.' 
              : 'Read the latest press releases, rural outgrower partnerships, and community milestones across Ghana.'}
          </p>
          
          <div className="pixel-controls-row">
            <div className="pixel-filter-pills">
              {filters.map(f => (
                <button 
                  key={f} 
                  className={`pixel-filter-pill ${activeFilter === f ? 'active' : ''}`}
                  onClick={() => {
                    setActiveFilter(f);
                    setSearchQuery('');
                  }}
                >
                  {f}
                </button>
              ))}
              <Link 
                href="/faqs" 
                className="pixel-filter-pill faq-capsule"
                style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  textDecoration: 'none', 
                  backgroundColor: 'rgba(255, 162, 0, 0.08)', 
                  color: 'var(--clr-gold)', 
                  border: '1px solid rgba(255, 162, 0, 0.25)',
                  fontWeight: 600
                }}
              >
                FAQs <i className="fas fa-arrow-right" style={{ fontSize: '0.8rem', opacity: 0.8 }}></i>
              </Link>
            </div>

            <div className="pixel-search-wrapper">
              <input 
                type="text" 
                placeholder={`Search ${activeFilter.toLowerCase()}...`} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <i className="fas fa-search"></i>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================================
           TOP PICKS SECTION
           ========================================================================== */}
      <section className="pixel-section">
        <div className="container">
          <div className="pixel-grid-3">
            {displayedTopPicks.length > 0 ? displayedTopPicks.map(post => (
              <div 
                className="pixel-card" 
                key={post.id}
                onClick={() => handleCardClick(post)}
                style={{ cursor: 'pointer' }}
              >
                <div 
                  className="pixel-card-img" 
                  style={{ 
                    backgroundImage: `url(${post.imageUrl || 'https://images.unsplash.com/photo-1587049352851-8d4e89134a4c?auto=format&fit=crop&w=800&q=80'})` 
                  }}
                >
                  <div className="pixel-card-badge">
                    {post.category || activeFilter} <i className="fas fa-arrow-right"></i>
                  </div>
                </div>
                <div className="pixel-card-body">
                  <h3>{post.title}</h3>
                  <p>{post.subtitle}</p>
                </div>
                <div className="pixel-card-footer">
                  <div className="pixel-author">
                    {post.avatar ? (
                      <img src={post.avatar} alt={post.author} />
                    ) : (
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#b45309', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px', marginRight: '8px' }}>
                        {post.author ? post.author.charAt(0).toUpperCase() : 'H'}
                      </div>
                    )}
                    <span>{post.author || 'The Honey Palace'}</span>
                  </div>
                  <span className="pixel-read-time">{post.readTime || '4 Min Read'}</span>
                </div>
              </div>
            )) : (
              <p style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
                {loading ? 'Loading stories...' : `No ${activeFilter.toLowerCase()} found matching "${searchQuery}".`}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ==========================================================================
           FEATURED SECTION
           ========================================================================== */}
      {featuredLarge && (
        <section className="pixel-section" style={{ paddingBottom: '120px' }}>
          <div className="container">
            
            <div className="pixel-featured-header">
              <div className="pixel-badge"><i className="far fa-star"></i> Featured {activeFilter}</div>
              <h2>Dive into Our Top {activeFilter}</h2>
              <p>Explore our curated selection of top {activeFilter.toLowerCase()}, offering expert insights into raw Ghanaian honey, sustainability, and apiculture.</p>
            </div>

            <div className="pixel-featured-layout">
              
              {/* Left Large Feature */}
              <div 
                className="pixel-large-card"
                onClick={() => handleCardClick(featuredLarge)}
                style={{ cursor: 'pointer' }}
              >
                <div className="pixel-large-body">
                  <h3>{featuredLarge.title}</h3>
                  <p>{featuredLarge.subtitle}</p>
                </div>
                <div 
                  className="pixel-large-img" 
                  style={{ 
                    backgroundImage: `url(${featuredLarge.imageUrl || 'https://images.unsplash.com/photo-1587049352851-8d4e89134a4c?auto=format&fit=crop&w=1200&q=80'})` 
                  }}
                />
                <div className="pixel-card-footer">
                  <div className="pixel-author">
                    {featuredLarge.avatar ? (
                      <img src={featuredLarge.avatar} alt={featuredLarge.author} />
                    ) : (
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#b45309', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px', marginRight: '8px' }}>
                        {featuredLarge.author ? featuredLarge.author.charAt(0).toUpperCase() : 'H'}
                      </div>
                    )}
                    <span>{featuredLarge.author || 'The Honey Palace'}</span>
                  </div>
                  <div className="pixel-meta-right">
                    <span>{featuredLarge.category || 'Featured'}</span>
                    <span className="pixel-read-time">{featuredLarge.readTime || '5 Min Read'}</span>
                  </div>
                </div>
              </div>

              {/* Right Side Stack */}
              <div className="pixel-featured-stack">
                
                {/* List Items */}
                {featuredList.map(post => (
                  <div 
                    className="pixel-list-card" 
                    key={post.id}
                    onClick={() => handleCardClick(post)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div 
                      className="pixel-list-img" 
                      style={{ 
                        backgroundImage: `url(${post.imageUrl || 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=600&q=80'})` 
                      }}
                    >
                      <div className="pixel-list-time">{(post.readTime || '4 min').split(' ')[0]}</div>
                    </div>
                    <div className="pixel-list-content">
                      <div className="pixel-list-meta">
                        <span>{post.category || 'Story'}</span>
                        <span className="pixel-read-time">{post.readTime || '4 Min Read'}</span>
                      </div>
                      <h4>{post.title}</h4>
                    </div>
                    <div className="pixel-list-arrow">
                      <i className="fas fa-arrow-right"></i>
                    </div>
                  </div>
                ))}

                {/* Wide Card */}
                {featuredWide ? (
                  <div 
                    className="pixel-wide-card"
                    onClick={() => handleCardClick(featuredWide)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div 
                      className="pixel-wide-img" 
                      style={{ 
                        backgroundImage: `url(${featuredWide.imageUrl || 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=800&q=80'})` 
                      }}
                    />
                    <div className="pixel-wide-body">
                      <div className="pixel-wide-content">
                        <div className="pixel-list-meta">
                          <span>{featuredWide.category || 'Highlight'}</span>
                          <span className="pixel-read-time">{featuredWide.readTime || '4 Min Read'}</span>
                        </div>
                        <h4>{featuredWide.title}</h4>
                        <p>{featuredWide.subtitle}</p>
                      </div>
                      <div className="pixel-wide-arrow">
                        <i className="fas fa-arrow-up-right-from-square"></i>
                      </div>
                    </div>
                  </div>
                ) : null}

              </div>
            </div>

          </div>
        </section>
      )}

    </div>
  );
}
