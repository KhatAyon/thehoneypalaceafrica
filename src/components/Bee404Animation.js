'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Minimalist 2D flat-vector 404 animation for The Honey Palace Africa.
 *
 * Brand palette strictly: #FFA200, #D07B00, #000000 on pure #FFFFFF.
 * Exact 16:9 landscape viewBox (960 x 540), zero shadows/gradients/clutter.
 *
 * Timeline:
 *   0.0s – 1.0s : Bee enters from the left to start of first "4"
 *   1.0s – 3.0s : Bee traces first "4" (dotted trail stays visible)
 *   3.0s – 5.0s : Bee traces "0" (dotted trail stays visible)
 *   5.0s – 7.0s : Bee traces final "4" (dotted trail stays visible)
 *   7.0s – 8.0s : Bee flies above the completed "404"
 *   8.0s+       : Bee gently hovers side-to-side above "404" with flapping wings
 */

const PATH_ENTRY = 'M -45 270 C 75 230 185 415 315 410';
const PATH_FOUR_1 = 'M 315 410 L 315 200 L 210 342 L 352 342';
const PATH_HOP_1 = 'M 352 342 Q 408 405 480 410';
const PATH_ZERO =
  'M 480 410 C 430 410 415 372 415 305 C 415 238 430 200 480 200 C 530 200 545 238 545 305 C 545 372 530 410 480 410';
const PATH_HOP_2 = 'M 480 410 Q 598 432 715 410';
const PATH_FOUR_2 = 'M 715 410 L 715 200 L 610 342 L 752 342';
const PATH_ASCENT = 'M 752 342 C 792 242 668 112 480 118';

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export default function Bee404Animation() {
  const entryRef = useRef(null);
  const four1Ref = useRef(null);
  const hop1Ref = useRef(null);
  const zeroRef = useRef(null);
  const hop2Ref = useRef(null);
  const four2Ref = useRef(null);
  const ascentRef = useRef(null);

  const maskFour1Ref = useRef(null);
  const maskZeroRef = useRef(null);
  const maskFour2Ref = useRef(null);

  const beeGroupRef = useRef(null);
  const beeFlipRef = useRef(null);
  const wingBackRef = useRef(null);
  const wingFrontRef = useRef(null);

  useEffect(() => {
    const entryEl = entryRef.current;
    const four1El = four1Ref.current;
    const hop1El = hop1Ref.current;
    const zeroEl = zeroRef.current;
    const hop2El = hop2Ref.current;
    const four2El = four2Ref.current;
    const ascentEl = ascentRef.current;

    const mFour1 = maskFour1Ref.current;
    const mZero = maskZeroRef.current;
    const mFour2 = maskFour2Ref.current;

    const beeGroup = beeGroupRef.current;
    const beeFlip = beeFlipRef.current;
    const wingBack = wingBackRef.current;
    const wingFront = wingFrontRef.current;

    if (
      !entryEl || !four1El || !hop1El || !zeroEl || !hop2El || !four2El || !ascentEl ||
      !mFour1 || !mZero || !mFour2 || !beeGroup || !beeFlip || !wingBack || !wingFront
    ) {
      return;
    }

    const lenEntry = entryEl.getTotalLength();
    const lenFour1 = four1El.getTotalLength();
    const lenHop1 = hop1El.getTotalLength();
    const lenZero = zeroEl.getTotalLength();
    const lenHop2 = hop2El.getTotalLength();
    const lenFour2 = four2El.getTotalLength();
    const lenAscent = ascentEl.getTotalLength();

    // Initialize reveal masks completely hidden
    mFour1.style.strokeDasharray = `${lenFour1}`;
    mFour1.style.strokeDashoffset = `${lenFour1}`;
    mZero.style.strokeDasharray = `${lenZero}`;
    mZero.style.strokeDashoffset = `${lenZero}`;
    mFour2.style.strokeDasharray = `${lenFour2}`;
    mFour2.style.strokeDashoffset = `${lenFour2}`;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      mFour1.style.strokeDashoffset = '0';
      mZero.style.strokeDashoffset = '0';
      mFour2.style.strokeDashoffset = '0';
      beeGroup.setAttribute('transform', 'translate(480, 118)');
      beeFlip.setAttribute('transform', 'scale(1, 1) rotate(0)');
      return;
    }

    let rafId = 0;
    let startTime = null;
    let facing = 1; // 1 = right, -1 = left

    function samplePath(el, totalLen, progress) {
      const clamped = Math.max(0, Math.min(1, progress));
      const dist = clamped * totalLen;
      const pt = el.getPointAtLength(dist);
      const ahead = el.getPointAtLength(Math.min(totalLen, dist + 2));
      const behind = el.getPointAtLength(Math.max(0, dist - 2));
      return {
        x: pt.x,
        y: pt.y,
        dx: ahead.x - behind.x,
        dy: ahead.y - behind.y,
      };
    }

    function setBeePose(x, y, dx, dy, elapsedSec) {
      if (Math.abs(dx) > 0.15) {
        facing = dx >= 0 ? 1 : -1;
      }
      // Subtle natural pitch angle without flipping upside down
      const horiz = Math.max(Math.abs(dx), 1.5);
      const rawAngle = (Math.atan2(dy, horiz) * 180) / Math.PI;
      const clampedPitch = Math.max(-22, Math.min(22, rawAngle * 0.55));

      beeGroup.setAttribute('transform', `translate(${x.toFixed(2)}, ${y.toFixed(2)})`);
      beeFlip.setAttribute(
        'transform',
        `scale(${facing}, 1) rotate(${clampedPitch.toFixed(2)})`
      );

      // Gentle continuous wing flapping
      const flapFront = Math.sin(elapsedSec * 34) * 22;
      const flapBack = Math.sin(elapsedSec * 34 + 0.5) * 20;
      wingFront.setAttribute('transform', `rotate(${(-24 + flapFront).toFixed(2)} -5 -9)`);
      wingBack.setAttribute('transform', `rotate(${(18 - flapBack).toFixed(2)} 3 -9)`);
    }

    function tick(now) {
      if (startTime === null) startTime = now;
      const t = (now - startTime) / 1000;

      if (t < 1.0) {
        // 0–1s: Enter frame from the left
        const p = easeOutCubic(t / 1.0);
        const s = samplePath(entryEl, lenEntry, p);
        setBeePose(s.x, s.y, s.dx, s.dy, t);
      } else if (t < 2.8) {
        // 1.0–2.8s: Trace first "4"
        const p = easeInOutQuad((t - 1.0) / 1.8);
        const s = samplePath(four1El, lenFour1, p);
        mFour1.style.strokeDashoffset = `${(lenFour1 * (1 - p)).toFixed(2)}`;
        setBeePose(s.x, s.y, s.dx, s.dy, t);
      } else if (t < 3.0) {
        // 2.8–3.0s: Smooth transition to "0"
        mFour1.style.strokeDashoffset = '0';
        const p = easeInOutQuad((t - 2.8) / 0.2);
        const s = samplePath(hop1El, lenHop1, p);
        setBeePose(s.x, s.y, s.dx, s.dy, t);
      } else if (t < 4.8) {
        // 3.0–4.8s: Trace "0"
        mFour1.style.strokeDashoffset = '0';
        const p = easeInOutQuad((t - 3.0) / 1.8);
        const s = samplePath(zeroEl, lenZero, p);
        mZero.style.strokeDashoffset = `${(lenZero * (1 - p)).toFixed(2)}`;
        setBeePose(s.x, s.y, s.dx, s.dy, t);
      } else if (t < 5.0) {
        // 4.8–5.0s: Smooth transition to final "4"
        mFour1.style.strokeDashoffset = '0';
        mZero.style.strokeDashoffset = '0';
        const p = easeInOutQuad((t - 4.8) / 0.2);
        const s = samplePath(hop2El, lenHop2, p);
        setBeePose(s.x, s.y, s.dx, s.dy, t);
      } else if (t < 7.0) {
        // 5.0–7.0s: Trace final "4"
        mFour1.style.strokeDashoffset = '0';
        mZero.style.strokeDashoffset = '0';
        const p = easeInOutQuad((t - 5.0) / 2.0);
        const s = samplePath(four2El, lenFour2, p);
        mFour2.style.strokeDashoffset = `${(lenFour2 * (1 - p)).toFixed(2)}`;
        setBeePose(s.x, s.y, s.dx, s.dy, t);
      } else if (t < 8.0) {
        // 7.0–8.0s: Fly smoothly above the completed 404
        mFour1.style.strokeDashoffset = '0';
        mZero.style.strokeDashoffset = '0';
        mFour2.style.strokeDashoffset = '0';
        const p = easeInOutQuad((t - 7.0) / 1.0);
        const s = samplePath(ascentEl, lenAscent, p);
        setBeePose(s.x, s.y, s.dx, s.dy, t);
      } else {
        // 8.0s+: Gently hover & move playfully side-to-side above 404 forever
        mFour1.style.strokeDashoffset = '0';
        mZero.style.strokeDashoffset = '0';
        mFour2.style.strokeDashoffset = '0';

        const h = t - 8.0;
        const x = 480 + Math.sin(h * 1.45) * 56;
        const y = 118 + Math.sin(h * 2.9) * 10;
        const dx = Math.cos(h * 1.45) * 56 * 1.45;
        const dy = Math.cos(h * 2.9) * 10 * 2.9;
        setBeePose(x, y, dx, dy, t);
      }

      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <svg
      viewBox="0 0 960 540"
      width="100%"
      role="img"
      aria-label="Animated honeybee tracing 404 in a golden-orange dotted flight trail"
      style={{
        display: 'block',
        width: '100%',
        maxWidth: '880px',
        aspectRatio: '16 / 9',
        backgroundColor: '#FFFFFF',
        overflow: 'visible',
      }}
    >
      <defs>
        {/* Stationary-dot progressive reveal masks (zero sliding dots) */}
        <mask id="thp-mask-four-1" maskUnits="userSpaceOnUse">
          <rect x="0" y="0" width="960" height="540" fill="#000000" />
          <path
            ref={maskFour1Ref}
            d={PATH_FOUR_1}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>

        <mask id="thp-mask-zero" maskUnits="userSpaceOnUse">
          <rect x="0" y="0" width="960" height="540" fill="#000000" />
          <path
            ref={maskZeroRef}
            d={PATH_ZERO}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>

        <mask id="thp-mask-four-2" maskUnits="userSpaceOnUse">
          <rect x="0" y="0" width="960" height="540" fill="#000000" />
          <path
            ref={maskFour2Ref}
            d={PATH_FOUR_2}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>

        <clipPath id="thp-bee-body-clip">
          <ellipse cx="-2" cy="1" rx="18" ry="12.5" />
        </clipPath>
      </defs>

      {/* Pure white background */}
      <rect x="0" y="0" width="960" height="540" fill="#FFFFFF" />

      {/* Invisible geometry paths used for exact bee flight sampling */}
      <g fill="none" stroke="none">
        <path ref={entryRef} d={PATH_ENTRY} />
        <path ref={four1Ref} d={PATH_FOUR_1} />
        <path ref={hop1Ref} d={PATH_HOP_1} />
        <path ref={zeroRef} d={PATH_ZERO} />
        <path ref={hop2Ref} d={PATH_HOP_2} />
        <path ref={four2Ref} d={PATH_FOUR_2} />
        <path ref={ascentRef} d={PATH_ASCENT} />
      </g>

      {/* Golden-orange rounded, mathematically uniform dotted flight trails forming "404" */}
      <g
        fill="none"
        stroke="#FFA200"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d={PATH_FOUR_1}
          pathLength="100"
          strokeDasharray="0.01 3.3333"
          mask="url(#thp-mask-four-1)"
        />
        <path
          d={PATH_ZERO}
          pathLength="100"
          strokeDasharray="0.01 3.3333"
          mask="url(#thp-mask-zero)"
        />
        <path
          d={PATH_FOUR_2}
          pathLength="100"
          strokeDasharray="0.01 3.3333"
          mask="url(#thp-mask-four-2)"
        />
      </g>

      {/* Flat minimalist 2D vector honeybee (Brand colors only: #FFA200, #D07B00, #000000, #FFFFFF) */}
      <g ref={beeGroupRef} transform="translate(-45, 270)">
        <g ref={beeFlipRef}>
          <g transform="scale(1.12)">
            {/* Back wing */}
            <g ref={wingBackRef} transform="rotate(18 3 -9)">
              <ellipse
                cx="3"
                cy="-18"
                rx="6.8"
                ry="11.5"
                fill="#FFFFFF"
                stroke="#D07B00"
                strokeWidth="2.2"
              />
            </g>

            {/* Front wing */}
            <g ref={wingFrontRef} transform="rotate(-24 -5 -9)">
              <ellipse
                cx="-5"
                cy="-18"
                rx="7.5"
                ry="12.5"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="2.2"
              />
            </g>

          {/* Tiny stinger */}
          <path d="M -19 0 L -25 2 L -19 4 Z" fill="#000000" />

          {/* Rounded bee body */}
          <ellipse
            cx="-2"
            cy="1"
            rx="18"
            ry="12.5"
            fill="#FFA200"
          />

          {/* Clipped rear accent + crisp black stripes inside exact body silhouette */}
          <g clipPath="url(#thp-bee-body-clip)">
            <rect x="-22" y="-14" width="11" height="30" fill="#D07B00" />
            <rect x="-12" y="-14" width="4.4" height="30" fill="#000000" />
            <rect x="-3.5" y="-14" width="4.4" height="30" fill="#000000" />
          </g>

          {/* Crisp flat vector outline */}
          <ellipse
            cx="-2"
            cy="1"
            rx="18"
            ry="12.5"
            fill="none"
            stroke="#000000"
            strokeWidth="2.4"
          />

          {/* Friendly eye */}
          <circle cx="9.5" cy="-1.5" r="2.3" fill="#000000" />

          {/* Tiny friendly smile */}
          <path
            d="M 8.5 3.5 Q 11 5.5 13 3.5"
            fill="none"
            stroke="#000000"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Minimalist antennae */}
          <path
            d="M 11 -9.5 Q 16 -17 20 -15"
            fill="none"
            stroke="#000000"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="20.5" cy="-15" r="1.8" fill="#000000" />

          <path
            d="M 7.5 -10.5 Q 11 -18.5 15 -18"
            fill="none"
            stroke="#000000"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="15.5" cy="-18" r="1.8" fill="#000000" />
          </g>
        </g>
      </g>
    </svg>
  );
}
