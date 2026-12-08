'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useCart, WHATSAPP_PHONE } from '@/context/CartContext';

export default function CartDrawer() {
  const router = useRouter();
  const { cart, cartOpen, setCartOpen, updateQuantity, removeFromCart, subtotal } = useCart();

  if (!cartOpen) return null;

  const handleCheckoutClick = () => {
    setCartOpen(false);
    router.push('/checkout');
  };

  const handleWhatsAppDirectCheckout = () => {
    if (cart.length === 0) return;

    let message = `*NEW ORDER - THE HONEY PALACE AFRICA* 🍯\n\n`;
    message += `Hello! I would like to place an order for the following honey products:\n\n`;

    cart.forEach((item) => {
      const itemTotal = (Number(item?.price) || 0) * (Number(item?.quantity) || 1);
      message += `• *${item?.quantity || 1}x ${item?.name || "Honey"}* (₵${(Number(item?.price) || 0).toFixed(2)} each)\n  Subtotal: ₵${itemTotal.toFixed(2)}\n\n`;
    });

    message += `------------------------------------\n`;
    message += `*Grand Total: ₵${(Number(subtotal) || 0).toFixed(2)}*\n\n`;
    message += `Please confirm availability and delivery timelines to my location. Thank you!`;

    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodedText}`;

    window.open(whatsappUrl, '_blank');
    setCartOpen(false);
  };

  return (
    <>
      {/* Background Overlay */}
      <div className="cart-overlay active" onClick={() => setCartOpen(false)}></div>

      {/* Cart Drawer */}
      <div className="cart-drawer active">
        <div className="cart-header">
          <h3>
            <i className="fas fa-shopping-basket text-gold" style={{ marginRight: '8px' }}></i> Shopping Cart
          </h3>
          <button className="cart-close" onClick={() => setCartOpen(false)} aria-label="Close Cart">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty-message">
              <i className="fas fa-shopping-basket" style={{ fontSize: '3rem', color: 'var(--clr-gold)', marginBottom: '16px' }}></i>
              <p style={{ fontWeight: '600' }}>Your shopping cart is empty.</p>
              <p style={{ fontSize: '0.85rem', marginTop: '8px', color: 'var(--clr-text-muted)' }}>
                Explore our catalog to add products.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <img
                  src={item.image}
                  alt={item.name}
                  className="cart-item-img"
                  onError={(e) => {
                    e.target.src = 'https://placehold.co/100x100/141006/ffa200?text=Honey';
                  }}
                />
                <div className="cart-item-details">
                  <h4 className="cart-item-title">{item.name}</h4>
                  <div className="cart-item-price">₵{(Number(item?.price) || 0).toFixed(2)}</div>
                  <div className="cart-item-actions">
                    <div className="quantity-controls">
                      <button className="qty-btn minus" onClick={() => updateQuantity(item.id, -1)}>
                        <i className="fas fa-minus"></i>
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button className="qty-btn plus" onClick={() => updateQuantity(item.id, 1)}>
                        <i className="fas fa-plus"></i>
                      </button>
                    </div>
                    <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>
                      <i className="far fa-trash-alt" style={{ marginRight: '4px' }}></i> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-row">
              <span>Subtotal:</span>
              <span className="cart-subtotal">₵{(Number(subtotal) || 0).toFixed(2)}</span>
            </div>
            <button
              className="btn btn-primary cart-checkout-btn"
              onClick={handleCheckoutClick}
              style={{ 
                width: '100%', 
                borderRadius: '30px', 
                marginTop: '15px', 
                padding: '16px', 
                fontSize: '1.05rem', 
                fontWeight: '700', 
                boxShadow: '0 8px 25px rgba(212, 175, 55, 0.3)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(212, 175, 55, 0.4)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(212, 175, 55, 0.3)'; }}
            >
              Proceed to Checkout <i className="fas fa-arrow-right" style={{ marginLeft: '8px' }}></i>
            </button>
            <button
              className="btn btn-outline"
              onClick={handleWhatsAppDirectCheckout}
              style={{
                width: '100%',
                borderRadius: '30px',
                marginTop: '12px',
                padding: '14px',
                borderColor: 'rgba(37, 211, 102, 0.5)',
                color: '#25d366',
                background: 'rgba(37, 211, 102, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(37, 211, 102, 0.1)'; e.currentTarget.style.borderColor = '#25d366'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(37, 211, 102, 0.05)'; e.currentTarget.style.borderColor = 'rgba(37, 211, 102, 0.5)'; }}
            >
              Order via WhatsApp <i className="fab fa-whatsapp" style={{ fontSize: '1.2rem' }}></i>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
