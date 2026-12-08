'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { PAYSTACK_PUBLIC_KEY } from '@/context/CartContext';
import '../../shop/shop.css';
import { 
  ShoppingBag, 
  Plus, 
  Minus, 
  CheckCircle, 
  ArrowRight, 
  X, 
  ShieldCheck, 
  AlertCircle, 
  Clock,
  ChevronRight,
  ChevronDown,
  Search,
  Gift,
  Package
} from 'lucide-react';

export default function ExpoBoothPage({ params }) {
  const unwrappedParams = React.use(params);
  const slug = unwrappedParams?.slug || '';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exhibition, setExhibition] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({}); // { [productId]: quantity }
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInputValue, setSearchInputValue] = useState('');

  // Checkout Modal State
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paying, setPaying] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  useEffect(() => {
    async function loadEvent() {
      try {
        setLoading(true);
        const res = await fetch(`/api/expo/${slug}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.message || 'Exhibition not found');
          return;
        }
        setExhibition(data.exhibition);
        setProducts(data.products || []);
      } catch (err) {
        setError(err.message || 'Failed to connect to exhibition portal');
      } finally {
        setLoading(false);
      }
    }
    if (slug) {
      loadEvent();
    }
  }, [slug]);

  // Cart operations
  const updateQuantity = (productId, delta) => {
    setCart((prev) => {
      const cur = prev[productId] || 0;
      const next = cur + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  // Search filtering
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(searchInputValue.trim());
  };

  const filteredPackages = useMemo(() => {
    const pkgs = (exhibition?.packages || []).filter(p => p.isActive !== false);
    if (!searchQuery) return pkgs;
    const q = searchQuery.toLowerCase();
    return pkgs.filter((pkg) => 
      pkg.name.toLowerCase().includes(q) || 
      (pkg.badge && pkg.badge.toLowerCase().includes(q)) ||
      (pkg.items && pkg.items.some(it => (it.product_name || '').toLowerCase().includes(q)))
    );
  }, [exhibition?.packages, searchQuery]);

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const q = searchQuery.toLowerCase();
    return products.filter((p) => 
      p.name.toLowerCase().includes(q) || 
      (p.spec && p.spec.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  }, [products, searchQuery]);

  const cartItemsList = useMemo(() => {
    return Object.keys(cart).map((key) => {
      if (key.startsWith('pkg-')) {
        const pkg = (exhibition?.packages || []).find((p) => p.id === key);
        if (!pkg) return null;
        const qty = cart[key];
        const boothPrice = Number(pkg.package_price || 0);
        const regularPrice = Number(pkg.regular_total || 0);
        const savings = Number(pkg.savings || 0);
        return {
          id: pkg.id,
          name: pkg.name,
          isPackage: true,
          badge: pkg.badge,
          items: pkg.items || [],
          boothPrice: boothPrice,
          regularPrice: regularPrice,
          savings: savings,
          quantity: qty,
          itemTotal: boothPrice * qty
        };
      }
      const prod = products.find((p) => p.id === key);
      if (!prod) return null;
      const qty = cart[key];
      return {
        ...prod,
        quantity: qty,
        itemTotal: prod.boothPrice * qty
      };
    }).filter(Boolean);
  }, [cart, products, exhibition?.packages]);

  const totalItems = cartItemsList.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItemsList.reduce((sum, item) => sum + item.itemTotal, 0);
  const totalSavings = cartItemsList.reduce((sum, item) => sum + (item.savings * item.quantity), 0);
  const rawSubtotal = totalAmount + totalSavings;

  // Paystack Checkout
  const handlePaystackPayment = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Please enter your Name and Phone Number for booth collection.');
      return;
    }

    if (totalItems === 0) {
      alert('Your booth bag is empty.');
      return;
    }

    setPaying(true);

    try {
      const PaystackPop = (await import('@paystack/inline-js')).default;
      const paystack = new PaystackPop();

      const cleanPhone = customerPhone.replace(/\s+/g, '');
      const cleanEmail = `${cleanPhone.replace(/\D/g, '')}@booth.thehoneypalaceafrica.com`;
      const amountInPesewas = Math.round(totalAmount * 100);

      paystack.newTransaction({
        key: PAYSTACK_PUBLIC_KEY,
        email: cleanEmail,
        amount: amountInPesewas,
        currency: 'GHS',
        metadata: {
          custom_fields: [
            { display_name: 'Customer Name', variable_name: 'customer_name', value: customerName.trim() },
            { display_name: 'Phone Number', variable_name: 'phone_number', value: cleanPhone },
            { display_name: 'Exhibition', variable_name: 'exhibition_name', value: exhibition.name },
            { display_name: 'Fulfillment', variable_name: 'fulfillment', value: 'Instant Booth Handover' }
          ]
        },
        onSuccess: async (transaction) => {
          try {
            const res = await fetch('/api/place-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customerName: customerName.trim(),
                customerPhone: cleanPhone,
                customerEmail: cleanEmail,
                deliveryType: 'booth_pickup',
                deliveryAddress: `Instant Table Handover at ${exhibition.name} (${exhibition.venue || 'Booth'})`,
                cartItems: cartItemsList.map(item => ({
                  id: item.id,
                  name: item.name,
                  quantity: item.quantity,
                  price: item.boothPrice,
                  isPackage: !!item.isPackage,
                  items: item.isPackage ? item.items : null
                })),
                subtotal: rawSubtotal,
                discountAmount: totalSavings,
                paymentMethod: 'Paystack MoMo/Card',
                paymentStatus: 'paid',
                paystackReference: transaction.reference,
                exhibitionId: exhibition.id,
                exhibitionName: exhibition.name,
                exhibitionSlug: exhibition.slug
              })
            });

            const resData = await res.json();
            setCompletedOrder({
              orderNumber: resData.orderNumber || transaction.reference.substring(0, 10).toUpperCase(),
              customerName: customerName.trim(),
              customerPhone: cleanPhone,
              reference: transaction.reference,
              items: cartItemsList,
              totalAmount: totalAmount,
              date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });

            setShowCheckout(false);
            setCart({});
          } catch (orderErr) {
            console.error('Failed to log order record:', orderErr);
            setCompletedOrder({
              orderNumber: transaction.reference.substring(0, 10).toUpperCase(),
              customerName: customerName.trim(),
              customerPhone: cleanPhone,
              reference: transaction.reference,
              items: cartItemsList,
              totalAmount: totalAmount,
              date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            setShowCheckout(false);
          } finally {
            setPaying(false);
          }
        },
        onCancel: () => {
          setPaying(false);
        }
      });
    } catch (payErr) {
      console.error('Payment initialization error:', payErr);
      alert('Could not start Mobile Money payment. Please try again or pay attendant directly.');
      setPaying(false);
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <>
        <PageHero 
          title="EXHIBITION BOOTH" 
          breadcrumbs={slug ? `EXPO / ${slug.toUpperCase()}` : 'EXPO'}
          tagline="Loading booth catalog and event pricing..."
          className="shop-hero expo-hero theme-dark-section" 
        />
        <div style={{ textAlign: 'center', padding: '100px 20px', background: '#ffffff' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid #ffa200',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px auto'
          }} />
          <p style={{ color: '#71717a', fontSize: '0.95rem', fontWeight: '600' }}>Loading official booth specials...</p>
        </div>
      </>
    );
  }

  // 2. Error State
  if (error || !exhibition) {
    return (
      <>
        <PageHero 
          title="EVENT NOT FOUND" 
          breadcrumbs="EXPO"
          tagline="The requested exhibition link could not be located."
          className="shop-hero expo-hero theme-dark-section" 
        />
        <div style={{ textAlign: 'center', padding: '80px 20px', background: '#ffffff' }}>
          <AlertCircle style={{ width: '48px', height: '48px', color: '#ef4444', margin: '0 auto 16px auto' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#18181b', marginBottom: '8px' }}>Exhibition Unavailable</h2>
          <p style={{ color: '#71717a', maxWidth: '420px', margin: '0 auto 24px auto', fontSize: '0.95rem' }}>
            {error || 'This exhibition is not currently listed or has been removed.'}
          </p>
          <Link href="/shop" className="product-btn-solid" style={{ display: 'inline-block', width: 'auto', padding: '12px 32px' }}>
            Browse Standard Shop
          </Link>
        </div>
      </>
    );
  }

  // 3. Closed State
  if (exhibition.isClosed) {
    return (
      <>
        <PageHero 
          title={exhibition.name.toUpperCase()} 
          breadcrumbs={`EXPO / ${slug.toUpperCase()}`}
          tagline="This exhibition has officially concluded."
          className="shop-hero expo-hero theme-dark-section" 
        />
        <div style={{ textAlign: 'center', padding: '80px 20px', background: '#ffffff' }}>
          <Clock style={{ width: '48px', height: '48px', color: '#ffa200', margin: '0 auto 16px auto' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#18181b', marginBottom: '8px' }}>Event Has Ended</h2>
          <p style={{ color: '#71717a', maxWidth: '480px', margin: '0 auto 24px auto', fontSize: '0.95rem' }}>
            The on-site booth for this exhibition is now closed. You can still order our premium raw honey online with doorstep delivery!
          </p>
          <Link href="/shop" className="product-btn-solid" style={{ display: 'inline-block', width: 'auto', padding: '12px 32px' }}>
            Shop Fresh Raw Honey Online
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      {/* 1. PageHero matching exact design of Shop Page (Compact Mobile Hero + Scroll Indicator) */}
      <PageHero 
        title={exhibition.name.toUpperCase()} 
        breadcrumbs={`EXPO / ${slug.toUpperCase()}`}
        tagline={exhibition.venue ? `${exhibition.venue} • Special Event Discount (${exhibition.discountPercent}% OFF) • Instant Table Handover` : `Special Event Discount (${exhibition.discountPercent}% OFF) • Instant Table Handover`}
        className="shop-hero expo-hero theme-dark-section" 
      >
        <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center' }}>
          <a 
            href="#booth-catalog" 
            className="expo-scroll-indicator"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById('booth-catalog');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            <span>Browse Booth Specials</span>
            <ChevronDown style={{ width: '15px', height: '15px' }} />
          </a>
        </div>
      </PageHero>

      {/* 2. Main Content Container matching Shop Page Layout */}
      <section id="booth-catalog" className="shop-main-content">
        <div className="container">
          
          {/* Subheader with Event Details, Gold Capsule Badge, and Search Bar */}
          <div className="shop-subheader" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: '700', color: '#18181b', margin: 0 }}>
                  Booth Specials
                </h2>
                {/* Gold Capsule Event Discount Tag with White Text */}
                <span style={{ 
                  background: '#ffa200', 
                  color: '#ffffff', 
                  padding: '6px 16px', 
                  borderRadius: '9999px', 
                  fontSize: '0.85rem', 
                  fontWeight: '700',
                  letterSpacing: '0.02em',
                  boxShadow: '0 2px 8px rgba(255, 162, 0, 0.3)'
                }}>
                  {exhibition.discountPercent}% Off All Booth Items
                </span>
              </div>
              <p style={{ color: '#71717a', fontSize: '0.9rem', margin: 0 }}>
                {exhibition.venue ? `Official booth pricing at ${exhibition.venue}. Instant collection at our table.` : 'Exclusive event pricing automatically applied. Pick up right at our booth.'}
              </p>
            </div>

            {/* Exact Search Bar from Shop Page */}
            <form onSubmit={handleSearchSubmit} className="shop-search-wrapper" style={{ margin: 0 }}>
              <input
                type="text"
                placeholder="Search booth products..."
                className="shop-search-input"
                value={searchInputValue}
                onChange={(e) => {
                  setSearchInputValue(e.target.value);
                  setSearchQuery(e.target.value.trim());
                }}
              />
              <button type="submit" className="shop-search-btn">
                Search
              </button>
            </form>
          </div>

          {/* EXCLUSIVE EVENT PACKAGES & BUNDLES (Featured Multi-Product Offers) */}
          {filteredPackages.length > 0 && (
            <div style={{ marginBottom: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ 
                      background: 'rgba(255, 162, 0, 0.15)', 
                      color: '#d97706', 
                      padding: '6px', 
                      borderRadius: '10px',
                      display: 'inline-flex'
                    }}>
                      <Gift style={{ width: '20px', height: '20px' }} />
                    </span>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#18181b', margin: 0 }}>
                      Exclusive Event Bundles & Packages
                    </h3>
                  </div>
                  <p style={{ color: '#71717a', fontSize: '0.88rem', margin: '4px 0 0 0' }}>
                    Curated multi-product bundles offering our highest event discounts &mdash; instant booth pickup!
                  </p>
                </div>
                <span style={{ 
                  fontSize: '0.8rem', 
                  fontWeight: '700', 
                  color: '#b45309', 
                  background: '#ffffff', 
                  border: '1.5px solid #ffa200', 
                  padding: '4px 12px', 
                  borderRadius: '9999px' 
                }}>
                  {filteredPackages.length} Special Bundle{filteredPackages.length === 1 ? '' : 's'} Available
                </span>
              </div>

              {/* Packages Cards Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '20px'
              }}>
                {filteredPackages.map((pkg) => {
                  const qtyInCart = cart[pkg.id] || 0;
                  return (
                    <div 
                      key={pkg.id} 
                      style={{
                        background: '#ffffff',
                        border: '1.5px solid #ffa200',
                        borderRadius: '18px',
                        padding: '22px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        boxShadow: '0 4px 16px rgba(255, 162, 0, 0.08)',
                        position: 'relative',
                        fontFamily: "'Poppins', sans-serif",
                        transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
                      }}
                    >
                      <div>
                        {/* Badges row: single line badges */}
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between', 
                          flexWrap: 'wrap',
                          gap: '8px', 
                          marginBottom: '14px' 
                        }}>
                          {pkg.badge && (
                            <span style={{
                              background: '#ffffff',
                              color: '#b45309',
                              border: '1.5px solid #ffa200',
                              fontSize: '0.75rem',
                              fontWeight: '800',
                              padding: '5px 12px',
                              borderRadius: '9999px',
                              textTransform: 'uppercase',
                              whiteSpace: 'nowrap',
                              letterSpacing: '0.03em',
                              display: 'inline-block'
                            }}>
                              {pkg.badge}
                            </span>
                          )}

                          {pkg.savings > 0 && (
                            <span style={{
                              background: '#ecfdf5',
                              color: '#047857',
                              border: '1px solid #a7f3d0',
                              fontSize: '0.75rem',
                              fontWeight: '800',
                              padding: '5px 12px',
                              borderRadius: '9999px',
                              whiteSpace: 'nowrap',
                              display: 'inline-block',
                              marginLeft: pkg.badge ? 'auto' : '0'
                            }}>
                              Save GHS {Number(pkg.savings).toFixed(2)} ({pkg.discount_percent}%)
                            </span>
                          )}
                        </div>

                        {/* Package Title */}
                        <h4 style={{ 
                          fontSize: '1.25rem', 
                          fontWeight: '800', 
                          color: '#18181b', 
                          margin: '0 0 14px 0', 
                          lineHeight: 1.3,
                          fontFamily: "'Poppins', sans-serif" 
                        }}>
                          {pkg.name}
                        </h4>

                        {/* Included Items Container: Pure White background with Cream outline */}
                        <div style={{
                          background: '#ffffff',
                          border: '1px solid #e4e4e7',
                          borderRadius: '14px',
                          padding: '14px 16px',
                          marginBottom: '18px',
                          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.02)'
                        }}>
                          <div style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: '800', 
                            color: '#b45309', 
                            textTransform: 'uppercase', 
                            letterSpacing: '0.05em', 
                            marginBottom: '10px' 
                          }}>
                            Bundle Includes ({pkg.items?.length || 0} Products):
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {pkg.items?.map((it, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.86rem' }}>
                                <span style={{ color: '#1f2937', fontWeight: '500' }}>
                                  <strong style={{ color: '#d97706', fontWeight: '700' }}>{it.quantity}x</strong> {it.product_name}
                                </span>
                                <span style={{ color: '#6b7280', fontSize: '0.82rem', fontWeight: '600' }}>
                                  ₵{((it.unit_price || 0) * (it.quantity || 1)).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        {/* Price Breakdown */}
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'baseline', 
                          justifyContent: 'space-between', 
                          marginBottom: '14px', 
                          paddingTop: '12px', 
                          borderTop: '1px solid #f3f4f6' 
                        }}>
                          <div>
                            <span style={{ 
                              fontSize: '0.72rem', 
                              color: '#6b7280', 
                              display: 'block', 
                              textTransform: 'uppercase', 
                              fontWeight: '700',
                              letterSpacing: '0.04em' 
                            }}>
                              Regular Total
                            </span>
                            <span style={{ 
                              textDecoration: 'line-through', 
                              color: '#9ca3af', 
                              fontSize: '0.95rem',
                              fontWeight: '600' 
                            }}>
                              GHS {Number(pkg.regular_total || 0).toFixed(2)}
                            </span>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <span style={{ 
                              fontSize: '0.72rem', 
                              color: '#047857', 
                              display: 'block', 
                              textTransform: 'uppercase', 
                              fontWeight: '800',
                              letterSpacing: '0.04em' 
                            }}>
                              Package Price
                            </span>
                            <span style={{ 
                              fontSize: '1.45rem', 
                              fontWeight: '900', 
                              color: '#18181b', 
                              letterSpacing: '-0.02em',
                              lineHeight: 1.1 
                            }}>
                              GHS {Number(pkg.package_price || 0).toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* Add to Cart / Qty Controls */}
                        {qtyInCart > 0 ? (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            background: '#ffa200',
                            borderRadius: '10px',
                            padding: '6px 12px',
                            boxShadow: '0 2px 8px rgba(255, 162, 0, 0.25)'
                          }}>
                            <button
                              type="button"
                              onClick={() => updateQuantity(pkg.id, -1)}
                              style={{
                                width: '32px',
                                height: '32px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#ffffff',
                                border: 'none',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                borderRadius: '6px',
                                cursor: 'pointer'
                              }}
                            >
                              <Minus style={{ width: '14px', height: '14px', color: '#18181b' }} />
                            </button>
                            <span style={{ fontWeight: '800', fontSize: '0.95rem', color: '#18181b' }}>
                              {qtyInCart} in Bag
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(pkg.id, 1)}
                              style={{
                                width: '32px',
                                height: '32px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#18181b',
                                color: '#ffffff',
                                borderRadius: '6px',
                                cursor: 'pointer'
                              }}
                            >
                              <Plus style={{ width: '14px', height: '14px' }} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateQuantity(pkg.id, 1)}
                            style={{
                              width: '100%',
                              background: '#ffa200',
                              color: '#18181b',
                              border: 'none',
                              padding: '12px',
                              borderRadius: '10px',
                              fontWeight: '800',
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              boxShadow: '0 2px 8px rgba(255, 162, 0, 0.25)',
                              transition: 'transform 0.1s ease'
                            }}
                          >
                            <ShoppingBag style={{ width: '16px', height: '16px' }} />
                            <span>Add Bundle to Bag</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section Heading for Individual Products if Packages exist */}
          {filteredPackages.length > 0 && (
            <div style={{ marginBottom: '20px', borderTop: '1px solid #f4f4f5', paddingTop: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ 
                  background: 'rgba(255, 162, 0, 0.15)', 
                  color: '#d97706', 
                  padding: '6px', 
                  borderRadius: '10px',
                  display: 'inline-flex'
                }}>
                  <ShoppingBag style={{ width: '18px', height: '18px' }} />
                </span>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#18181b', margin: 0 }}>
                  Individual Booth Products
                </h3>
              </div>
              <p style={{ color: '#71717a', fontSize: '0.88rem', margin: '4px 0 0 0' }}>
                Single honey jars, combs, and apiculture products discounted at {exhibition.discountPercent}% OFF.
              </p>
            </div>
          )}

          {/* Product Grid matching .shop-product-grid */}
          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#71717a' }}>
              <Search style={{ width: '40px', height: '40px', color: '#d4d4d8', margin: '0 auto 12px auto' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#18181b', marginBottom: '6px' }}>No products found</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>No booth items match &ldquo;{searchQuery}&rdquo;. Try clearing your search.</p>
              <button 
                type="button"
                onClick={() => { setSearchInputValue(''); setSearchQuery(''); }}
                className="product-btn-solid"
                style={{ display: 'inline-block', width: 'auto', marginTop: '16px', padding: '10px 24px' }}
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="shop-product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {filteredProducts.map((p) => {
                const qtyInCart = cart[p.id] || 0;
                return (
                  <div key={p.id} className="shop-product-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <div className="product-image-container" style={{ position: 'relative' }}>
                      <img
                        src={p.image || '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg'}
                        alt={p.name}
                        className="product-image-item"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg';
                        }}
                      />
                      {/* Products Discount Tag: Gold Capsule with White Text */}
                      {p.savings > 0 && (
                        <span style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          background: '#ffa200',
                          color: '#ffffff',
                          fontSize: '0.78rem',
                          fontWeight: '800',
                          padding: '5px 12px',
                          borderRadius: '9999px',
                          letterSpacing: '0.03em',
                          boxShadow: '0 2px 8px rgba(255, 162, 0, 0.45)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          lineHeight: '1'
                        }}>
                          {exhibition.discountPercent}% OFF
                        </span>
                      )}
                    </div>

                    <div className="product-details-box" style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                      <div className="product-info-top" style={{ display: 'block' }}>
                        <h3 className="product-title-text" style={{ marginBottom: '4px' }}>{p.name}</h3>
                      </div>
                      
                      <div className="product-meta-row" style={{ marginBottom: '10px' }}>
                        <span style={{ color: '#71717a', fontSize: '0.85rem' }}>{p.spec || p.category}</span>
                      </div>

                      {/* Pricing with Strikethrough */}
                      <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '8px' }}>
                          <span className="product-price-text" style={{ color: '#b45309', fontSize: '1.25rem', fontWeight: '800' }}>
                            GHS {p.boothPrice.toFixed(2)}
                          </span>
                          {p.savings > 0 && (
                            <span style={{ textDecoration: 'line-through', color: '#a1a1aa', fontSize: '0.9rem', fontWeight: '500' }}>
                              GHS {p.regularPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Add to Bag Controls */}
                      <div className="product-buttons-row" style={{ marginTop: 'auto', display: 'flex', width: '100%' }}>
                        {qtyInCart > 0 ? (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            background: '#f4f4f5',
                            borderRadius: '8px',
                            padding: '4px 8px',
                            border: '1px solid #e4e4e7'
                          }}>
                            <button
                              type="button"
                              onClick={() => updateQuantity(p.id, -1)}
                              style={{
                                width: '32px',
                                height: '32px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#ffffff',
                                border: '1px solid #d4d4d8',
                                borderRadius: '6px',
                                cursor: 'pointer'
                              }}
                            >
                              <Minus style={{ width: '14px', height: '14px', color: '#18181b' }} />
                            </button>
                            <span style={{ fontWeight: '800', fontSize: '0.95rem', color: '#18181b' }}>{qtyInCart}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(p.id, 1)}
                              style={{
                                width: '32px',
                                height: '32px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#18181b',
                                color: '#ffffff',
                                borderRadius: '6px',
                                cursor: 'pointer'
                              }}
                            >
                              <Plus style={{ width: '14px', height: '14px' }} />
                            </button>
                          </div>
                        ) : (
                          <button 
                            className="product-btn-solid"
                            style={{ width: '100%' }}
                            onClick={() => updateQuantity(p.id, 1)}
                          >
                            Add to Booth Bag
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </section>

            {/* 3. Floating Checkout Bar (Top row: items & savings up above pill; Bottom row: icon + price & pill button) */}
      {totalItems > 0 && (
        <div 
          className="theme-dark-section"
          style={{
            position: "fixed",
            bottom: "16px",
            left: "12px",
            right: "12px",
            maxWidth: "560px",
            margin: "0 auto",
            zIndex: 999,
            fontFamily: "'Poppins', sans-serif"
          }}
        >
          <div style={{
            background: "#18181b",
            border: "2px solid #ffa200",
            borderRadius: "20px",
            padding: "10px 16px 12px 16px",
            boxShadow: "0 12px 36px rgba(0, 0, 0, 0.6), 0 0 24px rgba(255, 162, 0, 0.25)",
            display: "flex",
            flexDirection: "column",
            gap: "6px"
          }}>
            {/* Top row: Goes up a bit, spanning cleanly above the collect at booth pill */}
            <div style={{ 
              fontSize: "0.8rem", 
              color: "#ffffff", 
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "5px",
              paddingLeft: "2px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
              <span style={{ color: "#ffffff" }}>
                {totalItems} {totalItems === 1 ? "item" : "items"} selected
              </span>
              {totalSavings > 0 && (
                <span style={{ color: "#ffffff", opacity: 0.92, fontWeight: "700" }}>
                  (You save GHS {totalSavings.toFixed(2)})
                </span>
              )}
            </div>

            {/* Bottom row: Shopping Bag Icon + Price on Left, Collect at Booth Pill on Right */}
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "rgba(255, 162, 0, 0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                }}>
                  <ShoppingBag style={{ width: "18px", height: "18px", color: "#ffa200" }} />
                </div>
                <div style={{ 
                  fontSize: "1.4rem", 
                  fontWeight: "900", 
                  color: "#ffffff", 
                  lineHeight: 1,
                  letterSpacing: "-0.02em",
                  fontFamily: "'Poppins', sans-serif"
                }}>
                  <span style={{ color: "#ffffff" }}>
                    GHS {totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Right: Only Pill is Collect at Booth */}
              <button
                type="button"
                onClick={() => setShowCheckout(true)}
                style={{
                  background: "#ffa200",
                  color: "#18181b",
                  border: "none",
                  padding: "11px 22px",
                  borderRadius: "9999px",
                  fontWeight: "800",
                  fontSize: "0.92rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  whiteSpace: "nowrap",
                  boxShadow: "0 4px 14px rgba(255, 162, 0, 0.4)",
                  flexShrink: 0,
                  transition: "transform 0.1s ease"
                }}
              >
                <span>Collect at Booth</span>
                <ArrowRight style={{ width: "16px", height: "16px" }} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Ultra-Lean Checkout Modal (Strictly No Delivery, Zero Emojis) */}
      {showCheckout && (
        <div 
          className="no-scrollbar"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            overflowY: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCheckout(false);
          }}
        >
          <div 
            className="no-scrollbar"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              maxWidth: '480px',
              width: '100%',
              padding: '24px 20px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              margin: 'auto'
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid #f4f4f5' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#18181b', margin: 0 }}>
                  Instant Booth Collection
                </h3>
                <p style={{ fontSize: '0.8rem', color: '#71717a', margin: '4px 0 0 0' }}>
                  Pay via Mobile Money or Card &bull; Collect right at our table
                </p>
              </div>
              <button 
                onClick={() => setShowCheckout(false)}
                style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', padding: '4px' }}
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            {/* Zero Delivery Notice */}
            <div style={{
              background: '#ffffff',
              border: '1px solid #e4e4e7',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '20px',
              fontSize: '0.85rem',
              color: '#18181b',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              <ShieldCheck style={{ width: '18px', height: '18px', color: '#ffa200', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ display: 'block', color: '#18181b', fontWeight: '700' }}>No Delivery Address Needed</strong>
                <span style={{ color: '#71717a' }}>Your items will be handed to you immediately at our table once payment is verified.</span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handlePaystackPayment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#18181b', marginBottom: '6px' }}>
                  Your Full Name:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kwame Mensah"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1px solid #d4d4d8',
                    fontSize: '0.95rem',
                    color: '#18181b',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#18181b', marginBottom: '6px' }}>
                  Phone / WhatsApp Number:
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 055 398 6269"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1px solid #d4d4d8',
                    fontSize: '0.95rem',
                    color: '#18181b',
                    outline: 'none',
                    fontFamily: 'monospace',
                    boxSizing: 'border-box'
                  }}
                />
                <span style={{ fontSize: '0.75rem', color: '#71717a', marginTop: '4px', display: 'block' }}>
                  Used for your digital pickup pass and SMS verification.
                </span>
              </div>

              {/* Order Summary */}
              <div style={{
                background: "#fafafa",
                borderRadius: "16px",
                padding: "16px",
                border: "1.5px solid #e4e4e7",
                fontSize: "0.85rem",
                fontFamily: "'Poppins', sans-serif"
              }}>
                {/* Items in Bag List */}
                <div style={{ marginBottom: "12px" }}>
                  {cartItemsList.map((item, idx) => (
                    <div key={idx} style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "flex-start", 
                      marginBottom: "10px",
                      paddingBottom: "10px",
                      borderBottom: idx === cartItemsList.length - 1 ? "none" : "1px dashed #e4e4e7"
                    }}>
                      <div style={{ flex: 1, minWidth: 0, paddingRight: "12px" }}>
                        <span style={{ fontWeight: "700", color: "#18181b", fontSize: "0.88rem", display: "block" }}>
                          {item.quantity}x {item.name}
                        </span>
                        {item.isPackage && item.items && (
                          <div style={{ 
                            marginTop: "6px", 
                            padding: "6px 10px", 
                            background: "#ffffff", 
                            borderRadius: "8px", 
                            border: "1px solid #e4e4e7",
                            fontSize: "0.72rem",
                            color: "#78350f"
                          }}>
                            <div style={{ fontWeight: "700", marginBottom: "3px", color: "#b45309", textTransform: "uppercase", fontSize: "0.68rem", letterSpacing: "0.03em" }}>
                              Package Includes ({item.items.length} products):
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                              {item.items.map((sub, sIdx) => (
                                <div key={sIdx} style={{ display: "flex", justifyContent: "space-between", color: "#4b5563" }}>
                                  <span><strong style={{ color: "#d97706" }}>{sub.quantity}x</strong> {sub.product_name}</span>
                                  <span style={{ color: "#9ca3af", fontWeight: "600" }}>₵{((sub.unit_price || 0) * (sub.quantity || 1)).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <span style={{ 
                        fontWeight: "800", 
                        color: "#18181b", 
                        fontSize: "0.92rem",
                        whiteSpace: "nowrap",
                        fontFamily: "'Poppins', sans-serif"
                      }}>
                        GHS {item.itemTotal.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Subtotal, Discounts, Fulfillment & Total */}
                <div style={{ borderTop: "1px solid #e4e4e7", paddingTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#71717a", fontSize: "0.84rem" }}>
                    <span>Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"}):</span>
                    <span style={{ fontWeight: "600", color: "#18181b", whiteSpace: "nowrap" }}>
                      GHS {rawSubtotal.toFixed(2)}
                    </span>
                  </div>

                  {totalSavings > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#047857", fontSize: "0.84rem", fontWeight: "700" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span>Event Discount:</span>
                        <span style={{ 
                          background: "#ecfdf5", 
                          color: "#047857", 
                          border: "1px solid #a7f3d0",
                          padding: "1px 6px", 
                          borderRadius: "4px", 
                          fontSize: "0.72rem",
                          fontWeight: "800"
                        }}>
                          {exhibition.discountPercent}% OFF
                        </span>
                      </span>
                      <span style={{ whiteSpace: "nowrap", fontWeight: "800" }}>
                        -GHS {totalSavings.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#71717a", fontSize: "0.84rem" }}>
                    <span>Fulfillment:</span>
                    <span style={{ 
                      color: "#047857", 
                      fontWeight: "700", 
                      background: "#ecfdf5",
                      padding: "2px 8px",
                      borderRadius: "6px",
                      border: "1px solid #a7f3d0",
                      fontSize: "0.75rem",
                      whiteSpace: "nowrap"
                    }}>
                      Free Table Handover (₵0.00)
                    </span>
                  </div>

                  <div style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "baseline", 
                    color: "#18181b", 
                    borderTop: "2px solid #e4e4e7", 
                    paddingTop: "12px",
                    marginTop: "4px"
                  }}>
                    <span style={{ fontSize: "1.05rem", fontWeight: "800" }}>Total to Pay:</span>
                    <span style={{ 
                      color: "#18181b", 
                      fontWeight: "900", 
                      fontSize: "1.4rem", 
                      fontFamily: "'Poppins', sans-serif",
                      letterSpacing: "-0.02em",
                      whiteSpace: "nowrap"
                    }}>
                      GHS {totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={paying}
                style={{
                  width: '100%',
                  background: '#ffa200',
                  color: '#18181b',
                  border: 'none',
                  padding: '14px',
                  borderRadius: '10px',
                  fontWeight: '800',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  opacity: paying ? 0.7 : 1
                }}
              >
                {paying ? (
                  <span>Connecting to Mobile Money...</span>
                ) : (
                  <>
                    <span>Pay GHS {totalAmount.toFixed(2)} via MoMo / Card</span>
                    <ChevronRight style={{ width: '18px', height: '18px' }} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. Digital Pickup Pass (Collection Screen - Zero Emojis) */}
      {completedOrder && (
        <div 
          className="no-scrollbar"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(6px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            overflowY: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          <div 
            className="no-scrollbar"
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              maxWidth: '420px',
              width: '100%',
              padding: '28px 20px',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              maxHeight: '90vh',
              overflowY: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              margin: 'auto'
            }}
          >
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#ecfdf5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
              border: '2px solid #a7f3d0'
            }}>
              <CheckCircle style={{ width: '36px', height: '36px' }} />
            </div>

            <p style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.1em', fontWeight: '800', color: '#b45309' }}>
              Payment Verified
            </p>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#18181b', margin: '4px 0 8px 0' }}>
              Ready for Table Collection
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#71717a', marginBottom: '20px' }}>
              Please show this screen to our booth attendant to collect your items.
            </p>

            <div style={{
              background: '#fafafa',
              border: '2px dashed #ffa200',
              borderRadius: '16px',
              padding: '18px',
              marginBottom: '20px'
            }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#71717a', fontWeight: '700', letterSpacing: '0.05em' }}>
                Pickup Pass Code
              </span>
              <p style={{ fontSize: '1.7rem', fontWeight: '900', color: '#b45309', fontFamily: 'monospace', margin: '4px 0' }}>
                #{completedOrder.orderNumber}
              </p>
              <p style={{ fontSize: '0.85rem', fontWeight: '700', color: '#18181b', margin: 0 }}>
                {completedOrder.customerName}
              </p>
              <p style={{ fontSize: '0.75rem', color: '#71717a', fontFamily: 'monospace', margin: '2px 0 0 0' }}>
                {completedOrder.customerPhone} &bull; {completedOrder.date}
              </p>
            </div>

            {/* SMS Receipt Confirmation Badge */}
            <div style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              borderRadius: '12px',
              padding: '10px 14px',
              marginBottom: '16px',
              color: '#065f46',
              fontSize: '0.78rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}>
              <CheckCircle style={{ width: '15px', height: '15px', color: '#059669', flexShrink: 0 }} />
              <span>SMS receipt sent to {completedOrder.customerPhone}</span>
            </div>

            {/* Items Summary */}
            <div style={{
              background: '#f4f4f5',
              borderRadius: '12px',
              padding: '12px 14px',
              textAlign: 'left',
              fontSize: '0.8rem',
              marginBottom: '20px'
            }}>
              <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#71717a', textTransform: 'uppercase', marginBottom: '6px' }}>
                Items to collect:
              </span>
              {completedOrder.items.map((it, idx) => (
                <div key={idx} style={{ marginBottom: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#18181b', fontWeight: '600', marginBottom: '2px' }}>
                    <span>{it.quantity}x {it.name}</span>
                    <span style={{ color: '#b45309', fontFamily: 'monospace' }}>GHS {(it.boothPrice * it.quantity).toFixed(2)}</span>
                  </div>
                  {it.isPackage && it.items && (
                    <div style={{ fontSize: '0.72rem', color: '#71717a', paddingLeft: '8px' }}>
                      Bundle: {it.items.map(sub => `${sub.quantity}x ${sub.product_name}`).join(' + ')}
                    </div>
                  )}
                </div>
              ))}
              <div style={{ borderTop: '1px solid #e4e4e7', marginTop: '6px', paddingTop: '6px', display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: '#18181b' }}>
                <span>Total Paid:</span>
                <span>GHS {completedOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCompletedOrder(null)}
              style={{
                width: '100%',
                background: '#18181b',
                color: '#ffffff',
                border: 'none',
                padding: '12px',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              Done / Shop More
            </button>
          </div>
        </div>
      )}
    </>
  );
}
