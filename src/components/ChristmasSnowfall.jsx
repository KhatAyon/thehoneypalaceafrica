'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const PROMO_END_MS = new Date('2026-12-31T23:59:59Z').getTime();
const EXCLUDED_ROUTES = ['/checkout', '/receipt', '/order'];

function drawCrystal(ctx, x, y, radius, rotation, alpha, strokeColor, shadowColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(1, radius * 0.16);
  ctx.lineCap = 'round';
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = 4;

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    // Small crystalline side branches
    const branchY = -radius * 0.58;
    const branchLen = radius * 0.3;
    ctx.moveTo(0, branchY);
    ctx.lineTo(-branchLen * 0.7, branchY - branchLen * 0.65);
    ctx.moveTo(0, branchY);
    ctx.lineTo(branchLen * 0.7, branchY - branchLen * 0.65);
    ctx.stroke();
  }

  ctx.restore();
}

function drawOrb(ctx, x, y, radius, alpha, isGold) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = isGold ? 'rgba(208, 123, 0, 0.35)' : 'rgba(100, 116, 139, 0.35)';
  ctx.shadowBlur = 5;

  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  if (isGold) {
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.98)');
    grad.addColorStop(0.55, 'rgba(255, 162, 0, 0.72)');
    grad.addColorStop(1, 'rgba(255, 162, 0, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.6, 'rgba(226, 232, 240, 0.68)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createFlake(width, height, randomY = true) {
  const roll = Math.random();
  // ~35% crystal, ~45% frosted orb, ~20% honey-gold festive sparkle
  const kind = roll < 0.35 ? 'crystal' : roll < 0.8 ? 'orb' : 'gold';
  const depth = 0.45 + Math.random() * 0.75;
  const radius =
    kind === 'crystal'
      ? 4.2 + depth * 4.5
      : kind === 'gold'
        ? 3.0 + depth * 3.8
        : 2.2 + depth * 3.6;

  return {
    kind,
    depth,
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -radius * 2 - Math.random() * 30,
    radius,
    speedY: 16 + depth * 28,
    swayAmp: 10 + Math.random() * 20,
    swayFreq: 0.45 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.7,
    alpha: kind === 'crystal' ? 0.52 + depth * 0.34 : 0.45 + depth * 0.38,
    isGoldCrystal: kind === 'gold' && Math.random() < 0.55,
  };
}

export default function ChristmasSnowfall() {
  const pathname = usePathname();
  const canvasRef = useRef(null);

  const isExcluded = EXCLUDED_ROUTES.some((p) => pathname?.startsWith(p));
  const isExpired = Date.now() > PROMO_END_MS;

  useEffect(() => {
    if (isExcluded || isExpired) return;
    if (typeof window === 'undefined') return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const targetCount = width < 768 ? 32 : 55;
    let flakes = Array.from({ length: targetCount }, () => createFlake(width, height, true));

    let rafId = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.x += Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp * dt;
        f.rotation += f.rotSpeed * dt;

        if (f.y - f.radius * 2 > height) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (f.x < -20) f.x = width + 20;
        if (f.x > width + 20) f.x = -20;

        if (f.kind === 'crystal') {
          drawCrystal(
            ctx,
            f.x,
            f.y,
            f.radius,
            f.rotation,
            f.alpha,
            'rgba(255, 255, 255, 0.94)',
            'rgba(148, 163, 184, 0.5)'
          );
        } else if (f.kind === 'gold') {
          if (f.isGoldCrystal) {
            drawCrystal(
              ctx,
              f.x,
              f.y,
              f.radius,
              f.rotation,
              f.alpha * 0.9,
              'rgba(251, 191, 36, 0.92)',
              'rgba(180, 83, 9, 0.35)'
            );
          } else {
            drawOrb(ctx, f.x, f.y, f.radius * 1.35, f.alpha, true);
          }
        } else {
          drawOrb(ctx, f.x, f.y, f.radius * 1.5, f.alpha, false);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      resize();
      const desired = width < 768 ? 32 : 55;
      if (flakes.length < desired) {
        while (flakes.length < desired) flakes.push(createFlake(width, height, true));
      } else if (flakes.length > desired) {
        flakes = flakes.slice(0, desired);
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isExcluded, isExpired]);

  if (isExcluded || isExpired) return null;

  return (
    <>
      <style>{`@media print { .thp-christmas-snowfall { display: none !important; } }`}</style>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="thp-christmas-snowfall"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 150,
        }}
      />
    </>
  );
}
