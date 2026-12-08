'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function SingleArticlePage() {
  const params = useParams();
  const slug = params?.slug;
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    
    async function loadArticle() {
      try {
        const res = await fetch(`/api/articles?slug=${encodeURIComponent(slug)}`);
        const data = await res.json();
        if (data.success && data.article) {
          setArticle(data.article);
        }
      } catch (err) {
        console.error('Failed to fetch article:', err);
      } finally {
        setLoading(false);
      }
    }
    loadArticle();
  }, [slug]);

  const handleCopy = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fafbfc', fontFamily: "'Inter', sans-serif" }}>
        <div style={{ textAlign: 'center', color: '#64748b' }}>
          <div style={{ width: '36px', height: '36px', border: '3px solid #f59e0b', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ fontSize: '0.9rem' }}>Loading Honey Palace Story...</p>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fafbfc', fontFamily: "'Inter', sans-serif", padding: '40px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: '450px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '12px', color: '#1a1a1a' }}>Story Not Found</h2>
          <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '0.95rem' }}>The article you are looking for may have been moved or updated.</p>
          <Link href="/blog" style={{ display: 'inline-block', padding: '12px 28px', backgroundColor: '#f59e0b', color: '#000', fontWeight: '700', borderRadius: '50px', textDecoration: 'none', fontSize: '0.9rem' }}>
            Return to Blog & News
          </Link>
        </div>
      </div>
    );
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = encodeURIComponent(article.title || '');

  return (
    <div className="single-article-page" style={{ backgroundColor: '#fafbfc', minHeight: '100vh', fontFamily: "'Inter', 'Poppins', sans-serif", color: '#1e293b', paddingBottom: '100px' }}>
      
      {/* Top Header / Breadcrumb */}
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '140px 20px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b', marginBottom: '24px' }}>
          <Link href="/blog" style={{ color: '#64748b', textDecoration: 'none' }}>Blog & News</Link>
          <span>/</span>
          <span style={{ color: '#f59e0b', fontWeight: '600' }}>{article.category || 'Story'}</span>
        </div>

        {/* Category & Read Time Capsule */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <span style={{ backgroundColor: 'rgba(245, 158, 11, 0.12)', color: '#b45309', padding: '6px 14px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {article.category || 'Varieties'}
          </span>
          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            <i className="far fa-clock" style={{ marginRight: '6px' }} />
            {article.readTime || '4 Min Read'}
          </span>
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: '1.25', color: '#0f172a', marginBottom: '18px', letterSpacing: '-0.02em' }}>
          {article.title}
        </h1>

        {/* Subtitle / Excerpt */}
        {article.subtitle && (
          <p style={{ fontSize: '1.15rem', lineHeight: '1.6', color: '#475569', marginBottom: '28px' }}>
            {article.subtitle}
          </p>
        )}

        {/* Author Byline Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '16px 0', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#b45309', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.1rem' }}>
              {article.author ? article.author.charAt(0).toUpperCase() : 'H'}
            </div>
            <div>
              <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.95rem' }}>{article.author || 'The Honey Palace Team'}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{article.authorRole || 'Editorial Desk'}</div>
            </div>
          </div>

          {/* Social Share Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>Share:</span>
            <a 
              href={`https://api.whatsapp.com/send?text=${shareText}%20${encodeURIComponent(shareUrl)}`} 
              target="_blank" 
              rel="noreferrer"
              style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#25d366', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: '0.9rem' }}
              title="Share on WhatsApp"
            >
              <i className="fab fa-whatsapp" />
            </a>
            <a 
              href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodeURIComponent(shareUrl)}`} 
              target="_blank" 
              rel="noreferrer"
              style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: '0.85rem' }}
              title="Share on X"
            >
              <i className="fab fa-x-twitter" />
            </a>
            <button 
              onClick={handleCopy}
              style={{ padding: '0 14px', height: '36px', borderRadius: '50px', backgroundColor: copied ? '#10b981' : '#f1f5f9', color: copied ? '#fff' : '#334155', border: '1px solid #e2e8f0', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <i className={copied ? 'fas fa-check' : 'fas fa-link'} />
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Featured Cover Image */}
      {article.imageUrl && (
        <div style={{ maxWidth: '980px', margin: '0 auto 40px', padding: '0 20px' }}>
          <div style={{ borderRadius: '24px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.06)', maxHeight: '520px' }}>
            <img 
              src={article.imageUrl} 
              alt={article.title} 
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        </div>
      )}

      {/* Main Content Body */}
      <article style={{ maxWidth: '780px', margin: '0 auto', padding: '0 20px', fontSize: '1.08rem', lineHeight: '1.8', color: '#334155' }}>
        {article.content ? (
          <div 
            dangerouslySetInnerHTML={{
              __html: String(article.content)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/## (.*)/g, '<h2 style="font-size: 1.65rem; font-weight: 800; color: #0f172a; margin: 38px 0 16px; letter-spacing: -0.01em;">$1</h2>')
                .replace(/### (.*)/g, '<h3 style="font-size: 1.35rem; font-weight: 700; color: #0f172a; margin: 28px 0 12px;">$1</h3>')
                .replace(/&gt; &quot;(.*)&quot;/g, '<blockquote style="border-left: 4px solid #f59e0b; padding-left: 18px; font-style: italic; color: #1e293b; font-size: 1.15rem; margin: 28px 0; background: #fffbeb; padding: 18px 24px; border-radius: 0 16px 16px 0;">"$1"</blockquote>')
                .replace(/\*\*(.*?)\*\*/g, '<strong style="color: #0f172a; font-weight: 700;">$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/`(\*.*?#)`/g, '<span style="display: inline-block; background: #fef3c7; color: #b45309; padding: 2px 10px; border-radius: 6px; font-family: monospace; font-weight: 800;">$1</span>')
                .replace(/!\[(.*?)\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g, '<div style="margin: 32px 0; border-radius: 18px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.05);"><img src="$2" alt="$1" style="width: 100%; height: auto; display: block;" /><p style="font-size: 0.8rem; color: #64748b; text-align: center; margin-top: 8px;">$1</p></div>')
                .replace(/\n\n/g, '<p style="margin-bottom: 22px;"></p>')
            }}
          />
        ) : (
          <p>{article.subtitle}</p>
        )}

        {/* External Link Notice if applicable */}
        {article.link && (
          <div style={{ marginTop: '40px', padding: '20px', borderRadius: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.95rem' }}>Original Press Coverage</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Read the full syndicated report on the media outlet site</div>
            </div>
            <a 
              href={article.link} 
              target="_blank" 
              rel="noreferrer"
              style={{ padding: '10px 20px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '50px', textDecoration: 'none', fontSize: '0.85rem', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <span>View Source Story</span>
              <i className="fas fa-external-link-alt" style={{ fontSize: '0.75rem' }} />
            </a>
          </div>
        )}

        {/* Honey Palace CTA Box */}
        <div style={{ marginTop: '60px', padding: '36px', borderRadius: '24px', background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)', border: '1px solid rgba(245, 158, 11, 0.25)', textAlign: 'center' }}>
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: '800', color: '#b45309', letterSpacing: '0.08em' }}>Taste Pure Ghanaian Purity</span>
          <h3 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1a1a1a', margin: '8px 0 12px' }}>Experience 100% Raw, Unfiltered Honey</h3>
          <p style={{ color: '#78350f', maxWidth: '520px', margin: '0 auto 24px', fontSize: '0.95rem', lineHeight: '1.6' }}>
            From single-origin cashew blossoms to wild northern Acacia, explore our curated selection of raw West African honeys delivered straight to your doorstep.
          </p>
          <Link 
            href="/shop" 
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', backgroundColor: '#f59e0b', color: '#000', fontWeight: '800', borderRadius: '50px', textDecoration: 'none', fontSize: '0.95rem', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)' }}
          >
            <span>Shop Pure Honey</span>
            <i className="fas fa-arrow-right" style={{ marginLeft: '8px' }} />
          </Link>
        </div>

      </article>

    </div>
  );
}
