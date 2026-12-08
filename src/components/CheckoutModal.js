'use client';

import React, { useState } from 'react';
import { useCart, WHATSAPP_PHONE, PAYSTACK_PUBLIC_KEY } from '@/context/CartContext';

export default function CheckoutModal() {
  const { checkoutOpen, setCheckoutOpen, cart, subtotal, clearCart } = useCart();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);

  if (!checkoutOpen) return null;

  // Handle Paystack payment popup checkout
  const handlePaystackPayment = (e) => {
    e.preventDefault();
    if (typeof window === 'undefined') return;

    if (typeof window.PaystackPop === 'undefined') {
      alert('Paystack SDK is currently loading. Please check your internet connection and try again.');
      return;
    }

    setLoading(true);

    const amountInPesewas = Math.round(subtotal * 100);

    const handler = window.PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: email,
      amount: amountInPesewas,
      currency: 'GHS',
      metadata: {
        custom_fields: [
          { display_name: 'Customer Name', variable_name: 'customer_name', value: name },
          { display_name: 'Mobile Money Number', variable_name: 'momo_number', value: phone }
        ]
      },
      callback: function (response) {
        // Capture order details before clearing state
        const orderPayload = {
          reference: response.reference,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          cartItems: [...cart],
          totalAmount: subtotal
        };

        setLoading(false);
        setCheckoutOpen(false);

        // Clear cart
        clearCart();

        // Show Success Modal state
        setSuccessData({
          name,
          reference: response.reference,
          total: subtotal
        });

        // Trigger secure payment verification & email delivery
        fetch('/api/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderPayload)
        })
          .then((res) => res.json())
          .then((data) => {
            console.log('Payment verification response:', data);
          })
          .catch((err) => {
            console.error('Payment verification request failed:', err);
          });
      },
      onClose: function () {
        setLoading(false);
        alert('Transaction cancelled. Your cart remains saved.');
      }
    });

    handler.openIframe();
  };

  // Handle offline WhatsApp order redirection
  const handleWhatsAppCheckout = () => {
    if (cart.length === 0) return;

    let message = `*NEW ORDER - THE HONEY PALACE AFRICA* 🍯\n\n`;
    message += `Hello! I would like to place an order for the following honey products:\n\n`;

    cart.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      message += `• *${item.quantity}x ${item.name}* (₵${item.price.toFixed(2)} each)\n  Subtotal: ₵${itemTotal.toFixed(2)}\n\n`;
    });

    message += `------------------------------------\n`;
    message += `*Grand Total: ₵${subtotal.toFixed(2)}*\n\n`;
    message += `Customer: *${name || 'Customer'}*\n`;
    if (phone) message += `Phone: *${phone}*\n`;
    if (email) message += `Email: *${email}*\n\n`;
    message += `Please confirm availability and delivery timelines to my location. Thank you!`;

    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodedText}`;

    window.open(whatsappUrl, '_blank');
    setCheckoutOpen(false);
  };

  return (
    <>
      {/* Checkout Input Form Modal */}
      <div className={`checkout-modal-overlay active`}>
        <div className="checkout-modal-card">
          <div className="checkout-modal-header">
            <h3>Secure Checkout</h3>
            <button className="checkout-modal-close" onClick={() => setCheckoutOpen(false)}>
              &times;
            </button>
          </div>
          <div className="checkout-modal-body">
            <form onSubmit={handlePaystackPayment}>
              <div className="checkout-form-field">
                <label htmlFor="p-name">Full Name</label>
                <input
                  type="text"
                  id="p-name"
                  className="checkout-form-input"
                  placeholder="Gabriel Osei"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="checkout-form-field">
                <label htmlFor="p-email">Email Address</label>
                <input
                  type="email"
                  id="p-email"
                  className="checkout-form-input"
                  placeholder="gabriel@osei.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="checkout-form-field">
                <label htmlFor="p-phone">Mobile Money Number</label>
                <input
                  type="tel"
                  id="p-phone"
                  className="checkout-form-input"
                  placeholder="e.g. 0554548978"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <button type="submit" className="checkout-payment-btn" disabled={loading}>
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> Initializing...
                  </>
                ) : (
                  <>
                    Pay Online (GHS Mobile Money / Card) <i className="fas fa-lock" style={{ marginLeft: '6px' }}></i>
                  </>
                )}
              </button>

              <button type="button" className="checkout-whatsapp-btn" onClick={handleWhatsAppCheckout}>
                Order Offline via WhatsApp <i className="fab fa-whatsapp" style={{ marginLeft: '6px' }}></i>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Payment Success Feedback Popup */}
      {successData && (
        <div className="checkout-modal-overlay active" style={{ zIndex: '3100' }}>
          <div className="checkout-modal-card" style={{ textAlign: 'center', padding: '40px 30px', maxWidth: '440px' }}>
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'rgba(37, 211, 102, 0.1)',
                border: '2px solid #25d366',
                color: '#25d366',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem',
                margin: '0 auto 24px auto'
              }}
            >
              <i className="fas fa-check"></i>
            </div>
            <h3 style={{ fontFamily: 'Outfit', fontSize: '1.8rem', color: '#25d366', marginBottom: '12px' }}>
              Payment Successful!
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#ffffff', marginBottom: '24px', lineHeight: '1.5' }}>
              Thank you, <strong>{successData.name}</strong>! We have received your payment of{' '}
              <strong>₵{successData.total.toFixed(2)}</strong>. Your honey package processing has begun, and a confirmation receipt has been sent to your email.
            </p>
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255,162,0,0.1)',
                borderRadius: '8px',
                padding: '12px',
                marginBottom: '30px',
                fontSize: '0.85rem',
                color: '#acacac'
              }}
            >
              Transaction Ref: <span style={{ fontFamily: 'monospace', color: '#ffffff' }}>{successData.reference}</span>
            </div>
            <button
              className="checkout-payment-btn"
              onClick={() => setSuccessData(null)}
              style={{ background: '#25d366', color: '#141006', margin: '0' }}
            >
              Continue Shopping <i className="fas fa-shopping-bag" style={{ marginLeft: '6px' }}></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
