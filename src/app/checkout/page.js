'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart, WHATSAPP_PHONE, PAYSTACK_PUBLIC_KEY } from '@/context/CartContext';
import PageHero from '@/components/PageHero';
import './checkout.css';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal, updateQuantity, removeFromCart, clearCart, products } = useCart();

  // 1. Billing Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phonePrefix, setPhonePrefix] = useState('+233');
  const [phoneBody, setPhoneBody] = useState('');
  const [address, setAddress] = useState('');
  const [country, setCountry] = useState('Ghana');
  const [stateName, setStateName] = useState('');
  const [cityName, setCityName] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [deliveryType, setDeliveryType] = useState('delivery'); // 'delivery' | 'pickup'

  // 2. Payment Method (Static Indicator)
  const paymentMethod = 'paystack';

  // 3. Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0); // in GHS
  const [couponApplied, setCouponApplied] = useState(false);
  const [activePromo, setActivePromo] = useState(null);

  // 4. Checkout Logic State
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);

  // Store settings integration state
  const [storeStatus, setStoreStatus] = useState({ isStoreOpen: true, isBusyMode: false });
  const [loadingStoreStatus, setLoadingStoreStatus] = useState(true);

  useEffect(() => {
    async function checkStoreStatus() {
      try {
        const res = await fetch('/api/store-settings');
        if (res.ok) {
          const data = await res.json();
          setStoreStatus(data);
        }
      } catch (err) {
        console.error("Error fetching store status:", err);
      } finally {
        setLoadingStoreStatus(false);
      }
    }
    checkStoreStatus();
  }, []);

  const handleHeaderClick = (targetStep) => {
    if (targetStep <= maxStep) {
      setStep(targetStep);
    }
  };

  const goToStep2 = () => {
    if (!name.trim()) {
      alert('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }
    if (!phoneBody.trim()) {
      alert('Please enter your phone number.');
      return;
    }
    setStep(2);
    setMaxStep((prev) => Math.max(prev, 2));
  };

  const goToStep3 = () => {
    if (deliveryType === 'delivery') {
      if (!address.trim()) {
        alert('Please enter your physical address.');
        return;
      }
      if (!stateName.trim()) {
        alert('Please enter your state or region.');
        return;
      }
      if (!cityName.trim()) {
        alert('Please enter your city.');
        return;
      }
      if (!zipCode.trim()) {
        alert('Please enter your zip or postal code.');
        return;
      }
    }
    setStep(3);
    setMaxStep((prev) => Math.max(prev, 3));
  };

  // Dynamic values
  const deliveryFee = 0.0; // Delivery fee is calculated and charged separately after the order is reviewed
  const finalTotal = Math.max(0, subtotal + deliveryFee - appliedDiscount);
  // Apply Coupon from Firestore
  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/validate-promo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          code: couponCode,
          subtotal: subtotal
        })
      });

      // Handle non-JSON or error status codes gracefully
      if (!res.ok) {
        let errMsg = 'Failed to validate promo code.';
        try {
          const contentType = res.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const data = await res.json();
            errMsg = data.message || errMsg;
          } else {
            errMsg = `Server error (${res.status}): ${res.statusText || 'Endpoint unavailable'}`;
          }
        } catch (_) {}
        alert(errMsg);
        setCouponCode('');
        return;
      }

      const data = await res.json();
      if (!data.success) {
        alert(data.message || 'Failed to validate promo code.');
        setCouponCode('');
        return;
      }

      const promo = data.promo;
      setActivePromo(promo);
      setCouponApplied(true);
      
      let calcDiscount = 0;
      if (promo.discountType === 'percentage') {
        calcDiscount = subtotal * (promo.discountValue / 100);
      } else {
        calcDiscount = promo.discountValue;
      }
      setAppliedDiscount(calcDiscount);

      alert(`Promo code "${promo.code}" applied successfully! You got a discount of ₵${calcDiscount.toFixed(2)}.`);
    } catch (err) {
      console.error(err);
      alert('Error connecting to the validation service.');
    } finally {
      setLoading(false);
    }
  };

  // Pay for products now via Paystack; delivery fee is quoted separately by admin
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) return;

    const fullPhone = `${phonePrefix} ${phoneBody}`;
    const amountToPay = Math.max(0, subtotal - appliedDiscount); // products total, no delivery

    const saveOrder = async (paystackReference) => {
      const orderPayload = {
        customerName: name,
        customerEmail: email,
        customerPhone: fullPhone,
        deliveryAddress: deliveryType === 'pickup' ? 'Self Pickup — Amrahia Warehouse' : `${address}, ${cityName}, ${stateName}, ${country}`,
        deliveryType: deliveryType,
        cartItems: [...cart],
        subtotal: subtotal,
        discountAmount: appliedDiscount,
        promoId: activePromo ? activePromo.id : null,
        promoCode: activePromo ? activePromo.code : null,
        paymentMethod: 'Paystack',
        paymentStatus: 'paid',
        paystackReference: paystackReference,
      };

      const response = await fetch('/api/place-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await response.json();

      if (data.success) {
        clearCart();
        router.push(`/checkout/success?orderNumber=${data.orderNumber}&total=${amountToPay}&name=${encodeURIComponent(name)}&ref=${paystackReference}&type=${deliveryType}`);
      } else {
        alert(data.message || 'Payment was received but order could not be saved. Please contact us.');
      }
    };

    // Launch Paystack inline popup
    setLoading(true);
    try {
      const PaystackPop = (await import('@paystack/inline-js')).default;
      const paystack = new PaystackPop();
      paystack.newTransaction({
        key: PAYSTACK_PUBLIC_KEY,
        email: email,
        amount: Math.round(amountToPay * 100), // pesewas
        currency: 'GHS',
        label: `The Honey Palace — Products`,
        metadata: {
          custom_fields: [
            { display_name: 'Customer Name', variable_name: 'customer_name', value: name },
            { display_name: 'Phone', variable_name: 'phone', value: fullPhone },
            { display_name: 'Delivery Type', variable_name: 'delivery_type', value: deliveryType },
          ]
        },
        onSuccess: async (transaction) => {
          setLoading(true);
          try {
            await saveOrder(transaction.reference);
          } catch (err) {
            console.error('Order save failed after payment:', err);
            alert(`Payment successful (ref: ${transaction.reference}), but we had an issue saving your order. Please WhatsApp us with this reference!`);
          } finally {
            setLoading(false);
          }
        },
        onCancel: () => {
          setLoading(false);
        },
      });
    } catch (err) {
      console.error('Paystack failed to load:', err);
      alert('Payment service unavailable. Please try WhatsApp checkout.');
      setLoading(false);
    }
  };

  // WhatsApp checkout fallback
  const handleWhatsAppCheckout = () => {
    if (cart.length === 0) return;

    const fullPhone = phoneBody ? `${phonePrefix} ${phoneBody}` : '';
    let message = `*NEW ORDER - THE HONEY PALACE AFRICA* 🍯\n\n`;
    message += `Hello! I would like to place an order for the following honey products:\n\n`;

    cart.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      message += `• *${item.quantity}x ${item.name}* (₵${item.price.toFixed(2)} each)\n  Subtotal: ₵${itemTotal.toFixed(2)}\n\n`;
    });

    message += `------------------------------------\n`;
    message += `*Subtotal: ₵${subtotal.toFixed(2)}*\n`;
    message += `*Delivery Fee: ₵${deliveryFee.toFixed(2)}*\n`;
    if (appliedDiscount > 0) {
      const discountLabel = activePromo && activePromo.discountType === 'percentage' 
        ? `Discount (${activePromo.discountValue}%):` 
        : 'Discount:';
      message += `*${discountLabel} -₵${appliedDiscount.toFixed(2)}*\n`;
    }
    message += `*Grand Total: ₵${finalTotal.toFixed(2)}*\n\n`;
    message += `Customer Name: *${name || 'Guest Customer'}*\n`;
    if (fullPhone) message += `Phone: *${fullPhone}*\n`;
    if (email) message += `Email: *${email}*\n`;
    message += `Shipping Location: *${address || 'Address Not Set'}, ${cityName || ''}, ${stateName || ''}, ${country}*\n`;
    message += `Address Type: *${deliveryType.toUpperCase()}*\n`;
    message += `Payment Selection: *${paymentMethod.toUpperCase()} (WhatsApp Invoice)*\n\n`;
    message += `Please confirm product availability and courier delivery timelines to my location. Thank you!`;

    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodedText}`;

    window.open(whatsappUrl, '_blank');
  };

  return (
    <>
      {/* Dynamic light theme body injector layout */}
      <PageHero title="CHECKOUT" className="contact-hero theme-dark-section" />

      <section className="checkout-container" data-theme="light">
        <div className="container">
          {/* Store status warnings */}
          {!loadingStoreStatus && !storeStatus.isStoreOpen && (
            <div className="store-status-banner error" style={{
              background: '#fef2f2',
              border: '1px solid #f87171',
              borderRadius: '12px',
              padding: '16px 20px',
              color: '#991b1b',
              fontSize: '0.95rem',
              fontWeight: '600',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <i className="fas fa-circle-exclamation" style={{ fontSize: '1.4rem', color: '#dc2626' }}></i>
              <div>
                <strong>Online Ordering Suspended:</strong> We are currently not accepting online orders at this time. Please check back later!
              </div>
            </div>
          )}

          {!loadingStoreStatus && storeStatus.isStoreOpen && storeStatus.isBusyMode && (
            <div className="store-status-banner warning" style={{
              background: '#fffbeb',
              border: '1px solid #fbbf24',
              borderRadius: '12px',
              padding: '16px 20px',
              color: '#92400e',
              fontSize: '0.95rem',
              fontWeight: '600',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <i className="fas fa-triangle-exclamation" style={{ fontSize: '1.4rem', color: '#d97706' }}></i>
              <div>
                <strong>High Demand Notice:</strong> Our delivery lines are currently experiencing high volume. Your order may take slightly longer to process. Thank you for your patience!
              </div>
            </div>
          )}

          {cart.length === 0 ? (
            /* Empty Cart checkout state */
            <div className="checkout-card" style={{ textAlign: 'center', padding: '80px 30px', maxWidth: '600px', margin: '0 auto' }}>
              <i className="fas fa-shopping-basket" style={{ fontSize: '4rem', color: '#0a5c36', marginBottom: '24px' }}></i>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '12px', color: '#18181b' }}>Your Cart is Empty</h2>
              <p style={{ color: '#52525b', fontSize: '1.05rem', marginBottom: '32px', lineHeight: '1.6' }}>
                There are currently no products in your shopping cart. Browse our organic honey products to add them to your cart before proceeding.
              </p>
              <button 
                onClick={() => router.push('/shop')} 
                className="btn-place-order" 
                style={{ display: 'inline-flex', width: 'auto', padding: '16px 40px' }}
              >
                Go to Shop <i className="fas fa-arrow-right" style={{ marginLeft: '8px' }}></i>
              </button>
            </div>
          ) : (
            /* Main two-column checkout layout */
            <form onSubmit={handlePlaceOrder} className="checkout-layout-grid">
              
              {/* Left Column: Collapsible Accordion Panels */}
              <div className="checkout-accordion">
                
                {/* Section 1: Personal Information */}
                <div className={`checkout-accordion-item ${step === 1 ? 'active' : ''} ${maxStep > 1 ? 'completed' : ''}`}>
                  <div className="checkout-accordion-header" onClick={() => handleHeaderClick(1)}>
                    <div className="checkout-accordion-header-left">
                      <div className="accordion-step-badge">
                        {maxStep > 1 && step !== 1 ? <i className="fas fa-check"></i> : '1'}
                      </div>
                      <h3 className="accordion-title">Personal Information</h3>
                    </div>
                    {maxStep > 1 && step !== 1 && (
                      <div className="checkout-accordion-header-right">
                        <button type="button" className="accordion-edit-btn" onClick={(e) => { e.stopPropagation(); setStep(1); }}>Edit</button>
                      </div>
                    )}
                  </div>

                  {step !== 1 && maxStep > 1 && (
                    <div className="accordion-summary-box">
                      <span className="summary-value">{name}</span>
                      <span className="summary-divider">•</span>
                      <span className="summary-value">{email}</span>
                      <span className="summary-divider">•</span>
                      <span className="summary-value">{phonePrefix} {phoneBody}</span>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="accordion-content-box">
                      <div className="checkout-form-group">
                        <div className="checkout-field">
                          <label htmlFor="full-name">Full Name *</label>
                          <input 
                            type="text" 
                            id="full-name" 
                            className="checkout-input-capsule" 
                            required 
                            placeholder="John Doe" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)}
                          />
                        </div>

                        <div className="checkout-form-row">
                          <div className="checkout-field">
                            <label htmlFor="email">Email Address *</label>
                            <input 
                              type="email" 
                              id="email" 
                              className="checkout-input-capsule" 
                              required 
                              placeholder="john@example.com" 
                              value={email} 
                              onChange={(e) => setEmail(e.target.value)}
                            />
                          </div>

                          <div className="checkout-field">
                            <label htmlFor="phone">Phone Number *</label>
                            <div className="phone-input-group">
                              <select 
                                className="phone-prefix-select" 
                                value={phonePrefix} 
                                onChange={(e) => setPhonePrefix(e.target.value)}
                              >
                                <option value="+233">GH (+233)</option>
                                <option value="+234">NG (+234)</option>
                                <option value="+1">US (+1)</option>
                                <option value="+44">UK (+44)</option>
                              </select>
                              <input 
                                type="tel" 
                                id="phone" 
                                className="phone-input-field" 
                                required 
                                placeholder="55 454 8978" 
                                value={phoneBody} 
                                onChange={(e) => setPhoneBody(e.target.value)}
                              />
                            </div>
                          </div>
                        </div>

                        <button 
                          type="button" 
                          className="btn-place-order" 
                          onClick={goToStep2}
                          style={{ width: '100%', marginTop: '12px' }}
                        >
                          Continue to Shipping <i className="fas fa-arrow-right" style={{ marginLeft: '6px' }}></i>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 2: Delivery & Shipping */}
                <div className={`checkout-accordion-item ${step === 2 ? 'active' : ''} ${maxStep > 2 ? 'completed' : ''} ${maxStep < 2 ? 'disabled' : ''}`}>
                  <div className="checkout-accordion-header" onClick={() => handleHeaderClick(2)}>
                    <div className="checkout-accordion-header-left">
                      <div className="accordion-step-badge">
                        {maxStep > 2 && step !== 2 ? <i className="fas fa-check"></i> : '2'}
                      </div>
                      <h3 className="accordion-title">Delivery & Shipping</h3>
                    </div>
                    {maxStep > 2 && step !== 2 && (
                      <div className="checkout-accordion-header-right">
                        <button type="button" className="accordion-edit-btn" onClick={(e) => { e.stopPropagation(); setStep(2); }}>Edit</button>
                      </div>
                    )}
                  </div>

                  {step !== 2 && maxStep > 2 && (
                    <div className="accordion-summary-box">
                      {deliveryType === 'pickup' ? (
                        <span className="summary-value">Self Pickup (Free)</span>
                      ) : (
                        <>
                          <span className="summary-value">Delivery (Fee calculated after order)</span>
                          <span className="summary-divider">•</span>
                          <span className="summary-value">{address}, {cityName}, {stateName}, {country}</span>
                        </>
                      )}
                    </div>
                  )}

                  {step === 2 && (
                    <div className="accordion-content-box">
                      <div className="checkout-form-group">
                        <div className="checkout-field">
                          <label>Select Delivery Method *</label>
                          <div className="delivery-options-grid">
                            <div 
                              className={`delivery-radio-label ${deliveryType === 'delivery' ? 'active' : ''}`}
                              onClick={() => setDeliveryType('delivery')}
                            >
                              <span className="radio-circle"></span>
                              <span className="radio-text-title">Delivery</span>
                              <span className="radio-text-subtitle">Fee will be sent to you before proceeding with payment</span>
                            </div>

                            <div 
                              className={`delivery-radio-label ${deliveryType === 'pickup' ? 'active' : ''}`}
                              onClick={() => setDeliveryType('pickup')}
                            >
                              <span className="radio-circle"></span>
                              <span className="radio-text-title">Self Pickup</span>
                              <span className="radio-text-subtitle">Collect at facility (Free)</span>
                            </div>
                          </div>
                        </div>

                        {deliveryType === 'delivery' && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', marginTop: '8px' }}>
                            <div className="checkout-field">
                              <label htmlFor="address">Address *</label>
                              <input 
                                type="text" 
                                id="address" 
                                className="checkout-input-capsule" 
                                required 
                                placeholder="Inside Greenfield Estate, House No. 24" 
                                value={address} 
                                onChange={(e) => setAddress(e.target.value)}
                              />
                            </div>

                            <div className="checkout-form-row">
                              <div className="checkout-field">
                                <label htmlFor="country">Country *</label>
                                <select 
                                  id="country" 
                                  className="checkout-input-capsule" 
                                  value={country} 
                                  onChange={(e) => setCountry(e.target.value)}
                                  style={{ cursor: 'pointer' }}
                                  required
                                >
                                  <option value="Ghana">Ghana</option>
                                  <option value="Nigeria">Nigeria</option>
                                  <option value="United States">United States</option>
                                  <option value="United Kingdom">United Kingdom</option>
                                  <option value="Canada">Canada</option>
                                </select>
                              </div>

                              <div className="checkout-field">
                                <label htmlFor="state">State / Region *</label>
                                <input 
                                  type="text" 
                                  id="state" 
                                  className="checkout-input-capsule" 
                                  required 
                                  placeholder="Greater Accra" 
                                  value={stateName} 
                                  onChange={(e) => setStateName(e.target.value)}
                                />
                              </div>
                            </div>

                            <div className="checkout-form-row">
                              <div className="checkout-field">
                                <label htmlFor="city">City *</label>
                                <input 
                                  type="text" 
                                  id="city" 
                                  className="checkout-input-capsule" 
                                  required 
                                  placeholder="Amrahia" 
                                  value={cityName} 
                                  onChange={(e) => setCityName(e.target.value)}
                                />
                              </div>

                              <div className="checkout-field">
                                <label htmlFor="zip">Zip / Postal Code *</label>
                                <input 
                                  type="text" 
                                  id="zip" 
                                  className="checkout-input-capsule" 
                                  required 
                                  placeholder="00233" 
                                  value={zipCode} 
                                  onChange={(e) => setZipCode(e.target.value)}
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="checkout-actions-block" style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '12px', padding: 0 }}>
                          <button 
                            type="button" 
                            className="btn-place-order-whatsapp" 
                            onClick={() => setStep(1)} 
                            style={{ flex: 1, padding: '14px 20px', height: 'auto', display: 'flex', minHeight: '52px' }}
                          >
                            <i className="fas fa-arrow-left"></i> Back
                          </button>
                          <button 
                            type="button" 
                            className="btn-place-order" 
                            onClick={goToStep3}
                            style={{ flex: 2, padding: '14px 24px', fontFamily: 'inherit', fontSize: '0.95rem' }}
                          >
                            Continue to Payment <i className="fas fa-arrow-right" style={{ marginLeft: '6px' }}></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 3: Secure Payment */}
                <div className={`checkout-accordion-item ${step === 3 ? 'active' : ''} ${maxStep < 3 ? 'disabled' : ''}`}>
                  <div className="checkout-accordion-header" onClick={() => handleHeaderClick(3)}>
                    <div className="checkout-accordion-header-left">
                      <div className="accordion-step-badge">3</div>
                      <h3 className="accordion-title">Secure Payment</h3>
                    </div>
                  </div>

                  {step === 3 && (
                    <div className="accordion-content-box">
                      
                      {/* Integrated Order Review Section (Mobile only, hidden on desktop) */}
                      <div className="checkout-step3-order-summary">
                        <div className="checkout-card-header" style={{ marginTop: 0, marginBottom: '20px', borderBottom: '1.5px solid #f4f4f5', paddingBottom: '12px' }}>
                          <h2 style={{ fontFamily: 'Tango Sans, Outfit, sans-serif', fontSize: '1.3rem', fontWeight: 800, color: '#18181b', margin: 0 }}>Your Order</h2>
                        </div>
                        
                        {/* Product List Lines */}
                        <div className="checkout-order-items">
                          {cart.map((item) => {
                            const lastDashIndex = item.id.lastIndexOf('-');
                            const sizeId = lastDashIndex !== -1 ? item.id.substring(0, lastDashIndex) : item.id;
                            const typeId = lastDashIndex !== -1 ? item.id.substring(lastDashIndex + 1) : '';
                            const dbProductId = typeId === 'multifloral' ? sizeId : typeId;
                            const dbProduct = products && products[dbProductId];
                            const displayImage = (dbProduct && dbProduct.image) || item.image;
                            const stockLevel = dbProduct ? dbProduct.stockLevel : null;

                            return (
                              <div className="checkout-order-item" key={item.id}>
                                <button 
                                  type="button"
                                  className="order-item-remove-btn" 
                                  onClick={() => removeFromCart(item.id)}
                                  aria-label="Remove Item"
                                >
                                  <i className="fas fa-times"></i>
                                </button>

                                <div className="order-item-img-container">
                                  <img 
                                    src={displayImage} 
                                    alt={item.name} 
                                    className="order-item-img"
                                    onError={(e) => { e.target.src = 'https://placehold.co/100x100/141006/ffa200?text=Honey'; }}
                                  />
                                </div>

                                <div className="order-item-content">
                                  <div className="order-item-title-row">
                                    <h3 className="order-item-name">{item.name}</h3>
                                  </div>

                                  {stockLevel !== null && stockLevel !== undefined && (
                                    <div style={{ fontSize: '11px', marginTop: '2px', marginBottom: '4px' }}>
                                      {stockLevel === 0 ? (
                                        <span style={{ color: '#ef4444', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                          <i className="fas fa-times-circle"></i> Out of stock
                                        </span>
                                      ) : stockLevel <= 10 ? (
                                        <span style={{ color: '#f59e0b', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                          <i className="fas fa-exclamation-triangle"></i> Only {stockLevel} left
                                        </span>
                                      ) : (
                                        <span style={{ color: '#10b981', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                          <i className="fas fa-check-circle"></i> {stockLevel} in stock
                                        </span>
                                      )}
                                    </div>
                                  )}
                                  
                                  <div className="order-item-price">₵{(item.price * item.quantity).toFixed(2)}</div>

                                  <div className="order-item-controls-row">
                                    <select className="order-item-spec-select" readOnly value="spec">
                                      <option value="spec">{item.spec}</option>
                                    </select>

                                    <div className="order-qty-capsule">
                                      <button 
                                        type="button" 
                                        className="order-qty-btn" 
                                        onClick={() => updateQuantity(item.id, -1)}
                                      >
                                        <i className="fas fa-minus"></i>
                                      </button>
                                      <span className="order-qty-val">{item.quantity}</span>
                                      <button 
                                        type="button" 
                                        className="order-qty-btn" 
                                        onClick={() => updateQuantity(item.id, 1)}
                                      >
                                        <i className="fas fa-plus"></i>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Coupon Code section */}
                        <div className="coupon-wrapper">
                          <input 
                            type="text" 
                            placeholder="Coupon Code" 
                            className="coupon-input"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            disabled={couponApplied}
                          />
                          <button 
                            type="button"
                            onClick={handleApplyCoupon}
                            className="btn-apply-coupon"
                            disabled={couponApplied}
                          >
                            {couponApplied ? 'Applied' : 'Apply Code'}
                          </button>
                        </div>

                        {/* Pricing Summary list */}
                        <div className="checkout-summary-block" style={{ marginBottom: '24px' }}>
                          <div className="checkout-summary-row">
                            <span>Subtotal:</span>
                            <span>₵{subtotal.toFixed(2)}</span>
                          </div>

                          <div className="checkout-summary-row">
                            <span>Delivery:</span>
                            <span>₵{deliveryFee.toFixed(2)}</span>
                          </div>

                          {appliedDiscount > 0 && (
                            <div className="checkout-summary-row" style={{ color: '#25d366' }}>
                              <span>
                                {activePromo && activePromo.discountType === 'percentage'
                                  ? `Discount (${activePromo.discountValue}%):`
                                  : 'Discount:'}
                              </span>
                              <span>-₵{appliedDiscount.toFixed(2)}</span>
                            </div>
                          )}

                          <div className="checkout-summary-row total-row">
                            <span>Total:</span>
                            <span>₵{finalTotal.toFixed(2)}</span>
                          </div>

                          <div className="paystack-static-banner" style={{ border: 'none', background: 'none', padding: 0 }}>
                            <div className="paystack-banner-text" style={{ fontSize: '0.98rem', marginBottom: '24px' }}>
                              <i className="fas fa-shield-halved" style={{ color: '#0a5c36', marginRight: '8px', fontSize: '1.2rem' }}></i>
                              Your details are saved. You will pay for your products now via <strong>Paystack</strong>. A separate delivery fee will be quoted and sent to you via SMS &amp; Email after we confirm your order:
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="payment-channels-showcase" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}>
                          <div className="payment-channel-badge">
                            <i className="fab fa-cc-visa" style={{ color: '#1a1f71' }}></i>
                            <span>VISA</span>
                          </div>
                          <div className="payment-channel-badge">
                            <i className="fab fa-cc-mastercard" style={{ color: '#eb001b' }}></i>
                            <span>MasterCard</span>
                          </div>
                          <div className="payment-channel-badge">
                            <i className="fab fa-apple-pay" style={{ color: '#000000', fontSize: '1.3rem' }}></i>
                            <span>Apple Pay</span>
                          </div>
                          <div className="payment-channel-badge">
                            <i className="fas fa-mobile-screen-button" style={{ color: '#ffa200' }}></i>
                            <span>MTN MoMo</span>
                          </div>
                          <div className="payment-channel-badge">
                            <i className="fas fa-money-bill-transfer" style={{ color: '#e60000' }}></i>
                            <span>Telecel Cash</span>
                          </div>
                          <div className="payment-channel-badge">
                            <i className="fas fa-wallet" style={{ color: '#0066cc' }}></i>
                            <span>AirtelTigo</span>
                          </div>
                        </div>

                        <div className="checkout-actions-block" style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', marginTop: '30px', padding: 0 }}>
                          <button 
                            type="submit" 
                            className="btn-place-order" 
                            disabled={loading || cart.length === 0 || !storeStatus.isStoreOpen}
                            style={{ width: '100%', margin: 0 }}
                          >
                            {loading ? (
                              <>
                                <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> Opening Payment...
                              </>
                            ) : !storeStatus.isStoreOpen ? (
                              <>
                                Ordering Suspended <i className="fas fa-ban" style={{ marginLeft: '6px' }}></i>
                              </>
                            ) : (
                              <>
                                Pay ₵{Math.max(0, subtotal - appliedDiscount).toFixed(2)} Now <i className="fas fa-lock" style={{ marginLeft: '6px' }}></i>
                              </>
                            )}
                          </button>

                        <button 
                          type="button" 
                          className="btn-place-order-whatsapp" 
                          onClick={handleWhatsAppCheckout}
                          style={{ width: '100%', margin: 0 }}
                        >
                          Order Offline via WhatsApp <i className="fab fa-whatsapp" style={{ fontSize: '1.2rem' }}></i>
                        </button>

                        <button 
                          type="button" 
                          className="btn-place-order-whatsapp" 
                          onClick={() => setStep(2)}
                          style={{ border: 'none', background: 'none', textDecoration: 'underline', color: '#71717a', cursor: 'pointer', display: 'flex', justifyContent: 'center', width: '100%' }}
                        >
                          <i className="fas fa-arrow-left" style={{ marginRight: '6px' }}></i> Back to Shipping Details
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column: Order List & Totals */}
              <div className="checkout-card checkout-sidebar-column">
                <div className="checkout-card-header">
                  <h2>Your Order</h2>
                </div>

                {/* Product List Lines */}
                <div className="checkout-order-items">
                  {cart.map((item) => {
                    const lastDashIndex = item.id.lastIndexOf('-');
                    const sizeId = lastDashIndex !== -1 ? item.id.substring(0, lastDashIndex) : item.id;
                    const typeId = lastDashIndex !== -1 ? item.id.substring(lastDashIndex + 1) : '';
                    const dbProductId = typeId === 'multifloral' ? sizeId : typeId;
                    const dbProduct = products && products[dbProductId];
                    const displayImage = (dbProduct && dbProduct.image) || item.image;
                    const stockLevel = dbProduct ? dbProduct.stockLevel : null;

                    return (
                      <div className="checkout-order-item" key={item.id}>
                        <button 
                          type="button"
                          className="order-item-remove-btn" 
                          onClick={() => removeFromCart(item.id)}
                          aria-label="Remove Item"
                        >
                          <i className="fas fa-times"></i>
                        </button>

                        <div className="order-item-img-container">
                          <img 
                            src={displayImage} 
                            alt={item.name} 
                            className="order-item-img"
                            onError={(e) => { e.target.src = 'https://placehold.co/100x100/141006/ffa200?text=Honey'; }}
                          />
                        </div>

                        <div className="order-item-content">
                          <div className="order-item-title-row">
                            <h3 className="order-item-name">{item.name}</h3>
                          </div>

                          {stockLevel !== null && stockLevel !== undefined && (
                            <div style={{ fontSize: '11px', marginTop: '2px', marginBottom: '4px' }}>
                              {stockLevel === 0 ? (
                                <span style={{ color: '#ef4444', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <i className="fas fa-times-circle"></i> Out of stock
                                </span>
                              ) : stockLevel <= 10 ? (
                                <span style={{ color: '#f59e0b', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <i className="fas fa-exclamation-triangle"></i> Only {stockLevel} left
                                </span>
                              ) : (
                                <span style={{ color: '#10b981', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <i className="fas fa-check-circle"></i> {stockLevel} in stock
                                </span>
                              )}
                            </div>
                          )}
                          
                          <div className="order-item-price">₵{(item.price * item.quantity).toFixed(2)}</div>

                          <div className="order-item-controls-row">
                            {/* Option Dropdown showing size spec */}
                            <select className="order-item-spec-select" readOnly value="spec">
                              <option value="spec">{item.spec}</option>
                            </select>

                            {/* Pill Quantity adjusters */}
                            <div className="order-qty-capsule">
                              <button 
                                type="button" 
                                className="order-qty-btn" 
                                onClick={() => updateQuantity(item.id, -1)}
                              >
                                <i className="fas fa-minus"></i>
                              </button>
                              <span className="order-qty-val">{item.quantity}</span>
                              <button 
                                type="button" 
                                className="order-qty-btn" 
                                onClick={() => updateQuantity(item.id, 1)}
                              >
                                <i className="fas fa-plus"></i>
                              </button>
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Code section */}
                <div className="coupon-wrapper">
                  <input 
                    type="text" 
                    placeholder="Coupon Code" 
                    className="coupon-input"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    disabled={couponApplied}
                  />
                  {couponApplied ? (
                    <button 
                      type="button"
                      onClick={() => {
                        setCouponApplied(false);
                        setActivePromo(null);
                        setAppliedDiscount(0);
                        setCouponCode('');
                      }}
                      className="btn-apply-coupon"
                      style={{ backgroundColor: '#e11d48', color: '#fff' }}
                    >
                      Remove
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={handleApplyCoupon}
                      className="btn-apply-coupon"
                    >
                      Apply Code
                    </button>
                  )}
                </div>

                {/* Pricing Summary list */}
                <div className="checkout-summary-block">
                  <div className="checkout-summary-row">
                    <span>Subtotal:</span>
                    <span>₵{subtotal.toFixed(2)}</span>
                  </div>

                  <div className="checkout-summary-row">
                    <span>Delivery:</span>
                    <span>{deliveryType === 'pickup' ? 'Free' : 'Calculated after order'}</span>
                  </div>

                  {appliedDiscount > 0 && (
                    <div className="checkout-summary-row" style={{ color: '#25d366' }}>
                      <span>
                        {activePromo && activePromo.discountType === 'percentage'
                          ? `Discount (${activePromo.discountValue}%):`
                          : 'Discount:'}
                      </span>
                      <span>-₵{appliedDiscount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="checkout-summary-row total-row">
                    <span>Products Total:</span>
                    <span>₵{(subtotal - appliedDiscount).toFixed(2)}</span>
                  </div>
                </div>

                {/* Actions placement block */}
                <div className="checkout-actions-block" style={{ flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
                  <button 
                    type="submit" 
                    className="btn-place-order" 
                    disabled={loading || cart.length === 0 || !storeStatus.isStoreOpen}
                    style={{ width: '100%' }}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> Submitting...
                      </>
                    ) : !storeStatus.isStoreOpen ? (
                      <>
                        Ordering Suspended <i className="fas fa-ban" style={{ marginLeft: '6px' }}></i>
                      </>
                    ) : (
                      <>
                        Submit Order Request <i className="fas fa-paper-plane" style={{ marginLeft: '6px' }}></i>
                      </>
                    )}
                  </button>

                  <button 
                    type="button" 
                    className="btn-place-order-whatsapp" 
                    onClick={handleWhatsAppCheckout}
                    style={{ width: '100%' }}
                  >
                    Order Offline via WhatsApp <i className="fab fa-whatsapp" style={{ fontSize: '1.2rem' }}></i>
                  </button>
                </div>

              </div>

            </form>
          )}
        </div>
      </section>

    </>
  );
}
