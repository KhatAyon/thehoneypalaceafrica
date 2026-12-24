export const metadata = {
  title: 'Privacy Policy | The Honey Palace Africa',
  description:
    'Privacy Policy and User Data Deletion instructions for The Honey Palace Africa website, online shop, and WhatsApp Business assistant.',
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

export default function PrivacyPolicyPage() {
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
          Legal &amp; Privacy
        </p>
        <h1
          style={{
            fontSize: 'clamp(1.9rem, 3.5vw, 2.5rem)',
            fontWeight: 800,
            color: '#111827',
            marginBottom: '10px',
          }}
        >
          Privacy Policy
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '32px' }}>
          Last updated: December 24, 2026
        </p>

        <section style={sectionStyle}>
          <p style={pStyle}>
            The Honey Palace Africa (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) respects your privacy and is committed to protecting personal information shared with us through{' '}
            <strong>thehoneypalaceafrica.com</strong>, our online store, website chat widget (HoneyBot), email, SMS, and our official WhatsApp Business messaging assistant.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Information We Collect</h2>
          <p style={pStyle}>When you browse our store, place an order, or chat with us, we may collect:</p>
          <ul style={ulStyle}>
            <li><strong>Contact details:</strong> your full name, phone number / WhatsApp number, and email address.</li>
            <li><strong>Order &amp; delivery details:</strong> delivery address or pickup preference, ordered items, order reference numbers, and payment confirmation status.</li>
            <li><strong>Communication history:</strong> messages you send through our contact form, website chat widget, or official WhatsApp Business number, including profile names provided by WhatsApp.</li>
            <li><strong>Technical data:</strong> standard browser/device logs and security rate-limiting signals needed to keep our services reliable and safe.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. How We Use Your Information</h2>
          <p style={pStyle}>We use collected information strictly to serve you and run our business:</p>
          <ul style={ulStyle}>
            <li>Process, confirm, pack, and deliver your honey and beekeeping orders.</li>
            <li>Generate and verify secure payments via Paystack (Mobile Money or Card).</li>
            <li>Send order confirmations, receipts, and delivery status updates via Email, SMS, or WhatsApp.</li>
            <li>Answer product, pricing, bulk quote, and support questions using our HoneyBot AI assistant and human support staff.</li>
            <li>Prevent fraud, abuse, and unauthorized access to our platform.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. WhatsApp &amp; Third-Party Services</h2>
          <p style={pStyle}>
            We <strong>never sell or rent</strong> your personal data. We share only the minimum information required with trusted infrastructure providers that power our store:
          </p>
          <ul style={ulStyle}>
            <li><strong>Meta WhatsApp Cloud API:</strong> to send and receive WhatsApp messages with customers who contact us or opt into updates.</li>
            <li><strong>Google Firebase / Firestore &amp; Gemini AI:</strong> for secure cloud storage of orders/conversations and automated customer Q&amp;A responses.</li>
            <li><strong>Paystack:</strong> to securely process Mobile Money and card payments (we do not store full card numbers or MoMo PINs).</li>
            <li><strong>Resend &amp; Arkesel:</strong> to deliver transactional emails, receipts, and SMS notifications.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Data Retention &amp; Security</h2>
          <p style={pStyle}>
            All communications between your device and our servers are encrypted over HTTPS. Access to orders, customer records, and WhatsApp inbox conversations is restricted to authorized staff accounts protected by two-factor authentication. Order and financial records are retained as required for accounting and customer service, while chat records are retained only as long as needed to support your inquiries.
          </p>
        </section>

        <section
          id="data-deletion"
          style={{
            ...sectionStyle,
            backgroundColor: '#fff8ea',
            border: '1px solid rgba(255, 162, 0, 0.35)',
            borderRadius: '14px',
            padding: '22px 24px',
            scrollMarginTop: '110px',
          }}
        >
          <h2 style={{ ...h2Style, borderLeft: '4px solid #d07b00' }}>5. User Data Deletion Instructions</h2>
          <p style={pStyle}>
            You have the right to request access to, correction of, or permanent deletion of your personal data (including your WhatsApp chat history, contact details, and inquiry records) at any time.
          </p>
          <p style={pStyle}><strong>To request deletion:</strong></p>
          <ul style={ulStyle}>
            <li>
              Email{' '}
              <a href="mailto:hello@thehoneypalaceafrica.com?subject=Data%20Deletion%20Request" style={{ color: '#b46900', fontWeight: 600 }}>
                hello@thehoneypalaceafrica.com
              </a>{' '}
              with the subject line <strong>&ldquo;Data Deletion Request&rdquo;</strong>, <strong>or</strong>
            </li>
            <li>
              Send a message or WhatsApp note to <strong>+233 50 260 6270</strong> including the phone number or email address associated with your messages.
            </li>
          </ul>
          <p style={{ ...pStyle, marginBottom: 0 }}>
            We will verify your request and permanently delete your personal records and WhatsApp conversation history within <strong>7 business days</strong>, except where limited retention is legally required for completed financial/tax invoices.
          </p>
        </section>

        <section style={{ marginBottom: 0 }}>
          <h2 style={h2Style}>6. Contact Us</h2>
          <p style={pStyle}>
            If you have any questions about this Privacy Policy or how your data is handled, please contact:
          </p>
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
