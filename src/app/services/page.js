'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  Hammer, 
  Users, 
  ClipboardList, 
  TrendingUp, 
  Leaf,
  CheckCircle,
  Award,
  Globe,
  Settings,
  Target
} from 'lucide-react';
import './services_styles.css';

export default function ServicesPage() {
  const [activeAccordion, setActiveAccordion] = useState(0);

  useEffect(() => {
    // Only apply IntersectionObserver fallback if scroll-driven timelines are NOT supported natively
    if (typeof window !== 'undefined' && typeof CSS !== 'undefined' && !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('reveal-visible');
            } else {
              entry.target.classList.remove('reveal-visible');
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -40px 0px'
        }
      );

      const elements = document.querySelectorAll('.services-accordion-item, .why-card');
      elements.forEach((el) => observer.observe(el));

      return () => {
        elements.forEach((el) => observer.unobserve(el));
      };
    }
  }, []);


  const services = [
    {
      title: "Commercial Beekeeping Training",
      image: "/assets/cloud/IMG_8616_kkxxef.jpg",
      description: "We provide practical, hands-on training that equips women, youth, farmer groups, cooperatives, and entrepreneurs with the skills to establish and manage profitable beekeeping enterprises.",
      icon: <BookOpen size={24} strokeWidth={2} />,
      list: [
        "Introduction to Commercial Beekeeping",
        "Apiary Establishment & Hive Management",
        "Colony Inspection & Honey Harvesting",
        "Pest and Disease Management",
        "Honey Quality Assurance",
        "Business & Enterprise Development",
        "Climate-Smart Beekeeping Practices"
      ]
    },
    {
      title: "Apiary Design & Establishment",
      image: "/assets/cloud/photo_5969647831981165391_y_s2h1hq.jpg",
      description: "We support the establishment of commercially viable apiaries tailored to their production goals and local environmental conditions.",
      icon: <Hammer size={24} strokeWidth={2} />,
      list: [
        "Site Assessment & Apiary Design",
        "Beehive Installation & Equipment Supply",
        "Colony Introduction",
        "Technical Supervision",
        "Ongoing Advisory Support"
      ],
      footer: "Whether you're establishing 50 or 50,000 hives, we help you build for long-term productivity."
    },
    {
      title: "Rural Livelihood & Community Development",
      image: "/assets/cloud/IMG_8277_xx8368.jpg",
      description: "We design and implement livelihood programmes that create sustainable income opportunities while protecting the environment.",
      icon: <Users size={24} strokeWidth={2} />,
      list: [
        "Women Economic Empowerment",
        "Youth Employment",
        "Farmer Capacity Building",
        "Cooperative Development",
        "Climate Adaptation & Biodiversity",
        "Pollinator Protection"
      ],
      footer: "Every programme is designed to deliver measurable social, economic, and environmental impact."
    },
    {
      title: "Project Design & Implementation",
      image: "/assets/cloud/5_tn01rw.jpg",
      description: "We partner with governments, NGOs, development agencies, foundations, and corporate organizations to design and implement commercial beekeeping and rural livelihood projects.",
      icon: <ClipboardList size={24} strokeWidth={2} />,
      list: [
        "Community Mobilization & Baseline Assessments",
        "Beneficiary Selection & Training Delivery",
        "Equipment Distribution",
        "Field Monitoring & Project Coordination",
        "Impact Measurement & Reporting"
      ]
    },
    {
      title: "Outgrower Development & Market Integration",
      image: "/assets/cloud/10_nc4jqg.jpg",
      description: "We help build inclusive beekeeping value chains by supporting producers beyond training. Our goal is to ensure that beekeepers have reliable markets and sustainable incomes.",
      icon: <TrendingUp size={24} strokeWidth={2} />,
      list: [
        "Farmer Organization",
        "Quality Assurance",
        "Extension Support",
        "Aggregation Systems",
        "Market Readiness & Enterprise Development",
        "Off-taker Linkages"
      ]
    },
    {
      title: "ESG & Climate-Smart Agriculture Advisory",
      image: "/assets/cloud/11_mrbpcu.jpg",
      description: "We work with institutions seeking practical, community-driven climate solutions through commercial beekeeping and ecosystem restoration.",
      icon: <Leaf size={24} strokeWidth={2} />,
      list: [
        "ESG Programme Design",
        "Climate-Smart Agriculture Integration",
        "Nature-Based Solutions",
        "Pollinator Conservation",
        "Community Engagement & Environmental Restoration",
        "Sustainability Strategy & Impact Reporting"
      ]
    }
  ];

  const whyChooseUs = [
    {
      title: "Proven Experience",
      description: "Implementing large-scale beekeeping projects.",
      icon: <Globe size={24} />
    },
    {
      title: "Strong Relationships",
      description: "With rural communities across Ghana.",
      icon: <Users size={24} />
    },
    {
      title: "Expertise in Training",
      description: "Mobilisation, and enterprise development.",
      icon: <Award size={24} />
    },
    {
      title: "Capacity to Deliver",
      description: "Projects from planning through implementation.",
      icon: <Settings size={24} />
    },
    {
      title: "Practical Approach",
      description: "Impact-driven and rooted in sustainability.",
      icon: <Target size={24} />
    }
  ];

  const otherServices = [
    "Baseline and endline surveys",
    "Beneficiary registration and profiling",
    "Community mobilization and stakeholder engagement",
    "Field monitoring and supervision",
    "Impact assessment and reporting",
    "Data collection for donor-funded programmes"
  ];

  const toggleAccordion = (idx) => {
    setActiveAccordion(activeAccordion === idx ? null : idx);
  };

  return (
    <>
      {/* HERO SECTION */}
      <section className="services-hero-section">
        <div className="container services-hero-content-wrapper">
          <div className="services-hero-content">
            <div className="services-hero-text">
              <h1 className="services-hero-title">Our Services</h1>
              <h2 className="services-hero-subtitle">
                Creating Sustainable Livelihoods Through Commercial Beekeeping
              </h2>
              <p className="services-hero-desc">
                We help organizations, businesses, governments, and development partners unlock the economic and environmental potential of commercial beekeeping.
              </p>
            </div>
            <div className="services-hero-actions">
              <Link href="/contact" className="btn-primary" style={{ backgroundColor: 'var(--clr-gold)', color: 'black', border: 'none' }}>
                Partner With Us
              </Link>
              <Link href="/contact" className="btn-outline" style={{ borderColor: 'var(--clr-text-light)', color: 'var(--clr-text-light)' }}>
                Talk to Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES LARGE-NUMBER ACCORDION SECTION */}
      <section className="services-accordion-section">
        <div className="container">
          <div className="services-accordion-list">
            {services.map((service, idx) => {
              const numberStr = String(idx + 1).padStart(2, '0');
              const isActive = activeAccordion === idx;

              return (
                <div 
                  key={idx} 
                  className={`services-accordion-item ${isActive ? 'active' : ''}`}
                >
                  {/* Header Row click triggers active toggle */}
                  <div 
                    className="services-accordion-header"
                    onClick={() => toggleAccordion(idx)}
                  >
                    <div className="services-accordion-header-left">
                      <span className="services-accordion-number">{numberStr}</span>
                      <h3 className="services-accordion-title">{service.title}</h3>
                    </div>
                    <div className="services-accordion-toggle">
                      <i className={`fas ${isActive ? 'fa-minus' : 'fa-plus'}`}></i>
                    </div>
                  </div>

                  {/* Panel Content expands smoothly */}
                  <div className="services-accordion-panel">
                    <div className="services-accordion-content-inner">
                      
                      {/* Left Column: Description & Bullets */}
                      <div className="services-accordion-description-col">
                        <p className="services-accordion-description-text">
                          {service.description}
                        </p>
                        
                        <h4 className="services-accordion-list-header">Key Focus Areas</h4>
                        <ul className="services-accordion-bullets">
                          {service.list.map((item, i) => (
                            <li key={i} className="services-accordion-bullet-item">
                              {item}
                            </li>
                          ))}
                        </ul>

                        <div style={{ display: 'flex', gap: '16px', marginTop: '40px' }}>
                          <Link href="/contact" className="btn-primary">
                            Partner With Us
                          </Link>
                          <Link href="/contact" className="btn-outline" style={{ borderColor: 'rgba(255, 255, 255, 0.2)', color: '#ffffff' }}>
                            Get in Touch
                          </Link>
                        </div>
                      </div>

                      {/* Right Column: Dynamic Image */}
                      <div className="services-accordion-image-col">
                        <img 
                          src={service.image} 
                          alt={service.title} 
                          className="services-accordion-img"
                        />
                      </div>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="why-choose-section">
        <div className="container">
          <div className="why-header">
            <h2 className="why-title">Why Choose Us?</h2>
            <h3 className="why-subtitle">Trusted by Communities. Valued by Partners.</h3>
            <p className="why-desc">
              Our strength lies in combining technical expertise with deep community engagement. We have successfully partnered with development organizations, government institutions, and private sector stakeholders to deliver impactful commercial beekeeping and livelihood programmes across Ghana.
            </p>
          </div>

          <div className="why-grid">
            {whyChooseUs.map((item, idx) => (
              <div key={idx} className={`why-card ${idx === 0 ? 'highlight' : 'standard'}`}>
                <div className="why-icon-wrapper">
                  {item.icon}
                </div>
                <h4 className="why-card-title">{item.title}</h4>
                <p className="why-card-desc">{item.description}</p>
              </div>
            ))}
            {/* Balance Card: Diagonally opposite the first highlight card */}
            <div className="why-card image-card">
              <img 
                src="/assets/cloud/IMG_8526_koqbxw.jpg" 
                alt="The Honey Palace Apiary & Harvest Quality Close-up" 
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '24px', display: 'block' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA / EXTRA SERVICES */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-wrapper">
            
            <div className="cta-content">
              <h2 className="cta-title">
                Let's Build Sustainable Impact <span>Together</span>
              </h2>
              <p className="cta-desc">
                Whether you're launching a livelihood programme, establishing a commercial apiary, or seeking a trusted implementation partner, we're ready to help you turn ideas into measurable impact.
              </p>
              <div className="services-hero-actions">
                <Link href="/contact" className="btn-primary">
                  Become a Partner
                </Link>
                <Link href="/contact" className="btn-outline">
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="cta-image-wrapper">
              <img src="/assets/cloud/pexels-quang-nguyen-vinh-222549-11669201-scaled_gtakhm.jpg" alt="Monofloral Honey" />
              <div className="cta-overlay-box">
                <h4 className="cta-overlay-title">Research, Monitoring & Impact Evaluation</h4>
                <p style={{color: 'var(--clr-text-light)', fontSize: '14px', marginBottom: '16px'}}>Our other services include:</p>
                <ul className="cta-overlay-list">
                  {otherServices.map((srv, i) => (
                    <li key={i}>{srv}</li>
                  ))}
                </ul>
              </div>
            </div>
            
          </div>
        </div>
      </section>
    </>
  );
}
