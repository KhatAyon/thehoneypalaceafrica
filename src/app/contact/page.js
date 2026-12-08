'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import PageHero from '@/components/PageHero';
import RuralImpactCards from '@/components/RuralImpactCards';

const partners = [
  '/assets/cloud/1_v6o8nl.jpg',
  '/assets/cloud/2_sjzdko.jpg',
  '/assets/cloud/3_z8prvr.jpg',
  '/assets/cloud/4_ysznee.jpg',
  '/assets/cloud/5_tn01rw.jpg',
  '/assets/cloud/10_nc4jqg.jpg',
  '/assets/cloud/11_mrbpcu.jpg',
  '/assets/cloud/12_fq7jmd.jpg'
];

function ContactContent() {
  const searchParams = useSearchParams();
  const subjectParam = searchParams.get('subject');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (subjectParam) {
      const templates = {
        'quote_hives': {
          subject: 'Quote Request: Hives',
          message: 'Hello Honey Palace Team,\n\nI am interested in requesting a quote for your Beekeeping Hives. Could you please provide me with more information regarding pricing, bulk options, and availability?\n\nThank you!'
        },
        'quote_protective wear': {
          subject: 'Quote Request: Protective Wear',
          message: 'Hello Honey Palace Team,\n\nI am interested in requesting a quote for your Protective Wear. Could you please provide details on sizing, bulk pricing, and delivery options?\n\nThank you!'
        },
        'quote_apiary tools': {
          subject: 'Quote Request: Apiary Tools',
          message: 'Hello Honey Palace Team,\n\nI am interested in requesting a quote for your Apiary Tools. Could you please provide more details regarding pricing and availability?\n\nThank you!'
        },
        'quote_harvesting & processing': {
          subject: 'Quote Request: Harvesting & Processing',
          message: 'Hello Honey Palace Team,\n\nI am interested in requesting a quote for Harvesting & Processing equipment. Could you please provide more information regarding pricing, bulk options, and delivery?\n\nThank you!'
        },
        'quote_beeswax': {
          subject: 'Quote Request: Beeswax Equipment',
          message: 'Hello Honey Palace Team,\n\nI am interested in requesting a quote for your Beeswax processing equipment. Could you please provide me with more information regarding pricing and availability?\n\nThank you!'
        },
        'quote_accessories': {
          subject: 'Quote Request: Accessories',
          message: 'Hello Honey Palace Team,\n\nI am interested in requesting a quote for Beekeeping Accessories. Could you please provide me with more information regarding pricing and availability?\n\nThank you!'
        },
        'bulk_procurement': {
          subject: 'Bulk Procurement Inquiry',
          message: 'Hello Honey Palace Team,\n\nWe are looking to partner with you for a bulk procurement of beekeeping equipment. Please let us know the next steps to discuss volume requirements, timelines, and pricing.\n\nThank you!'
        },
        'general_partnership': {
          subject: 'Sustainable Partnership Inquiry',
          message: 'Hello Honey Palace Team,\n\nWe are inspired by your mission of forest regeneration and outgrower support in rural Ghana. We would love to discuss partnership opportunities to support sustainable beekeeping.\n\nThank you!'
        },
        'livelihood_programs': {
          subject: 'CSR / Livelihood Program Partnership',
          message: 'Hello Honey Palace Team,\n\nWe are looking to collaborate on community livelihood programmes, CSR projects, or outgrower financing in rural Ghana. Let\'s arrange a time to discuss details.\n\nThank you!'
        },
        'cocreate_program': {
          subject: 'Programme Co-Creation Inquiry',
          message: 'Hello Honey Palace Team,\n\nWe would like to co-create a beekeeping training or local empowerment programme with you. Please let us know how we can start planning together.\n\nThank you!'
        },
        'regional_hub': {
          subject: 'Regional Apiary Hub Support Inquiry',
          message: 'Hello Honey Palace Team,\n\nI want to find out how we can support or fund your regional beekeeping hubs, hive-building projects, or native reforestation initiatives.\n\nThank you!'
        },
        'support_training': {
          subject: 'Training & Farmer Support Inquiry',
          message: 'Hello Honey Palace Team,\n\nI am interested in supporting or sponsoring your beekeeping training and farmer empowerment initiatives for women and youth.\n\nThank you!'
        }
      };

      const template = templates[subjectParam.toLowerCase()];
      if (template) {
        setSubject(template.subject);
        setMessage(template.message);
      }
    }
  }, [subjectParam]);

  const handleShareContact = async () => {
    if (typeof window !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'The Honey Palace Africa',
          text: 'Here is the contact information for The Honey Palace Africa!',
          url: 'https://www.vcard.link/card/DsFI.vcf'
        });
        console.log('Contact shared successfully!');
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error sharing contact:', error);
        }
      }
    } else {
      alert('Your browser does not support the share feature. You can download the contact directly using the Save Contact button.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const name = `${firstName} ${lastName}`.trim();
    const combinedMessage = `Phone Number: ${phone}\n\n${message}`;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message: combinedMessage }),
      });

      const data = await res.json();

      if (res.ok) {
        alert(`Thank you ${name}! Your message has been sent successfully.`);
        setFirstName('');
        setLastName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      } else {
        alert(`Error: ${data.error || 'Something went wrong.'}`);
      }
    } catch (err) {
      alert('Network error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Hero Banner */}
      <PageHero title="CONTACT US" className="contact-hero theme-dark-section" />

      <section className="new-contact-section">
        <div className="new-contact-container">

          {/* Content Layout Grid */}
          <div className="new-contact-layout">
            {/* Left Form Column */}
            <div className="new-contact-form-container">
              {/* Form Intro Text */}
              <div className="new-contact-intro" style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#111111', marginBottom: '8px', fontFamily: "'Poppins', sans-serif" }}>
                  Let's Connect
                </h2>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--clr-gold)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  We’re Here to Help!
                </h3>
                <p style={{ fontSize: '0.96rem', lineHeight: '1.6', color: 'var(--clr-text-muted)', margin: 0, fontWeight: 500 }}>
                  At The Honey Palace, we value your feedback, inquiries, and opportunities to connect. Whether you have questions about our services, need assistance, or simply want to share your thoughts, we’d love to hear from you.
                </p>
              </div>

              <form className="new-contact-form" onSubmit={handleSubmit}>
                <div className="new-form-row">
                  <input
                    type="text"
                    className="new-form-input"
                    placeholder="First Name *"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                  <input
                    type="text"
                    className="new-form-input"
                    placeholder="Last Name *"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>

                <div className="new-form-row">
                  <input
                    type="email"
                    className="new-form-input"
                    placeholder="Email *"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <input
                    type="tel"
                    className="new-form-input"
                    placeholder="Phone Number *"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="new-form-full">
                  <input
                    type="text"
                    className="new-form-input"
                    placeholder="Subject *"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div className="new-form-full">
                  <textarea
                    className="new-form-textarea"
                    placeholder="Message *"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  ></textarea>
                </div>

                <div className="new-form-submit-row">
                  <button type="submit" className="new-btn-submit" disabled={loading}>
                    {loading ? 'Sending...' : 'Send Message'}
                  </button>
                  <button type="submit" className="new-btn-submit-arrow" disabled={loading} aria-label="Submit Form">
                    <i className="fas fa-arrow-up"></i>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Dark Card Column */}
            <div className="new-contact-green-card theme-dark-section">
              <div className="green-card-section">
                <h3>Address</h3>
                <p>Inside GreenField Estate, Amrahia - Accra, Ghana.</p>
              </div>

              <div className="green-card-section">
                <h3>Contact</h3>
                <p>
                  Main / WhatsApp: <a href="tel:+233502606270">+233 50 260 6270</a>
                  <br />
                  Secondary Line: <a href="tel:+233554548978">+233 55 454 8978</a>
                  <br />
                  Email: <a href="mailto:hello@thehoneypalaceafrica.com">hello@thehoneypalaceafrica.com</a>
                </p>
              </div>

              <div className="green-card-section">
                <h3>Open Time</h3>
                <p>Monday - Friday : 10:00 - 23:00</p>
              </div>

              <div className="green-card-section">
                <h3>Stay Connected</h3>
                <div className="green-card-socials">
                  <a href="https://facebook.com/thehoneypalaceafrica" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                    <i className="fab fa-facebook-f"></i>
                  </a>
                  <a href="https://instagram.com/thehoneypalaceafrica" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <i className="fab fa-instagram"></i>
                  </a>
                  <a href="https://twitter.com/thehoneypalace" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                    <i className="fab fa-twitter"></i>
                  </a>
                  <a href="https://youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                    <i className="fab fa-youtube"></i>
                  </a>
                  <a href="https://linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                    <i className="fab fa-linkedin-in"></i>
                  </a>
                </div>
              </div>

              <div className="green-card-actions">
                <a href="https://www.vcard.link/card/DsFI.vcf" className="green-action-btn solid" target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-download"></i> Save Contact
                </a>
                <button className="green-action-btn outline" onClick={handleShareContact}>
                  <i className="fas fa-share-alt"></i> Share Contact
                </button>
              </div>
            </div>
          </div>

          {/* Map Section - Aligned in the container box */}
          <div className="new-contact-map-section" style={{ marginTop: '60px' }}>
            <div className="new-contact-map-container" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3970.076625807908!2d-0.1378335!3d5.7305917!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xfdf83d735555555%3A0xc07c08272828c40!2sInside%20GreenField%20Estate%2C%20Amrahia!5e0!3m2!1sen!2sgh!4v1700000000000!5m2!1sen!2sgh"
                width="100%"
                height="100%"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="The Honey Palace Location Map"
              ></iframe>
            </div>
            <div className="map-bottom-bar" style={{ borderRadius: '0 0 var(--radius-lg) var(--radius-lg)' }}></div>
          </div>

        </div>
      </section>

      {/* Rural Impact Section (from homepage) */}
      <RuralImpactCards />

      {/* Partners & Collaborators Section (from homepage) */}
      <section className="partners-section" style={{ backgroundColor: '#ffffff', padding: '100px 0' }}>
        <div className="container text-center">
          <div className="section-header">
            <h2>Our Trusted Friends &amp; Collaborators</h2>
          </div>
          
          <div className="logo-marquee-container" data-theme="light">
            <div className="logo-marquee">
              {/* Original Set */}
              {partners.map((url, idx) => (
                <div className="logo-item" key={`orig-${idx}`}>
                  <img src={url} alt={`Partner ${idx + 1}`} className="partner-marquee-img" />
                </div>
              ))}
              
              {/* Duplicated Set for infinite loop */}
              {partners.map((url, idx) => (
                <div className="logo-item" key={`dup-${idx}`}>
                  <img src={url} alt={`Partner ${idx + 1}`} className="partner-marquee-img" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function ContactPage() {
  return (
    <React.Suspense fallback={<div style={{ padding: '100px', textAlign: 'center' }}>Loading contact form...</div>}>
      <ContactContent />
    </React.Suspense>
  );
}
