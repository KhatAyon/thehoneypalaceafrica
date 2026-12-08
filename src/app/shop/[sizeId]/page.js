'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCart, PRODUCTS, WHATSAPP_PHONE } from '@/context/CartContext';
import './product-detail.css';

const HONEY_TYPES = {
  multifloral: {
    id: 'multifloral',
    name: 'Multifloral Honey',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg',
    description: 'Our pure, wild-sourced multifloral honey is harvested from diverse medicinal forest tree blossoms across West Africa.',
    priceModifiers: { sachet: 0, 'gallon-4.5l': 0, 'gallon-2.5l': 0, 'bottle-1l': 0, 'bottle-500ml': 0, 'bottle-250ml': 0 }
  },
  acacia: {
    id: 'acacia',
    name: 'Acacia Honey',
    image: '/assets/cloud/david-clode-jJWBM15E1AA-unsplash_nwqsmc.jpg',
    description: 'Acacia Honey is exceptionally light, sweet, and slow to crystallize. Sourced from organic acacia tree blossoms.',
    priceModifiers: { sachet: 50, 'gallon-4.5l': 120, 'gallon-2.5l': 80, 'bottle-1l': 60, 'bottle-500ml': 50, 'bottle-250ml': 30 }
  },
  moringa: {
    id: 'moringa',
    name: 'Moringa Honey',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg',
    description: 'Infused with active moringa leaf properties, this rich forest nectar provides active antioxidants and essential vitamins.',
    priceModifiers: { sachet: 45, 'gallon-4.5l': 110, 'gallon-2.5l': 75, 'bottle-1l': 55, 'bottle-500ml': 45, 'bottle-250ml': 25 }
  },
  neem: {
    id: 'neem',
    name: 'Neem Honey',
    image: '/assets/cloud/a-branch-of-neem-tree-leaves-natural-medicine-2024-09-23-04-05-49-utc-scaled_ft4ayi.jpg',
    description: 'Neem Honey is deep, dark, and highly medicinal. Used for digestive support and natural herbal remedies.',
    priceModifiers: { sachet: 45, 'gallon-4.5l': 110, 'gallon-2.5l': 75, 'bottle-1l': 55, 'bottle-500ml': 45, 'bottle-250ml': 25 }
  },
  baobab: {
    id: 'baobab',
    name: 'Baobab Honey',
    image: '/assets/cloud/baobab-alley-showcases-majestic-trees-against-the-2024-12-05-22-55-14-utc-scaled_jt6ite.jpg',
    description: 'Baobab Honey is caramelized, woody, and earthy with high dietary fiber and active digestive enzymes.',
    priceModifiers: { sachet: 50, 'gallon-4.5l': 120, 'gallon-2.5l': 80, 'bottle-1l': 60, 'bottle-500ml': 50, 'bottle-250ml': 30 }
  },
  mango: {
    id: 'mango',
    name: 'Mango Honey',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg',
    description: 'Tangy, sweet, and bursting with tropical floral notes. Perfect for pre-workout energy or breakfast glazes.',
    priceModifiers: { sachet: 40, 'gallon-4.5l': 100, 'gallon-2.5l': 70, 'bottle-1l': 50, 'bottle-500ml': 40, 'bottle-250ml': 20 }
  },
  cashew: {
    id: 'cashew',
    name: 'Cashew Honey',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_8bdfb45a_wltxqk.jpg',
    description: 'Light tropical undertones and active metabolic enzymes — a versatile culinary pairing for glazes and marinades.',
    priceModifiers: { sachet: 40, 'gallon-4.5l': 100, 'gallon-2.5l': 70, 'bottle-1l': 50, 'bottle-500ml': 40, 'bottle-250ml': 20 }
  }
};

const SIZES = {
  sachet: {
    id: 'sachet',
    name: 'Honey Sachet Box',
    basePrice: 225.00,
    category: 'sachet',
    image: '/assets/cloud/Sachet_j7a69r.jpg',
    spec: 'Box of 30'
  },
  'gallon-25l': {
    id: 'gallon-25l',
    name: '25L Honey Gallon (8% OFF)',
    basePrice: 1380.00,
    regularPrice: 1500.00,
    discountPercent: 8,
    category: 'gallon',
    image: '/assets/cloud/gallon-25l.jpg',
    spec: '25 Liters'
  },
  'gallon-4.5l': {
    id: 'gallon-4.5l',
    name: '4.5L Honey Gallon',
    basePrice: 300.00,
    category: 'gallon',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg',
    spec: '4.5 Liters'
  },
  'gallon-2.5l': {
    id: 'gallon-2.5l',
    name: '2.5L Honey Gallon',
    basePrice: 170.00,
    category: 'gallon',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg',
    spec: '2.5 Liters'
  },
  'bottle-1l': {
    id: 'bottle-1l',
    name: '1L Honey Bottle',
    basePrice: 80.00,
    category: 'bottle',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg',
    spec: '1000 ml'
  },
  'bottle-500ml': {
    id: 'bottle-500ml',
    name: '500ml Honey Bottle',
    basePrice: 45.00,
    category: 'bottle',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg',
    spec: '500 ml'
  },
  'bottle-250ml': {
    id: 'bottle-250ml',
    name: '250ml Honey Bottle',
    basePrice: 25.00,
    category: 'bottle',
    image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_8bdfb45a_wltxqk.jpg',
    spec: '250 ml'
  }
};

const SIZE_KEYS = Object.keys(SIZES);

// Short product descriptions per size for right-column alignment
const SIZE_DESCRIPTIONS = {
  sachet: 'A convenient box of 30 individual honey sachets, perfect for on-the-go sweetening, office use, and gifting. Each sachet is sealed fresh from our wild forest hives.',
  'gallon-4.5l': 'Our largest container — ideal for households, restaurants, and bulk buyers who want the best value. Pure, raw, and unfiltered from wild West African forest blossoms.',
  'gallon-2.5l': 'The perfect family-size gallon for daily use. Cold-extracted and unheated to preserve all natural enzymes, pollen, and active nutrients from forest hive to table.',
  'bottle-1l': 'A generous 1-litre glass bottle for everyday home use. 100% raw, additive-free, and sustainably sourced from wild hives across Ghana and West Africa.',
  'bottle-500ml': 'Our most popular retail size — the ideal everyday bottle. Raw, unfiltered, and packed with natural nutrients from wild African forest tree blossoms.',
  'bottle-250ml': 'A compact 250ml bottle — great for trying a new variety, gifting, or supplementing your daily wellness routine with pure raw honey.'
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, setCartOpen, products } = useCart();
  const sizeId = params.sizeId;
  const dbProdItem = products && products[sizeId];

  const size = SIZES[sizeId] || (dbProdItem ? {
    id: dbProdItem.id,
    name: dbProdItem.name || dbProdItem.id,
    basePrice: dbProdItem.price !== undefined ? Number(dbProdItem.price) : 0,
    category: dbProdItem.category || 'bottle',
    image: (dbProdItem.image && typeof dbProdItem.image === 'string' && dbProdItem.image.trim() !== '') ? dbProdItem.image : '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg',
    spec: dbProdItem.spec || ''
  } : null);
  const [selectedType, setSelectedType] = useState('multifloral');
  const [activeTab, setActiveTab] = useState('description');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [toast, setToast] = useState(null); // { message: string }
  const [carouselIndex, setCarouselIndex] = useState(0);

  const CARDS_PER_VIEW = 4;

  const showToast = (message) => {
    setToast({ message });
    setTimeout(() => setToast(null), 2500);
  };

  // Compute Adjacent Size Links for Top Bar Header Navigation
  const currentIndex = SIZE_KEYS.indexOf(sizeId);
  const prevSizeId = currentIndex > 0 ? SIZE_KEYS[currentIndex - 1] : SIZE_KEYS[SIZE_KEYS.length - 1];
  const nextSizeId = currentIndex < SIZE_KEYS.length - 1 ? SIZE_KEYS[currentIndex + 1] : SIZE_KEYS[0];

  const getProductPrice = (id, basePrice) => {
    return products && products[id] ? products[id].price : basePrice;
  };

  const isDeactivated = size && products && products[size.id] && products[size.id].isActive === false;

  const getTypeStockAndPrice = (key) => {
    const typeObj = HONEY_TYPES[key];
    const sizePrice = getProductPrice(size.id, size.basePrice);
    const modifier = typeObj ? (typeObj.priceModifiers[size.id] || 0) : 0;
    const totalPrice = sizePrice + modifier;

    const dbId = key === 'multifloral' ? size.id : key;
    const dbProd = products && products[dbId];
    
    let stock = dbProd ? dbProd.stockLevel : null;
    let isOutOfStock = false;
    
    if (isDeactivated) {
      isOutOfStock = true;
    }

    if (dbProd) {
      if (dbProd.isActive === false) isOutOfStock = true;
      if (dbProd.stockLevel !== undefined && dbProd.stockLevel !== null && dbProd.stockLevel <= 0) {
        isOutOfStock = true;
      }
    }

    return { totalPrice, stock, isOutOfStock };
  };

  if (!size) {
    return (
      <section className="product-detail-section" style={{ minHeight: '65vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
        <div className="container product-detail-not-found" style={{ textAlign: 'center', padding: '60px 20px', maxWidth: '500px' }}>
          <i className="fas fa-box-open" style={{ fontSize: '3rem', color: '#ffa200', marginBottom: '20px' }}></i>
          <h2>Product Not Found</h2>
          <p style={{ margin: '15px 0 25px 0', color: '#666' }}>The product size you are looking for does not exist in our catalog.</p>
          <Link href="/shop" className="detail-back-link">
            <i className="fas fa-arrow-left"></i> Back to Shop
          </Link>
        </div>
      </section>
    );
  }

  if (isDeactivated) {
    return (
      <section className="product-detail-section" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div className="container" style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center', padding: '44px 28px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 12px 35px rgba(208, 123, 0, 0.08)', border: '1px solid rgba(208, 123, 0, 0.15)' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#fff5f5', color: '#e53e3e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto', fontSize: '2rem' }}>
            <i className="fas fa-boxes-packing"></i>
          </div>
          
          <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, color: '#1a1a1a', marginBottom: '12px', lineHeight: 1.25 }}>
            This Product is Currently Out of Stock
          </h1>
          
          <p style={{ color: '#666666', fontSize: '1rem', lineHeight: '1.6', marginBottom: '28px' }}>
            Retail units for this size are currently out of stock. Need a wholesale quantity or custom batch?
          </p>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', width: '100%' }}>
            <Link href="/services" style={{ padding: '14px 28px', borderRadius: '50px', fontWeight: 700, backgroundColor: '#d07b00', color: '#ffffff', border: 'none', textDecoration: 'none', fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <i className="fas fa-truck-ramp-box"></i> Place a Bulk Order &rarr;
            </Link>
            <Link href="/shop" style={{ padding: '14px 28px', borderRadius: '50px', fontWeight: 600, border: '2px solid #1a1a1a', color: '#1a1a1a', textDecoration: 'none', fontSize: '0.95rem', backgroundColor: 'transparent', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              &larr; Back to Shop
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const typeObj = HONEY_TYPES[selectedType];
  const { totalPrice: price, stock: stockLevel, isOutOfStock: isSelectedTypeOutOfStock } = getTypeStockAndPrice(selectedType);

  const productName = selectedType === 'multifloral' 
    ? size.name 
    : `${size.name} — ${typeObj.name}`;

  const dbSizeImage = products && products[size.id]?.image;
  const sizeImage = dbSizeImage || size.image;
  const image = sizeImage;

  const handleAddToCart = () => {
    if (isSelectedTypeOutOfStock) return;
    const customId = selectedType === 'multifloral' ? size.id : `${size.id}-${selectedType}`;
    const customProduct = {
      id: customId,
      name: productName,
      price: price,
      image: image,
      spec: size.spec
    };
    addToCart(customId, customProduct);
    setCartOpen(true);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  // Related products carousel
  const relatedSizes = Object.values(SIZES).filter((s) => s.id !== size.id);
  const maxCarouselIndex = Math.max(0, relatedSizes.length - CARDS_PER_VIEW);

  const carouselPrev = () => setCarouselIndex((i) => Math.max(0, i - 1));
  const carouselNext = () => setCarouselIndex((i) => Math.min(maxCarouselIndex, i + 1));

  return (
    <section className="product-detail-section-loke">
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="loke-toast">
          <i className="fas fa-clock-rotate-left"></i>
          {toast.message}
        </div>
      )}

      <div className="container">

        {/* 1. TOP HEADER & BREADCRUMB NAVIGATION */}
        <div className="loke-top-header">
          <div className="loke-breadcrumbs">
            <Link href="/">Home</Link>
            <span className="sep">/</span>
            <Link href="/shop">Shop</Link>
            <span className="sep">/</span>
            <span className="current">{size.name}</span>
          </div>

          <div className="loke-prev-next-nav">
            <Link href={`/shop/${prevSizeId}`} className="nav-arrow-link">
              <i className="fas fa-chevron-left"></i> Previous
            </Link>
            <span className="dot">•</span>
            <Link href={`/shop/${nextSizeId}`} className="nav-arrow-link">
              Next <i className="fas fa-chevron-right"></i>
            </Link>
          </div>
        </div>

        {/* 2. MAIN HERO SPLIT (LEFT GALLERY + RIGHT DETAILS) */}
        <div className="loke-hero-grid">
          
          {/* LEFT: MAIN PRODUCT IMAGE FRAME + THUMBNAILS BELOW */}
          <div className="loke-gallery-col">
            <div className="loke-main-image-frame">
              <img
                src={image}
                alt={productName}
                className="loke-main-image"
                onError={(e) => {
                  e.target.src = 'https://placehold.co/600x600/ffffff/ffa200?text=The+Honey+Palace';
                }}
              />
              <button 
                className="loke-img-arrow prev" 
                onClick={() => router.push(`/shop/${prevSizeId}`)}
                title="Previous Container Size"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <button 
                className="loke-img-arrow next" 
                onClick={() => router.push(`/shop/${nextSizeId}`)}
                title="Next Container Size"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>

            {/* Container sizes thumbnails below main image */}
            <div className="loke-thumbnail-strip-below">
              {Object.values(SIZES).map((s) => {
                const isCurrent = s.id === size.id;
                const dbImg = products && products[s.id]?.image;
                const sImg = dbImg || s.image;
                return (
                  <div 
                    key={s.id}
                    className={`loke-thumb-item ${isCurrent ? 'active' : ''}`}
                    onClick={() => {
                      if (!isCurrent) router.push(`/shop/${s.id}`);
                    }}
                    title={`${s.name} (${s.spec})`}
                  >
                    <img src={sImg} alt={s.name} />
                    <span className="loke-thumb-label">{s.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: TITLE, RATING, PRICE, OPTION SELECTORS & CTAs */}
          <div className="loke-details-col">
            <h1 className="loke-product-title">{productName}</h1>

            {/* Short description for height alignment */}
            <p className="loke-short-desc">
              {SIZE_DESCRIPTIONS[sizeId] || 'Pure, raw, and sustainably sourced from wild West African forest hives. Unheated and unfiltered to preserve all natural enzymes and nutrients.'}
            </p>

            <div className="loke-rating-row">
              <div className="loke-stars">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
              <span className="loke-review-count">(12 customer reviews)</span>
            </div>

            <div className="loke-price-stock-row">
              <span className="loke-price">GHS {price.toFixed(2)}</span>
              <span className={`loke-stock-tag ${isSelectedTypeOutOfStock ? 'out' : 'in'}`}>
                {isSelectedTypeOutOfStock ? 'Out of Stock' : stockLevel !== null ? `${stockLevel} in stock` : 'In Stock'}
              </span>
            </div>

            {/* Honey Variety / Type Selector Grid */}
            <div className="loke-option-group">
              <label className="loke-option-label">
                Select Honey Variety:
              </label>
              <div className="loke-variety-grid">
                {Object.entries(HONEY_TYPES).map(([key, type]) => {
                  const { totalPrice, isOutOfStock } = getTypeStockAndPrice(key);
                  const isActive = selectedType === key;

                  return (
                    <button
                      key={key}
                      className={`loke-variety-btn ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedType(key);
                      }}
                    >
                      <span className="v-name">{type.name}</span>
                      <span className="v-price">GHS {totalPrice.toFixed(2)}</span>
                      {isOutOfStock && <span className="v-coming" style={{ color: '#e53e3e', backgroundColor: '#fff5f5', border: '1px solid #feb2b2' }}>Out of Stock</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="loke-actions-row">
              <button 
                className={`loke-btn-primary ${addedFeedback ? 'added' : ''}`}
                onClick={handleAddToCart}
                disabled={isSelectedTypeOutOfStock}
              >
                {addedFeedback ? (
                  <>
                    <i className="fas fa-check"></i> Added to Cart!
                  </>
                ) : isSelectedTypeOutOfStock ? (
                  'Out of Stock'
                ) : (
                  `Add to Cart — GHS ${price.toFixed(2)}`
                )}
              </button>

              <button 
                className="loke-btn-whatsapp"
                onClick={() => {
                  const msg = `Hi! I'd like to order: ${productName} (${size.spec}) — GHS ${price.toFixed(2)}`;
                  window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`, '_blank');
                }}
              >
                <i className="fab fa-whatsapp"></i> Order via WhatsApp
              </button>
            </div>

            {/* Bulk Order Banner if Out of Stock */}
            {isSelectedTypeOutOfStock && (
              <div style={{ marginTop: '20px', padding: '18px 20px', backgroundColor: '#fffaf0', border: '1.5px solid #ffe8b3', borderRadius: '16px', textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <i className="fas fa-truck-ramp-box" style={{ color: '#d07b00', fontSize: '1.1rem' }}></i>
                  <strong style={{ color: '#8a4b00', fontSize: '0.98rem' }}>Need this product in larger volume?</strong>
                </div>
                <p style={{ color: '#593902', fontSize: '0.9rem', margin: '0 0 12px 0', lineHeight: '1.5' }}>
                  We supply commercial gallons, wholesale quantities, and custom harvests directly from our forest hives.
                </p>
                <Link href="/services" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#d07b00', color: '#ffffff', padding: '10px 22px', borderRadius: '50px', fontSize: '0.88rem', fontWeight: 700, textDecoration: 'none' }}>
                  Place a Bulk Order &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* 3. CENTERED TABBED DETAILS SECTION (BELOW HERO SPLIT) */}
        <div className="loke-tabs-section">
          <div className="loke-tabs-nav">
            <button 
              className={`tab-link ${activeTab === 'description' ? 'active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              DESCRIPTION
            </button>
            <button 
              className={`tab-link ${activeTab === 'specs' ? 'active' : ''}`}
              onClick={() => setActiveTab('specs')}
            >
              BOTANICAL SPECS
            </button>
            <button 
              className={`tab-link ${activeTab === 'benefits' ? 'active' : ''}`}
              onClick={() => setActiveTab('benefits')}
            >
              HEALTH & WELLNESS
            </button>
            <button 
              className={`tab-link ${activeTab === 'shipping' ? 'active' : ''}`}
              onClick={() => setActiveTab('shipping')}
            >
              SHIPPING & RETURNS
            </button>
          </div>

          <div className="loke-tab-body">
            {activeTab === 'description' && (
              <div className="tab-pane">
                <h3>Product Details</h3>
                <p>
                  {SIZE_DESCRIPTIONS[sizeId]} Sourced directly from sustainably managed, wild forest hives across Ghana and West Africa, our honey remains 100% raw, unheated, and unfiltered to preserve delicate pollen grains, active royal jelly, and natural propolis enzymes.
                </p>
                <p style={{ marginTop: '16px' }}>
                  Whether enjoyed straight from a spoon, dissolved into hot water or teas, or used as a gourmet culinary sweetener, The Honey Palace Africa guarantees pure, authentic, additive-free quality in every batch.
                </p>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="tab-pane">
                <h3>Botanical Specifications</h3>
                <table className="loke-specs-table">
                  <tbody>
                    <tr>
                      <th>Floral Origin</th>
                      <td>Wild African Forest Blossoms</td>
                    </tr>
                    <tr>
                      <th>Processing Method</th>
                      <td>Cold-Extracted, Raw, Unheated & Unfiltered</td>
                    </tr>
                    <tr>
                      <th>Container Size</th>
                      <td>{size.name} ({size.spec})</td>
                    </tr>
                    <tr>
                      <th>Shelf Life</th>
                      <td>Indefinite / 3+ Years Unopened (Natural Non-Perishable Nectar)</td>
                    </tr>
                    <tr>
                      <th>Purity Certification</th>
                      <td>100% Pure Organic Nectar (Ghana Standards Authority Compliant)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'benefits' && (
              <div className="tab-pane">
                <h3>Health & Immunity Features</h3>
                <ul className="loke-features-list">
                  <li><i className="fas fa-check"></i> <strong>100% Raw & Natural:</strong> Contains zero added sugar, syrup, preservatives, or artificial additives.</li>
                  <li><i className="fas fa-check"></i> <strong>Active Antioxidants:</strong> Packed with natural polyphenols that neutralize oxidative stress.</li>
                  <li><i className="fas fa-check"></i> <strong>Antibacterial & Antimicrobial:</strong> Helps soothe sore throats, coughs, and seasonal allergies.</li>
                  <li><i className="fas fa-check"></i> <strong>Natural Sustained Energy:</strong> Provides healthy glycogen for athletic stamina and daily vitality.</li>
                  <li><i className="fas fa-check"></i> <strong>Sustainably Sourced:</strong> Directly empowers rural African beekeeping communities.</li>
                </ul>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="tab-pane">
                <h3>Shipping & Delivery Terms</h3>
                <p>
                  We offer fast, safe, and reliable doorstep delivery across Accra, Kumasi, and all major cities in Ghana, as well as bulk dispatch across West Africa.
                </p>
                <ul className="loke-features-list" style={{ marginTop: '16px' }}>
                  <li><i className="fas fa-truck"></i> <strong>Accra & Tema:</strong> Same-day or Next-day dispatch.</li>
                  <li><i className="fas fa-map-location-dot"></i> <strong>Nationwide Ghana:</strong> 24–48 hours door-to-door delivery.</li>
                  <li><i className="fas fa-shield-halved"></i> <strong>Glassware Protection:</strong> Specially packaged in reinforced shock-absorbent cushioning.</li>
                  <li><i className="fas fa-rotate-left"></i> <strong>100% Guarantee:</strong> Easy replacement or refund for damaged transit items.</li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* 4. RELATED PRODUCTS CAROUSEL (BOTTOM SECTION) */}
        <div className="loke-related-section">
          <div className="loke-related-header">
            <h2>Other Sizes</h2>
            <p>Explore our full range of raw, organic African honey containers</p>
          </div>

          <div className="loke-carousel-wrapper">
            <button 
              className="loke-carousel-arrow prev"
              onClick={carouselPrev}
              disabled={carouselIndex === 0}
            >
              <i className="fas fa-chevron-left"></i>
            </button>

            <div className="loke-carousel-track-outer">
              <div 
                className="loke-carousel-track"
                style={{ transform: `translateX(calc(-${carouselIndex * (100 / CARDS_PER_VIEW)}% - ${carouselIndex * 24}px))` }}
              >
                {relatedSizes.map((relSize) => {
                  const relPrice = getProductPrice(relSize.id, relSize.basePrice);
                  return (
                    <div 
                      key={relSize.id} 
                      className="loke-related-card" 
                      onClick={() => router.push(`/shop/${relSize.id}`)}
                    >
                      <div className="card-img-wrapper">
                        <img src={relSize.image} alt={relSize.name} />
                        <span className="card-badge">Organic</span>
                      </div>
                      <div className="card-info">
                        <h4 className="card-title">{relSize.name}</h4>
                        <div className="card-meta">
                          <span className="card-price">GHS {relPrice.toFixed(2)}</span>
                          <div className="card-stars">
                            <i className="fas fa-star"></i> 5.0
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button 
              className="loke-carousel-arrow next"
              onClick={carouselNext}
              disabled={carouselIndex >= maxCarouselIndex}
            >
              <i className="fas fa-chevron-right"></i>
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
