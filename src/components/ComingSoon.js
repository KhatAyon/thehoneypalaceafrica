'use client';

import React, { useState, useEffect } from 'react';

// Sub-component for individual mechanical 3D flip digits
function FlipDigit({ value }) {
  const [current, setCurrent] = useState(value);
  const [next, setNext] = useState(value);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (value !== current) {
      setNext(value);
      setFlipping(true);
      
      const timer = setTimeout(() => {
        setCurrent(value);
        setFlipping(false);
      }, 550); // match transition duration (0.55s)
      
      return () => clearTimeout(timer);
    }
  }, [value, current]);

  return (
    <div className={`flip-digit-card ${flipping ? 'flipping' : ''}`}>
      {/* Static Top Half (shows incoming next value) */}
      <div className="card-half top next">
        <div className="digit-inner">
          <span>{next}</span>
        </div>
      </div>
      
      {/* Static Bottom Half (shows current old value) */}
      <div className="card-half bottom current">
        <div className="digit-inner">
          <span>{current}</span>
        </div>
      </div>
      
      {/* Animated 3D Flipper */}
      <div className="flipper">
        <div className="flipper-face front">
          <div className="digit-inner">
            <span>{current}</span>
          </div>
        </div>
        <div className="flipper-face back">
          <div className="digit-inner">
            <span>{next}</span>
          </div>
        </div>
      </div>

      <div className="flip-card-divider" />
      <div className="flip-card-hinge left" />
      <div className="flip-card-hinge right" />
    </div>
  );
}

export default function ComingSoon() {
  const oldSiteUrl = 'https://wp.thehoneypalaceafrica.com/';
  const targetDate = new Date('2026-08-01T08:00:00Z'); // Thursday 8:00 AM UTC/GMT

  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: '00',
    hours: '00',
    minutes: '00',
    seconds: '00'
  });

  useEffect(() => {
    setMounted(true);

    const calculateTimeLeft = () => {
      const difference = +targetDate - +new Date();
      if (difference <= 0) {
        if (typeof window !== 'undefined') {
          // Clear interval and trigger reload to fetch live layout
          window.location.reload();
        }
        return { days: '00', hours: '00', minutes: '00', seconds: '00' };
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      return {
        days: days.toString().padStart(2, '0'),
        hours: hours.toString().padStart(2, '0'),
        minutes: minutes.toString().padStart(2, '0'),
        seconds: seconds.toString().padStart(2, '0')
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="coming-soon-container">
      {/* Background Video */}
      <div className="hero-video-container">
        <video 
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
      <div className="hero-overlay" style={{ background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.92) 100%)' }} />

      {/* Content Container */}
      <div className="coming-soon-content">
        {/* Official Brand Logo */}
        <img
          src="/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png"
          alt="The Honey Palace Logo"
          className="coming-soon-brand-logo"
        />

        <h1 className="coming-soon-title">
          New Website <br />
          <span className="gold-text">Coming Soon</span>
        </h1>

        <p className="coming-soon-subtitle">
          We are currently moving our services to this brand-new platform. Stay tuned for a sweeter experience!
        </p>

        {/* Flip Clock Countdown */}
        {mounted && (
          <div className="flip-clock">
            <div className="flip-card-wrapper">
              <FlipDigit value={timeLeft.days} />
              <span className="flip-card-label">Days</span>
            </div>
            <div className="flip-card-wrapper">
              <FlipDigit value={timeLeft.hours} />
              <span className="flip-card-label">Hours</span>
            </div>
            <div className="flip-card-wrapper">
              <FlipDigit value={timeLeft.minutes} />
              <span className="flip-card-label">Minutes</span>
            </div>
            <div className="flip-card-wrapper">
              <FlipDigit value={timeLeft.seconds} />
              <span className="flip-card-label">Seconds</span>
            </div>
          </div>
        )}

        {/* Call to Action Link */}
        <a 
          href={oldSiteUrl}
          className="legacy-btn"
        >
          visit our current website <i className="fas fa-arrow-right-to-bracket" style={{ fontSize: '11px' }}></i>
        </a>
      </div>

      {/* Styling for coming soon view */}
      <style>{`
        .coming-soon-container {
          min-height: 100vh;
          width: 100vw;
          display: flex;
          align-items: center;
          justifyContent: center;
          position: relative;
          overflow: hidden;
          font-family: 'Poppins', sans-serif;
          color: #ffffff;
          padding: 40px 20px;
          box-sizing: border-box;
        }

        .coming-soon-content {
          position: relative;
          z-index: 10;
          max-width: 750px;
          width: 100%;
          text-align: center !important;
          display: flex;
          flex-direction: column;
          align-items: center;
          justifyContent: center;
          margin: 0 auto !important;
        }

        .coming-soon-brand-logo {
          width: 210px;
          height: auto;
          margin-bottom: 32px;
          filter: drop-shadow(0 4px 15px rgba(0,0,0,0.5));
          display: block;
        }

        .coming-soon-title {
          font-size: clamp(36px, 5vw, 58px);
          font-weight: 800;
          font-family: 'Syne', sans-serif;
          text-transform: uppercase;
          letter-spacing: 2px;
          line-height: 1.1;
          margin: 0 auto 24px auto !important;
          color: #ffffff;
          text-align: center !important;
        }

        .gold-text {
          color: #d07b00;
          background: linear-gradient(135deg, #ffa200 0%, #ad6400 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .coming-soon-subtitle {
          font-size: clamp(15px, 1.5vw, 18px);
          line-height: 1.65;
          color: rgba(255, 255, 255, 0.78);
          max-width: 580px;
          margin: 0 auto 48px auto !important;
          text-align: center !important;
        }

        /* Flip Clock CSS */
        .flip-clock {
          display: flex;
          gap: 22px;
          margin: 0 auto 52px auto !important;
          justify-content: center;
          flex-wrap: wrap;
          width: 100%;
        }

        .flip-card-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        /* Individual mechanical split digit card styling */
        .flip-digit-card {
          position: relative;
          width: 124px;
          height: 102px;
          border-radius: 14px;
          background-color: #ffffff;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
          perspective: 350px;
        }

        .card-half {
          position: absolute;
          left: 0;
          width: 100%;
          height: 51px;
          overflow: hidden;
          background-color: #ffffff;
          backface-visibility: hidden;
        }

        .card-half.top {
          top: 0;
          border-top-left-radius: 14px;
          border-top-right-radius: 14px;
          border-bottom: 0.5px solid rgba(0, 0, 0, 0.12);
        }

        .card-half.bottom {
          bottom: 0;
          border-bottom-left-radius: 14px;
          border-bottom-right-radius: 14px;
          border-top: 0.5px solid rgba(0, 0, 0, 0.12);
        }

        .digit-inner {
          position: absolute;
          left: 0;
          width: 100%;
          height: 102px;
          display: flex;
          align-items: center;
          justifyContent: center;
        }

        .card-half.top .digit-inner {
          top: 0;
        }

        .card-half.bottom .digit-inner {
          bottom: 0;
        }

        .digit-inner span {
          font-size: 52px;
          font-weight: 800;
          color: #000000;
          font-family: 'Poppins', sans-serif;
          letter-spacing: 0px;
          line-height: 102px;
          display: block;
          text-align: center;
          width: 100%;
        }

        /* Flipper 3D Engine */
        .flipper {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          z-index: 3;
          pointer-events: none;
        }

        .flipper-face {
          position: absolute;
          left: 0;
          width: 100%;
          height: 51px;
          overflow: hidden;
          backface-visibility: hidden;
          background-color: #ffffff;
        }

        .flipper-face.front {
          top: 0;
          border-top-left-radius: 14px;
          border-top-right-radius: 14px;
          transform-origin: bottom center;
          border-bottom: 0.5px solid rgba(0, 0, 0, 0.12);
        }

        .flipper-face.front .digit-inner {
          top: 0;
        }

        .flipper-face.back {
          bottom: 0;
          border-bottom-left-radius: 14px;
          border-bottom-right-radius: 14px;
          transform-origin: top center;
          transform: rotateX(180deg);
          border-top: 0.5px solid rgba(0, 0, 0, 0.12);
        }

        .flipper-face.back .digit-inner {
          bottom: 0;
        }

        /* 3D Mechanical Flip keyframes triggered on flipping state */
        .flip-digit-card.flipping .flipper-face.front {
          animation: flipTopCard 0.55s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .flip-digit-card.flipping .flipper-face.back {
          animation: flipBottomCard 0.55s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        @keyframes flipTopCard {
          0% {
            transform: rotateX(0deg);
          }
          100% {
            transform: rotateX(-180deg);
          }
        }

        @keyframes flipBottomCard {
          0% {
            transform: rotateX(180deg);
          }
          100% {
            transform: rotateX(0deg);
          }
        }

        /* Divider & Hinges */
        .flip-card-divider {
          position: absolute;
          top: 50%;
          left: 0;
          width: 100%;
          height: 1.5px;
          background-color: rgba(0, 0, 0, 0.18);
          z-index: 5;
        }

        .flip-card-hinge {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 4px;
          height: 8px;
          background-color: #e8e8e8;
          border-radius: 2px;
          z-index: 6;
          border: 1px solid rgba(0, 0, 0, 0.08);
        }

        .flip-card-hinge.left {
          left: 1px;
        }

        .flip-card-hinge.right {
          right: 1px;
        }

        .flip-card-label {
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: #ffa200;
        }

        /* Button Styling */
        .legacy-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: #000000;
          color: #ffffff;
          border: 2px solid transparent;
          background: 
            linear-gradient(#000000, #000000) padding-box,
            linear-gradient(135deg, #ffa200, #d07b00) border-box !important;
          padding: 18px 40px;
          border-radius: 50px;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          text-transform: uppercase;
          letter-spacing: 1px;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
        }

        .legacy-btn:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 12px 25px rgba(255, 162, 0, 0.35) !important;
        }

        @media (max-width: 480px) {
          .flip-digit-card {
            width: 96px;
            height: 78px;
          }
          .card-half {
            height: 39px;
          }
          .digit-inner {
            height: 78px;
          }
          .digit-inner span {
            font-size: 38px;
            line-height: 78px;
          }
          .flipper-face {
            height: 39px;
          }
          .flipper-face.back {
            transform: rotateX(180deg);
          }
          .flip-clock {
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
}
