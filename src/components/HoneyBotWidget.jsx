'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  MoreVertical, 
  RotateCcw, 
  ChevronDown,
  ShoppingBag,
  ExternalLink,
  MessageCircle,
  Sparkles
} from 'lucide-react';
import { useCart, PRODUCTS } from '@/context/CartContext';

// Clean Minimalist Vector Bee Icon
const BeeAvatar = ({ color = "#ffa200", stroke = "currentColor", size = 20 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ width: `${size}px`, height: `${size}px`, minWidth: `${size}px`, minHeight: `${size}px`, display: "block" }}
  >
    <path
      d="M9 11C6 7 2.5 8 3 12.5C3.5 16 7.5 14.5 9 13"
      stroke={stroke}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 11C18 7 21.5 8 21 12.5C20.5 16 16.5 14.5 15 13"
      stroke={stroke}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <ellipse cx="12" cy="14" rx="3.6" ry="5.2" fill={color} stroke={stroke} strokeWidth="1.6" />
    <path d="M8.8 12.5H15.2" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M8.6 15H15.4" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="12" cy="7.2" r="2.4" fill={stroke} />
    <path d="M10.8 5.4C10.2 3.8 8.8 3.6 8 4.2" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M13.2 5.4C13.8 3.8 15.2 3.6 16 4.2" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M12 19.2V21" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);



// Interactive Product Action Card for Instant Chat Purchases
function ProductActionCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);
  const waUrl = `https://wa.me/233502606270?text=${encodeURIComponent(
    `Hello Honey Palace! 🍯 I would like to order ${product.name} (GHS ${Number(product.price).toFixed(2)}). Please assist me with delivery and payment.`
  )}`;

  const handleAdd = (e) => {
    e.stopPropagation();
    onAddToCart(product.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '9px',
        backgroundColor: '#ffffff',
        borderRadius: '14px',
        padding: '8px 10px',
        border: '1.5px solid rgba(255, 162, 0, 0.35)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      <img
        src={product.image}
        alt={product.name}
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '9px',
          objectFit: 'cover',
          border: '1px solid #f3f4f6',
          flexShrink: 0
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div 
          style={{ 
            fontSize: '12px', 
            fontWeight: 700, 
            color: '#111827', 
            whiteSpace: 'nowrap', 
            overflow: 'hidden', 
            textOverflow: 'ellipsis' 
          }}
          title={product.name}
        >
          {product.name}
        </div>
        <div style={{ fontSize: '11px', color: '#c97700', fontWeight: 700, marginTop: '2px' }}>
          GHS {Number(product.price).toFixed(2)}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={handleAdd}
          title="Add to Cart & Checkout"
          style={{
            background: added ? '#10b981' : 'linear-gradient(135deg, #ffa200 0%, #e68e00 100%)',
            border: 'none',
            borderRadius: '8px',
            color: added ? '#ffffff' : '#111111',
            padding: '6px 9px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            fontWeight: 700,
            transition: 'all 0.18s ease',
            boxShadow: '0 2px 6px rgba(255, 162, 0, 0.25)'
          }}
        >
          <ShoppingBag size={12} color={added ? '#ffffff' : '#111111'} />
          <span>{added ? 'Added' : 'Add'}</span>
        </button>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Order directly via WhatsApp"
          style={{
            background: '#25D366',
            borderRadius: '8px',
            color: '#ffffff',
            padding: '6px 7px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            boxShadow: '0 2px 6px rgba(37, 211, 102, 0.25)'
          }}
        >
          <MessageCircle size={13} color="#ffffff" />
        </a>
      </div>
    </div>
  );
}

// Intelligent Product Detector based on message content
function detectMentionedProducts(content, productsMap) {
  if (!content || typeof content !== 'string' || !productsMap) return [];
  const text = content.toLowerCase();
  const matched = [];

  const mappings = [
    { id: 'bottle-1l', test: () => text.includes('1l') || text.includes('1 liter') || text.includes('1000 ml') },
    { id: 'bottle-500ml', test: () => text.includes('500ml bottle') || text.includes('500ml (ghs 45)') || (text.includes('500ml') && !text.includes('jar') && text.includes('45')) },
    { id: 'bottle-250ml', test: () => text.includes('250ml') },
    { id: 'jar-380ml', test: () => text.includes('380ml') },
    { id: 'jar-500ml', test: () => text.includes('500ml jar') || (text.includes('500ml') && text.includes('70')) },
    { id: 'gallon-2.5l', test: () => text.includes('2.5l') || text.includes('2.5 liter') },
    { id: 'gallon-4.5l', test: () => text.includes('4.5l') || text.includes('4.5 liter') },
    { id: 'gallon-25l', test: () => text.includes('25l') || text.includes('25 liter') || text.includes('jerrycan') || text.includes('1,500') || text.includes('1500') },
    { id: 'sachet', test: () => text.includes('sachet') }
  ];

  for (const m of mappings) {
    if (m.test()) {
      const prod = productsMap[m.id];
      if (prod && !matched.some(item => item.id === prod.id)) {
        matched.push(prod);
      }
    }
  }

  return matched;
}

// Dynamic Context Suggestions based on conversation history
function getDynamicSuggestions(messages) {
  if (!messages || messages.length === 0) return [];
  const lastMsg = [...messages].reverse().find(m => m.role === 'assistant');
  if (!lastMsg || lastMsg.id === 'welcome') {
    return [
      "🍯 What are your prices?",
      "🚚 How does delivery work?",
      "🔬 How can I test honey purity?",
      "🌿 Are you Halal & FDA certified?"
    ];
  }

  const text = (lastMsg.content || '').toLowerCase();

  if (text.includes('ghs') || text.includes('price') || text.includes('bottle') || text.includes('gallon')) {
    return [
      "🚚 How does delivery work?",
      "💳 How do I pay?",
      "📍 Where is your shop located?",
      "🍯 Are all sizes raw & pure?"
    ];
  }

  if (text.includes('deliver') || text.includes('dispatch') || text.includes('yango') || text.includes('shipping')) {
    return [
      "💳 What payment methods do you accept?",
      "📍 Where is your Dansoman shop?",
      "🍯 What are your prices?",
      "📦 Do you deliver nationwide?"
    ];
  }

  if (text.includes('pure') || text.includes('test') || text.includes('purity') || text.includes('fake') || text.includes('organic')) {
    return [
      "🧪 Explain the Water Swirl test",
      "🌿 What makes honey 100% organic?",
      "🍯 What are your prices?",
      "🏆 Tell me about FDA & Halal certification"
    ];
  }

  if (text.includes('partner') || text.includes('farmer') || text.includes('rural') || text.includes('wholesale')) {
    return [
      "📦 What is wholesale pricing (25L)?",
      "🤝 How can an NGO or business partner?",
      "🍯 Show me retail prices",
      "💬 Chat with management on WhatsApp"
    ];
  }

  return [
    "🍯 Show me all prices",
    "🚚 How much is delivery?",
    "🔬 How to test pure honey?",
    "💬 Chat directly on WhatsApp"
  ];
}

// Markdown Text Formatter with Clickable Links & Phone Numbers
function formatInlineText(text, isUser) {
  if (!text) return null;
  // Clean loose dangling asterisks like " * " or stray asterisks
  let cleaned = text.replace(/(^|\s)\*(\s|$)/g, "$1$2").trim();

  // Match links [label](url), URLs, Ghanaian phone numbers, bold, italic, code
  const regex = /(\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)\]]+|\+233\s*\d{2}\s*\d{3}\s*\d{4}|\+233\d{9}|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = cleaned.split(regex);

  return parts.map((part, idx) => {
    if (!part) return null;

    // 1. Markdown link: [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: isUser ? "#111111" : "#c97700",
            textDecoration: "underline",
            fontWeight: 700
          }}
        >
          {linkMatch[1]}
        </a>
      );
    }

    // 2. Raw URL: https://...
    if (part.startsWith("http://") || part.startsWith("https://")) {
      let displayUrl = part.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      if (part.includes("maps.google.com") || part.includes("goo.gl/maps")) {
        displayUrl = "View on Google Maps 📍";
      }
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: isUser ? "#111111" : "#c97700",
            textDecoration: "underline",
            fontWeight: 700,
            wordBreak: "break-all"
          }}
        >
          {displayUrl}
        </a>
      );
    }

    // 3. Phone / WhatsApp number: +233... with Smart Pre-Filled Message
    const phoneMatch = part.match(/^\+233(\s*\d{2}\s*\d{3}\s*\d{4}|\d{9})$/);
    if (phoneMatch) {
      const cleanDigits = part.replace(/[^\d]/g, "");
      const prefilledText = encodeURIComponent("Hello Honey Palace! 🍯 I was chatting with HoneyBot on your website and would like to order pure honey / get delivery details.");
      return (
        <a
          key={idx}
          href={`https://wa.me/${cleanDigits}?text=${prefilledText}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat on WhatsApp (Instant Pre-filled Order)"
          style={{
            color: isUser ? "#111111" : "#c97700",
            textDecoration: "underline",
            fontWeight: 700,
            whiteSpace: "nowrap"
          }}
        >
          {part}
        </a>
      );
    }

    // 4. Bold: **text**
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={idx} style={{ fontWeight: 700 }}>
          {boldMatch[1]}
        </strong>
      );
    }

    // 5. Italic: *text*
    const italicMatch = part.match(/^\*([^*]+)\*$/);
    if (italicMatch) {
      return <em key={idx}>{italicMatch[1]}</em>;
    }

    // 6. Code: `code`
    const codeMatch = part.match(/^`([^`]+)`$/);
    if (codeMatch) {
      return (
        <code
          key={idx}
          style={{
            backgroundColor: isUser ? "rgba(0,0,0,0.1)" : "#f3f4f6",
            padding: "2px 4px",
            borderRadius: "4px",
            fontSize: "11px",
            fontFamily: "monospace"
          }}
        >
          {codeMatch[1]}
        </code>
      );
    }

    return part.replace(/\*/g, "");
  });
}

function FormattedMessage({ content, isUser }) {
  if (!content) return null;

  const lines = content.split("\n");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {lines.map((line, lineIndex) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={lineIndex} style={{ height: "3px" }} />;
        }

        // Heading: ### Heading or ## Heading
        const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
        if (headingMatch) {
          return (
            <div
              key={lineIndex}
              style={{
                fontWeight: 700,
                fontSize: "13.5px",
                marginTop: lineIndex > 0 ? "6px" : "0",
                marginBottom: "2px",
                color: isUser ? "#111111" : "#111827"
              }}
            >
              {formatInlineText(headingMatch[1], isUser)}
            </div>
          );
        }

        // Bullet list item: * or -
        const bulletMatch = trimmed.match(/^[\*\-]\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div
              key={lineIndex}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "6px",
                paddingLeft: "2px",
                lineHeight: "1.45"
              }}
            >
              <span style={{ color: isUser ? "#111111" : "#ffa200", fontWeight: 700, flexShrink: 0 }}>•</span>
              <span style={{ flex: 1 }}>{formatInlineText(bulletMatch[1], isUser)}</span>
            </div>
          );
        }

        // Numbered list item: 1. 2. etc
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
        if (numberedMatch) {
          return (
            <div
              key={lineIndex}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "6px",
                paddingLeft: "2px",
                lineHeight: "1.45"
              }}
            >
              <span style={{ color: isUser ? "#111111" : "#ffa200", fontWeight: 600, fontSize: "12px", flexShrink: 0 }}>
                {numberedMatch[1]}.
              </span>
              <span style={{ flex: 1 }}>{formatInlineText(numberedMatch[2], isUser)}</span>
            </div>
          );
        }

        // Normal paragraph
        return (
          <p key={lineIndex} style={{ margin: 0, lineHeight: "1.45" }}>
            {formatInlineText(line, isUser)}
          </p>
        );
      })}
    </div>
  );
}

export default function HoneyBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi there! 👋\nHow can I help you today?",
      time: '10:30 AM'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const cartContext = useCart();
  const addToCart = cartContext?.addToCart || (() => {});
  const productsMap = cartContext?.products || PRODUCTS;
  const suggestions = getDynamicSuggestions(messages);

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, loading]);

  const handleSend = async (e, directText = null) => {
    if (e) e.preventDefault();
    const text = (directText || input).trim();
    if (!text || loading) return;

    const userMessage = {
      id: 'usr-' + Date.now(),
      role: 'user',
      content: text,
      time: getCurrentTime()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = newMessages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          content: m.content
        }));

      const res = await fetch('/api/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          question: text
        })
      });

      const data = await res.json();

      if (data.success && data.reply) {
        setMessages(prev => [
          ...prev,
          {
            id: 'bot-' + Date.now(),
            role: 'assistant',
            content: data.reply,
            time: getCurrentTime()
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            id: 'err-' + Date.now(),
            role: 'assistant',
            content: "I'm having a brief connection flutter with the hive. 🐝 Please feel free to message our team directly on WhatsApp (Main: +233 50 260 6270 or Alt: +233 55 454 8978)!",
            time: getCurrentTime()
          }
        ]);
      }
    } catch (err) {
      console.error("HoneyBot error:", err);
      setMessages(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'assistant',
          content: "Network issue. Please try again or chat with us on WhatsApp (Main: +233 50 260 6270 or Alt: +233 55 454 8978).",
          time: getCurrentTime()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hi there! 👋\nHow can I help you today?",
        time: getCurrentTime()
      }
    ]);
    setShowMenu(false);
  };

  return (
    <div style={{ position: 'fixed', bottom: 'clamp(36px, 8.5vh, 72px)', right: 'clamp(24px, 3.5vw, 42px)', zIndex: 99999, fontFamily: 'sans-serif' }}>
      
      {/* =========================================================================
          The Card Modal (Exact Match to Design Mockup with Pure Inline Styles)
          ========================================================================= */}
      {isOpen && (
        <div 
          style={{ 
            position: 'absolute',
            bottom: '80px',
            maxHeight: 'calc(100vh - 170px)',
            right: '0',
            width: '350px',
            maxWidth: 'calc(100vw - 36px)',
            height: '540px',
            
            backgroundColor: '#ffffff',
            borderRadius: '32px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25), 0 0 30px rgba(255, 162, 0, 0.2)',
            border: '1.5px solid rgba(255, 162, 0, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            
            zIndex: 100000
          }}
        >
          {/* 1. Header */}
          <div style={{ padding: '16px 20px', backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f2f4', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#111111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', flexShrink: 0, border: '1px solid rgba(255, 162, 0, 0.35)', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                <BeeAvatar color="#ffa200" stroke="#ffffff" size={22} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '15px', fontWeight: '700', color: '#111827', lineHeight: '1.2' }}>HoneyBot</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>Online • The Honey Palace</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowMenu(!showMenu)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#374151' }}
              >
                <MoreVertical size={16} />
              </button>

              {showMenu && (
                <div style={{ position: 'absolute', right: '28px', top: '32px', width: '130px', backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid #f3f4f6', padding: '4px 0', zIndex: 100010 }}>
                  <button
                    type="button"
                    onClick={handleReset}
                    style={{ width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Chat</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#374151' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* 2. Messages Canvas */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 18px', backgroundColor: '#fcfbf7', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {messages.map((m) => {
              const isUser = m.role === 'user';
              const matchedProducts = !isUser ? detectMentionedProducts(m.content, productsMap) : [];
              return (
                <div key={m.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                  {!isUser && (
                    <div style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: '#111111', border: '1px solid rgba(255, 162, 0, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                      <BeeAvatar color="#ffa200" stroke="#ffffff" size={14} />
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '275px' }}>
                    <div
                      style={{
                        fontSize: '13px',
                        lineHeight: '1.45',
                        padding: '13px 16px',
                        borderRadius: isUser ? '20px 20px 4px 20px' : '4px 20px 20px 20px',
                        backgroundColor: isUser ? '#ffa200' : '#ffffff',
                        background: isUser ? 'linear-gradient(135deg, #ffa200 0%, #e68e00 100%)' : '#ffffff',
                        color: isUser ? '#111111' : '#1f2937',
                        fontWeight: isUser ? '500' : '400',
                        border: isUser ? 'none' : '1px solid #efeae0',
                        boxShadow: isUser ? '0 2px 10px rgba(255, 162, 0, 0.25)' : '0 1px 3px rgba(0,0,0,0.05)'
                      }}
                    >
                      <FormattedMessage content={m.content} isUser={isUser} />
                      <div style={{ fontSize: '10px', marginTop: '6px', textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', color: isUser ? 'rgba(0,0,0,0.65)' : '#9ca3af' }}>
                        <span>{m.time}</span>
                        {isUser && <span>✓✓</span>}
                      </div>
                    </div>

                    {/* Interactive Product Action Cards */}
                    {!isUser && matchedProducts.length > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          overflowX: matchedProducts.length > 1 ? 'auto' : 'visible',
                          padding: '6px 2px 2px 2px',
                          marginTop: '4px',
                          scrollbarWidth: 'none',
                          maxWidth: '100%'
                        }}
                      >
                        {matchedProducts.map((p) => (
                          <div
                            key={p.id}
                            style={{
                              minWidth: matchedProducts.length === 1 ? '100%' : '215px',
                              width: matchedProducts.length === 1 ? '100%' : 'auto',
                              flexShrink: 0
                            }}
                          >
                            <ProductActionCard product={p} onAddToCart={addToCart} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '4px' }}>
                  <BeeAvatar color="#ffa200" size={15} />
                </div>
                <div style={{ backgroundColor: '#ffffff', padding: '10px 14px', borderRadius: '4px 20px 20px 20px', border: '1px solid #f3f4f6', display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#9ca3af' }} />
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#9ca3af' }} />
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#9ca3af' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 3. Suggestion Quick Reply Pills */}
          {suggestions.length > 0 && (
            <div
              style={{
                padding: '8px 14px',
                backgroundColor: '#fcfbf7',
                borderTop: '1px solid #f0eee6',
                display: 'flex',
                gap: '6px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                flexShrink: 0
              }}
            >
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSend(null, s)}
                  style={{
                    background: '#ffffff',
                    border: '1px solid rgba(255, 162, 0, 0.45)',
                    borderRadius: '9999px',
                    padding: '5px 11px',
                    fontSize: '11.5px',
                    color: '#374151',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontWeight: 600,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                    transition: 'all 0.15s ease',
                    opacity: loading ? 0.5 : 1,
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = '#fffbeb';
                      e.currentTarget.style.borderColor = '#ffa200';
                      e.currentTarget.style.color = '#b45309';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.borderColor = 'rgba(255, 162, 0, 0.45)';
                    e.currentTarget.style.color = '#374151';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <span>{s}</span>
                </button>
              ))}
            </div>
          )}

          {/* 4. Input Footer */}
          <div style={{ padding: '12px 16px', backgroundColor: '#ffffff', borderTop: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <form onSubmit={handleSend} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                style={{
                  flex: 1,
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '9999px',
                  padding: '12px 18px',
                  fontSize: '13px',
                  color: '#111827',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ffa200 0%, #e68e00 100%)',
                  border: 'none',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                  opacity: loading || !input.trim() ? 0.4 : 1,
                  flexShrink: 0,
                  boxShadow: '0 2px 10px rgba(255, 162, 0, 0.45)'
                }}
              >
                <Send size={15} fill="#111111" stroke="none" />
              </button>
            </form>
          </div>

        </div>
      )}

      {/* =========================================================================
          Floating Action Button (Toggle)
          ========================================================================= */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open HoneyBot AI Chat"
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ffa200 0%, #e68e00 100%)',
          color: '#111111',
          boxShadow: '0 8px 30px rgba(255, 162, 0, 0.55), 0 4px 14px rgba(0,0,0,0.3)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2.5px solid rgba(255, 255, 255, 0.5)',
          outline: 'none',
          padding: 0,
          margin: 0,
          transition: 'transform 0.2s ease, box-shadow 0.2s ease'
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
      >
        {isOpen ? (
          <ChevronDown size={28} color="#111111" strokeWidth={2.5} />
        ) : (
          <BeeAvatar color="#ffffff" stroke="#111111" size={30} />
        )}
      </button>

    </div>
  );
}
