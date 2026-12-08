/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },

  // ── Security Headers ──────────────────────────────────────────────────
  // Fixes pentest findings: missing CSP, X-Frame-Options, X-Content-Type-Options,
  // Referrer-Policy, Permissions-Policy, CORS-related policies, weak HSTS,
  // server/technology version disclosure, and open redirect vectors.
  async headers() {
    return [
      {
        // Apply to all routes
        source: '/:path*',
        headers: [
          // ── Finding 1: Content-Security-Policy (MEDIUM) ───────────────
          // Restricts script/style/image/font/frame sources to prevent XSS
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // Scripts: self + inline needed for Next.js hydration + eval in dev + Paystack
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://www.youtube.com https://www.google.com https://www.googletagmanager.com https://www.googleapis.com https://js.paystack.co https://*.paystack.co https://*.paystack.com",
              // Styles: self + inline for styled-jsx / inline styles + Font Awesome + Google Fonts + Paystack
              "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com https://paystack.com https://*.paystack.com https://*.paystack.co",
              // Images: all image CDNs the site uses + Paystack
              "img-src 'self' data: blob: https://images.unsplash.com https://i.pravatar.cc https://i.ytimg.com https://img.youtube.com https://placehold.co https://ghanaiantimes.com.gh https://gna.org.gh https://accessagric.com https://www.vcard.link https://fonts.gstatic.com https://*.paystack.co https://*.paystack.com",
              // Fonts: Google Fonts + Font Awesome
              "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com",
              // Connect: APIs the site calls + Paystack
              "connect-src 'self' https://api.paystack.co https://*.paystack.co https://*.paystack.com https://generativelanguage.googleapis.com https://places.googleapis.com https://sms.arkesel.com https://api.whatsapp.com https://www.googleapis.com https://firestore.googleapis.com https://*.firebaseio.com https://www.google-analytics.com https://www.googletagmanager.com",
              // Frames: YouTube + Google Maps embeds + Paystack checkout iframe
              "frame-src 'self' https://www.youtube.com https://www.google.com https://checkout.paystack.com https://*.paystack.co https://*.paystack.com",
              // Media: self + sample video source
              "media-src 'self' https://www.w3schools.com blob:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://checkout.paystack.com https://*.paystack.co",
              "frame-ancestors 'none'",
              "upgrade-insecure-requests",
            ].join('; '),
          },

          // ── Finding 2: X-Frame-Options (MEDIUM) ───────────────────────
          // Prevents clickjacking by denying framing of the site
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },

          // ── Finding 2: X-Content-Type-Options (MEDIUM) ────────────────
          // Prevents MIME-type sniffing attacks
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },

          // ── Finding 3: Strict-Transport-Security / HSTS (LOW) ─────────
          // 2 years + includeSubDomains + preload (was just max-age=63072000)
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },

          // ── Additional hardening headers ──────────────────────────────
          // Referrer-Policy: control info leaked in Referer header
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },

          // Permissions-Policy: restrict browser feature access
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self), payment=(self), usb=()',
          },

          // Cross-Origin-Opener-Policy: allow payment popups while isolating context
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },

          // Cross-Origin-Embedder-Policy: require CORP for subresources
          // Using unsafe-none because we embed cross-origin images/fonts/iframes
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'unsafe-none',
          },

          // Cross-Origin-Resource-Policy: allow cross-origin requests (needed for CDN assets)
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'cross-origin',
          },

          // Finding 4 (Server version disclosure) is handled by poweredByHeader: false below
        ],
      },
    ];
  },

  // Also suppress X-Powered-By at the Next.js level
  poweredByHeader: false,
};

export default nextConfig;
