import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service | The Honey Palace Africa',
  description:
    'Terms of Service governing orders, payments, deliveries, and WhatsApp Business messaging with The Honey Palace Africa.',
};

const sectionStyle = { marginBottom: '28px' };
const h2Style = {
  fontSize: '1.25rem',
  fontWeight: 700,
  color: '#1a1a1a',
  marginBottom: '10px',
  borderLeft: '4px solid #ffa200',
  paddingLeft: '12px',
};
const pStyle = {
  fontSize: '0.98rem',
  lineHeight: 1.7,
  color: '#374151',
  marginBottom: '10px',
};
const ulStyle = {
  paddingLeft: '22px',
  margin: '8px 0 12px',
  color: '#374151',
  lineHeight: 1.7,
};

export default function TermsOfServicePage() {
  return (
    <main
      style={{
        backgroundColor: '#f8f6f0',
        minHeight: '100vh',
        paddingTop: '120px',
        paddingBottom: '80px',
        paddingLeft: '16px',
        paddingRight: '16px',
      }}
    >
      <div
        style={{
          maxWidth: '860px',
          margin: '0 auto',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          padding: '44px 36px',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.06)',
          border: '1px solid rgba(255, 162, 0, 0.18)',
        }}
      >
        <p
          style={{
            fontSize: '0.82rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#c97700',
            marginBottom: '8px',
          }}
        >
          Legal &amp; Terms
        </p>
        <h1
          style={{
            fontSize: 'clamp(1.9rem, 3.5vw, 2.5rem)',
            fontWeight: 800,
            color: '#111827',
            marginBottom: '10px',
          }}
        >
          Terms of Service
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '32px' }}>
          Last updated: December 24, 2026
        </p>

        <section style={sectionStyle}>
          <p style={pStyle}>
            By accessing <strong>thehoneypalaceafrica.com</strong>, placing an order, or communicating with our team and automated assistant on WhatsApp, you agree to these Terms of Service.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Online &amp; WhatsApp Orders</h2>
          <p style={pStyle}>
            Orders may be placed through our online shop or via our official WhatsApp Business assistant (HoneyBot). All orders are subject to product availability and confirmation. Orders placed through WhatsApp remain pending until payment is verified or confirmed by our staff.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Pricing &amp; Payment</h2>
          <ul style={ulStyle}>
            <li>All listed prices are quoted in Ghanaian Cedis (<strong>GHS</strong>) unless stated otherwise.</li>
            <li>Promotional bundles and seasonal discounts apply only during their advertised validity period.</li>
            <li>Online and checkout-link payments are processed securely through <strong>Paystack</strong> (Mobile Money or Card). Delivery fees depend on destination and package size.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Delivery &amp; Pickup</h2>
          <ul style={ulStyle}>
            <li><strong>Greater Accra:</strong> Same-day or next-day dispatch via dedicated riders, depending on order time and location.</li>
            <li><strong>Nationwide Ghana:</strong> Regional parcel dispatch (1&ndash;3 business days) via verified transport services (e.g. VIP, OA, STC).</li>
            <li><strong>Hub Pickup:</strong> Customers may collect confirmed orders at our facility inside GreenField Estate, Amrahia - Accra.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Product Quality &amp; Returns</h2>
          <p style={pStyle}>
            We take pride in supplying 100% raw, unpasteurized Ghanaian honey. Note that natural crystallization is a normal property of pure raw honey and does not indicate spoilage. If an item arrives damaged or incorrect, please notify us within <strong>48 hours</strong> of delivery with a photo and your order number so we can arrange a replacement or resolution.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>5. Acceptable Use of Website &amp; WhatsApp Bot</h2>
          <p style={pStyle}>
            Our HoneyBot AI assistant provides helpful product information, order tracking, and order intake. You agree not to spam, abuse, attempt to exploit, or send unlawful content through our website or WhatsApp Business channel. For live staff assistance on WhatsApp, type <strong>AGENT</strong> at any time.
          </p>
          <p style={pStyle}>
            For information on how we handle personal data and how to request data deletion, please review our{' '}
            <Link href="/privacy-policy" style={{ color: '#b46900', fontWeight: 600 }}>
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section style={{ marginBottom: 0 }}>
          <h2 style={h2Style}>6. Contact Information</h2>
          <p style={{ ...pStyle, marginBottom: 0 }}>
            <strong>The Honey Palace Africa</strong>
            <br />
            Inside GreenField Estate, Amrahia - Accra, Ghana
            <br />
            Email:{' '}
            <a href="mailto:hello@thehoneypalaceafrica.com" style={{ color: '#b46900', fontWeight: 600 }}>
              hello@thehoneypalaceafrica.com
            </a>
            <br />
            Phone / WhatsApp:{' '}
            <a href="tel:+233502606270" style={{ color: '#b46900', fontWeight: 600 }}>
              +233 50 260 6270
            </a>{' '}
            | Alt: +233 55 454 8978
          </p>
        </section>
      </div>
    </main>
  );
}
