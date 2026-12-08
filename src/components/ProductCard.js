'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { motion } from 'framer-motion';

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  if (!product) return null;

  const isWishlisted = Array.isArray(wishlist) && wishlist.includes(product.id);
  const priceFormatted = Number(product.price || 0).toFixed(2);

  return (
    <motion.div className="product-card" whileHover={{ y: -8, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }}>
      <div className="product-image-wrapper">
        {/* Wishlist button absolute at top-right */}
        <button
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <i className={`${isWishlisted ? 'fas' : 'far'} fa-heart`} style={{ color: isWishlisted ? '#ff4d4d' : 'inherit' }}></i>
        </button>

        <img
          src={product.image && typeof product.image === 'string' && product.image.trim() !== '' ? product.image : '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg'}
          alt={product.name || 'Honey Palace Product'}
          className="product-img"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg';
          }}
        />
      </div>

      <div className="product-info" style={{ textAlign: 'center' }}>
        <div className="product-info-row" style={{ display: 'block' }}>
          <h3 className="product-title-text" style={{ marginBottom: '4px' }}>{product.name || 'Pure Honey'}</h3>
        </div>
        
        <div className="product-meta-row" style={{ justifyContent: 'center', gap: '8px' }}>
          <div className="rating-stars-gold">
            <i className="fas fa-star"></i>
            <span style={{ fontWeight: '700', color: '#18181b', marginLeft: '2px' }}>5.0</span>
          </div>
          <span>({product.spec || 'Standard'})</span>
        </div>

        <div style={{ marginBottom: '16px', textAlign: 'center' }}>
          <span className="product-price-text">GHS {priceFormatted}</span>
        </div>

        <div className="product-buttons-row">
          <button 
            className="product-btn-solid"
            onClick={() => addToCart(product.id)}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </motion.div>
  );
}
