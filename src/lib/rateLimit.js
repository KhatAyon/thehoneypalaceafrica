import { NextResponse } from 'next/server';

const buckets = new Map();
const MAX_BUCKETS = 5000;

export function getClientIp(request) {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

/**
 * Lightweight sliding-window IP rate limiter per serverless instance.
 * Returns null if allowed, or a 429 NextResponse if limit exceeded.
 */
export function checkRateLimit(request, { key = 'global', limit = 20, windowMs = 60_000 } = {}) {
  const ip = getClientIp(request);
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, timestamps] of buckets) {
      if (!timestamps.length || timestamps[timestamps.length - 1] < cutoff) {
        buckets.delete(k);
      }
    }
  }

  const timestamps = (buckets.get(bucketKey) || []).filter((t) => t > cutoff);
  if (timestamps.length >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please slow down and try again shortly.' },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfterSec) },
      }
    );
  }

  timestamps.push(now);
  buckets.set(bucketKey, timestamps);
  return null;
}
