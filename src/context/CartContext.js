'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

function safeGetStorage(key) {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSetStorage(key, val) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, val);
    }
  } catch {}
}


// Dynamic product database (Pricing in Ghanaian Cedis GHS)
export const PRODUCTS = {
  'test-product': { id: 'test-product', name: 'Test Product', price: 0.50, category: 'Multifloral (raw honey)', image: '/assets/cloud/3_b9sqse.jpg', spec: 'Sample Pack' },
  'sachet': { id: 'sachet', name: 'Honey Sachet Box', price: 225.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/Sachet_j7a69r.jpg', spec: 'Box of 30' },
  'gallon-4.5l': { id: 'gallon-4.5l', name: '4.5L Honey Gallon', price: 300.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d8e90caa_hicdgu.jpg', spec: '4.5 Liters' },
  'gallon-2.5l': { id: 'gallon-2.5l', name: '2.5L Honey Gallon', price: 170.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_07ba9002_nw1ogm.jpg', spec: '2.5 Liters' },
  'bottle-1l': { id: 'bottle-1l', name: '1L Honey Bottle', price: 80.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg', spec: '1000 ml' },
  'bottle-500ml': { id: 'bottle-500ml', name: '500ml Honey Bottle', price: 45.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg', spec: '500 ml' },
  'bottle-250ml': { id: 'bottle-250ml', name: '250ml Honey Bottle', price: 25.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_8bdfb45a_wltxqk.jpg', spec: '250 ml' },
  'jar-380ml': { id: 'jar-380ml', name: '380ml Hexagonal Jar', price: 65.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg', spec: '380 ml' },
  'jar-500ml': { id: 'jar-500ml', name: '500ml Honey Jar', price: 70.00, category: 'Multifloral (raw honey)', image: '/assets/cloud/jar-500ml.jpg', spec: '500 ml' },
  'gallon-25l': { id: 'gallon-25l', name: '25L Honey Jerrycan', price: 1380.00, regularPrice: 1500.00, discountPercent: 8, category: 'Wholesale', image: '/assets/cloud/gallon-25l.jpg', spec: '25 Liters' },
  'acacia': { id: 'acacia', name: 'Specialty Acacia Honey', price: 95.00, category: 'Specialty Honey', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg', spec: '500ml Premium Jar' },
  'moringa': { id: 'moringa', name: 'Specialty Moringa Honey', price: 90.00, category: 'Specialty Honey', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_8bdfb45a_wltxqk.jpg', spec: '500ml Premium Jar' },
  'neem': { id: 'neem', name: 'Specialty Neem Honey', price: 90.00, category: 'Specialty Honey', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg', spec: '500ml Premium Jar' },
  'baobab': { id: 'baobab', name: 'Specialty Baobab Honey', price: 95.00, category: 'Specialty Honey', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg', spec: '500ml Premium Jar' },
  'mango': { id: 'mango', name: 'Specialty Mango Honey', price: 85.00, category: 'Specialty Honey', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_8bdfb45a_wltxqk.jpg', spec: '500ml Premium Jar' },
  'cashew': { id: 'cashew', name: 'Specialty Cashew Honey', price: 85.00, category: 'Specialty Honey', image: '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.56_19e9d694_wuwhfn.jpg', spec: '500ml Premium Jar' }
};


export const WHATSAPP_PHONE = '233502606270';
export const MAIN_PHONE = '+233 50 260 6270';
export const SECONDARY_PHONE = '+233 55 454 8978';
export const PAYSTACK_PUBLIC_KEY = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || 'pk_live_2b8a67b592fa83ddd2191c4a48eaff20d45df0ec';

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [liveProducts, setLiveProducts] = useState(PRODUCTS);

  useEffect(() => {
    async function fetchLiveProducts() {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.products)) {
            const dbProductsMap = {};
            data.products.forEach(p => {
              const defaultFallback = PRODUCTS[p.id] || {};
              const validImg = (p.image && typeof p.image === 'string' && p.image.trim() !== '') 
                ? p.image 
                : (defaultFallback.image || '/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg');

              dbProductsMap[p.id] = {
                id: p.id,
                name: p.name || defaultFallback.name || p.id,
                price: p.sellingPrice !== undefined ? Number(p.sellingPrice) : (p.price || defaultFallback.price || 0),
                category: p.category || defaultFallback.category || 'Multifloral (raw honey)',
                image: validImg,
                spec: p.spec || defaultFallback.spec || '',
                stockLevel: p.stockLevel !== undefined ? Number(p.stockLevel) : null,
                isActive: p.isActive !== undefined ? p.isActive : true
              };
            });
            if (Object.keys(dbProductsMap).length > 0) {
              setLiveProducts(dbProductsMap);
            } else {
              setLiveProducts(PRODUCTS);
            }
          }
        }
      } catch (err) {
        console.error("Error fetching live products:", err);
      }
    }
    fetchLiveProducts();
  }, []);

  // Sync state with localStorage on client mount
  useEffect(() => {
    setIsMounted(true);
    try {
      const storedCart = safeGetStorage('thp_cart');
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }
      const storedWishlist = safeGetStorage('thp_wishlist');
      if (storedWishlist) {
        setWishlist(JSON.parse(storedWishlist));
      }
    } catch (e) {
      console.error('Error reading localStorage data:', e);
    }
  }, []);

  // Save cart changes
  useEffect(() => {
    if (isMounted) {
      safeSetStorage('thp_cart', JSON.stringify(cart));
    }
  }, [cart, isMounted]);

  // Save wishlist changes
  useEffect(() => {
    if (isMounted) {
      safeSetStorage('thp_wishlist', JSON.stringify(wishlist));
    }
  }, [wishlist, isMounted]);

  // Add Item to Cart
  const addToCart = (productId, customProduct) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        const product = customProduct || liveProducts[productId] || PRODUCTS[productId];
        if (!product) return prev;
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            spec: product.spec,
            quantity: 1
          }
        ];
      }
    });
    setCartOpen(true); // Open drawer instantly
  };

  // Remove Item from Cart
  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  // Adjust Item Quantity
  const updateQuantity = (productId, change) => {
    setCart((prev) => {
      const item = prev.find((i) => i.id === productId);
      if (item) {
        const newQty = item.quantity + change;
        if (newQty <= 0) {
          return prev.filter((i) => i.id !== productId);
        }
        return prev.map((i) =>
          i.id === productId ? { ...i, quantity: newQty } : i
        );
      }
      return prev;
    });
  };

  // Toggle Wishlist Status
  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  // Clear Cart
  const clearCart = () => {
    setCart([]);
  };

  // Calculate Aggregates
  const totalCount = cart.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0);
  const subtotal = cart.reduce((sum, item) => sum + (Number(item?.price) || 0) * (Number(item?.quantity) || 1), 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        cartOpen,
        setCartOpen,
        checkoutOpen,
        setCheckoutOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleWishlist,
        clearCart,
        totalCount,
        subtotal,
        cartTotal: subtotal,
        isMounted,
        products: liveProducts
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
