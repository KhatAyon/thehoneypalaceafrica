'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './video_slideshow.css';

// Fallback / default YouTube videos from The Honey Palace channel
const FALLBACK_VIDEOS = [
  {
    id: 'jBRypvySw7k',
    category: 'Community Training',
    title: 'Tokali Training video',
    description: 'Empowering local communities in Tokali through hands-on apiculture training, hive management, and ethical honey harvesting.',
    thumbnail: 'https://i.ytimg.com/vi/jBRypvySw7k/hqdefault.jpg'
  },
  {
    id: 'EoB6KijFmJc',
    category: 'Wa West Training',
    title: 'Kong( Wa West ) Training',
    description: 'Community capacity building and smart agricultural beekeeping deployment in Kong, Wa West district.',
    thumbnail: 'https://i.ytimg.com/vi/EoB6KijFmJc/hqdefault.jpg'
  },
  {
    id: '_6oaWMZV1tY',
    category: 'Domawa Project',
    title: 'Domawa Training video',
    description: 'Domawa beekeeping and forest ecosystem conservation initiative with local honey producers.',
    thumbnail: 'https://i.ytimg.com/vi/_6oaWMZV1tY/hqdefault.jpg'
  }
];

export default function VideoSlideshow() {
  const [videos, setVideos] = useState(FALLBACK_VIDEOS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasStarted, setHasStarted] = useState(false); // Track if user has interacted to enable autoplay

  const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
  const playlistId = process.env.NEXT_PUBLIC_YOUTUBE_PLAYLIST_ID;

  useEffect(() => {
    if (!apiKey || !playlistId) {
      console.log('Using default YouTube video list. (To fetch dynamically, configure NEXT_PUBLIC_YOUTUBE_API_KEY and NEXT_PUBLIC_YOUTUBE_PLAYLIST_ID in .env.local)');
      return;
    }

    async function fetchYouTubeVideos() {
      setIsLoading(true);
      try {
        const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=5&playlistId=${playlistId}&key=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.items && data.items.length > 0) {
          const fetchedVideos = data.items.map(item => {
            const snippet = item.snippet;
            return {
              id: snippet.resourceId.videoId,
              category: 'YouTube Upload',
              title: snippet.title,
              description: snippet.description ? snippet.description.substring(0, 120) + '...' : 'Latest upload from The Honey Palace Africa.'
            };
          });
          setVideos(fetchedVideos);
        }
      } catch (error) {
        console.error('Error fetching videos from YouTube API:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchYouTubeVideos();
  }, [apiKey, playlistId]);

  const activeVideo = videos[activeIndex];

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % videos.length);
    setHasStarted(true);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + videos.length) % videos.length);
    setHasStarted(true);
  };

  const handleCardClick = (index) => {
    if (index !== activeIndex) {
      setActiveIndex(index);
      setHasStarted(true);
    }
  };

  // Math helper for coverflow layout wrap-around
  const getOffset = (index, currentActive, total) => {
    if (total <= 1) return 0;
    let diff = index - currentActive;
    
    while (diff > total / 2) diff -= total;
    while (diff <= -total / 2) diff += total;
    
    return diff;
  };

  return (
    <section className="video-slideshow-section section-padding" data-theme="dark">
      <div className="container">
        
        {/* Centered Section Header */}
        <motion.div
          className="section-header text-center"
          initial={{ opacity: 0, y: 50, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15, margin: "-40px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="section-subtitle">Featured Media</span>
          <h2>The Honey Palace in Action</h2>
          <p>
            Explore our farms, source sessions, and community projects.
          </p>
        </motion.div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '100px 0', color: 'var(--clr-gold)' }}>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '3rem', marginBottom: '20px' }}></i>
            <p>Fetching latest videos from YouTube...</p>
          </div>
        ) : (
          <>
            {/* Carousel track wrapper with arrows */}
            <motion.div
              className="video-carousel-wrapper"
              initial={{ opacity: 0, y: 60, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15, margin: "-40px" }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            >
              
              {/* Prev Button */}
              {videos.length > 1 && (
                <button 
                  className="video-carousel-nav-btn prev" 
                  onClick={handlePrev} 
                  aria-label="Previous video"
                >
                  <i className="fas fa-chevron-left"></i>
                </button>
              )}

              {/* Coverflow 3D Track */}
              <div className="video-carousel-track">
                {videos.map((video, index) => {
                  const diff = getOffset(index, activeIndex, videos.length);
                  const isActive = diff === 0;

                  // Map difference offset to visual attributes (only use 2/-2 if >= 5 videos)
                  let offsetAttr = 'hidden';
                  if (diff === 0) offsetAttr = '0';
                  else if (diff === 1) offsetAttr = '1';
                  else if (diff === -1) offsetAttr = '-1';
                  else if (diff === 2 && videos.length >= 5) offsetAttr = '2';
                  else if (diff === -2 && videos.length >= 5) offsetAttr = '-2';

                  const thumbnailUrl = video.thumbnail || `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;
                  const embedUrl = `https://www.youtube.com/embed/${video.id}?autoplay=${hasStarted ? 1 : 0}&mute=0&rel=0&modestbranding=1&controls=1`;

                  return (
                    <div
                      key={`${video.id}-${index}`}
                      className="video-carousel-card"
                      data-offset={offsetAttr}
                      onClick={() => handleCardClick(index)}
                      style={{ cursor: isActive ? 'default' : 'pointer' }}
                    >
                      {/* Active video gets iframe, non-active gets clickable thumbnail */}
                      {isActive ? (
                        <div className="video-card-iframe-wrapper">
                          <iframe
                            src={embedUrl}
                            title={video.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          ></iframe>
                        </div>
                      ) : (
                        <div 
                          className="video-card-thumbnail-wrapper"
                          onClick={() => handleCardClick(index)}
                        >
                          <img 
                            src={thumbnailUrl} 
                            alt={video.title} 
                            onError={(e) => {
                              e.target.src = `https://img.youtube.com/vi/${video.id}/0.jpg`;
                            }}
                          />
                          <div className="video-card-play-overlay">
                            <div className="video-card-play-btn">
                              <i className="fas fa-play"></i>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Next Button */}
              {videos.length > 1 && (
                <button 
                  className="video-carousel-nav-btn next" 
                  onClick={handleNext} 
                  aria-label="Next video"
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              )}

            </motion.div>

            {/* Dots and Line Indicator at the bottom of the videos */}
            {videos.length > 1 && (
              <div className="video-carousel-dots">
                {videos.map((_, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={index}
                      className={`video-carousel-dot ${isActive ? 'active' : ''}`}
                      onClick={() => handleCardClick(index)}
                      aria-label={`Go to slide ${index + 1}`}
                    ></button>
                  );
                })}
              </div>
            )}

            {/* Video Meta details rendered below the track (centered) */}
            {activeVideo && (
              <div className="video-active-details" key={activeVideo.id}>
                {activeVideo.category && (
                  <span style={{
                    display: 'inline-block',
                    backgroundColor: 'rgba(255, 162, 0, 0.1)',
                    color: '#ffa200',
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    marginBottom: '10px',
                    border: '1px solid rgba(255, 162, 0, 0.2)'
                  }}>
                    {activeVideo.category}
                  </span>
                )}
                <h3 className="video-details-title">{activeVideo.title}</h3>
                <p className="video-details-desc">{activeVideo.description}</p>
              </div>
            )}
          </>
        )}

      </div>
    </section>
  );
}
