'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

const DEFAULT_IMAGE = "/assets/cloud/WhatsApp_Image_2024-07-02_at_09.23.57_d94cf352_j89um3.jpg";

export default function BundleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, setCartOpen, setCheckoutOpen } = useCart();
  
  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadBundle() {
      try {
        setLoading(true);
        const res = await fetch("/api/bundles");
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.bundles)) {
            const found = data.bundles.find(b => b.id === params.id);
            if (found) {
              setBundle(found);
            } else {
              setError("Bundle deal not found or expired.");
            }
          } else {
            setError("Could not retrieve bundles.");
          }
        } else {
          setError("Failed to load bundle details.");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadBundle();
    }
  }, [params.id]);

  const handleAdd = () => {
    if (!bundle) return;
    addToCart(`bundle-${bundle.id}`, {
      id: `bundle-${bundle.id}`,
      name: bundle.name,
      price: bundle.package_price,
      image: bundle.items[0]?.image || DEFAULT_IMAGE,
      spec: `${bundle.items.length} Products Combo Pack`
    });
  };

  const handleInstantBuy = () => {
    handleAdd();
    if (setCheckoutOpen) {
      setCheckoutOpen(true);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Poppins', sans-serif" }}>
        <div style={{ textAlign: "center", padding: "40px" }}>
          <div style={{ fontSize: "2rem", marginBottom: "12px", color: "#ffa200" }}>
            <i className="fas fa-gift fa-spin"></i>
          </div>
          <p style={{ fontWeight: 600, color: "#18181b" }}>Loading Exclusive Bundle Deal...</p>
        </div>
      </div>
    );
  }

  if (error || !bundle) {
    return (
      <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Poppins', sans-serif", padding: "20px" }}>
        <div style={{ textAlign: "center", maxWidth: "420px", background: "#fff", padding: "40px 24px", borderRadius: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.05)", border: "1px solid #e4e4e7" }}>
          <i className="fas fa-circle-exclamation" style={{ fontSize: "3rem", color: "#ffa200", marginBottom: "16px" }}></i>
          <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#18181b", marginBottom: "8px" }}>Bundle Unavailable</h2>
          <p style={{ fontSize: "0.9rem", color: "#71717a", marginBottom: "24px" }}>
            {error || "This promotional bundle has ended or is temporarily out of stock."}
          </p>
          <Link href="/shop" style={{ display: "inline-block", background: "#ffa200", color: "#000", fontWeight: 800, padding: "12px 28px", borderRadius: "14px", textDecoration: "none" }}>
            Explore All Honey Products
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = !bundle.inStock;

  return (
    <div style={{ minHeight: "90vh", background: "#fafafa", fontFamily: "'Poppins', sans-serif", padding: "130px 16px 80px 16px" }}>
      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        
        {/* Navigation Breadcrumb */}
        <div style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem" }}>
          <Link href="/shop" style={{ color: "#71717a", textDecoration: "none", fontWeight: 600 }}>
            <i className="fas fa-arrow-left" style={{ marginRight: "6px" }}></i> Back to Shop
          </Link>
          <span style={{ color: "#d4d4d8" }}>/</span>
          <span style={{ color: "#ffa200", fontWeight: 700 }}>Exclusive Bundle</span>
        </div>

        {/* Main Bundle Showcase Card */}
        <div style={{ background: "#ffffff", borderRadius: "32px", border: "1px solid #fef08a", boxShadow: "0 20px 45px rgba(255, 162, 0, 0.08)", overflow: "hidden", padding: "24px" }}>
          
          {/* Header Badges */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
            <span className="bundle-capsule-badge" style={{ background: "#000000", border: "1.5px solid #ffa200", color: "#ffffff", fontSize: "0.75rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "1px", padding: "6px 14px", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "6px", boxShadow: "0 4px 12px rgba(0,0,0,0.18)" }}>
              <i className="fas fa-gift" style={{ color: "#ffffff" }}></i> <span style={{ color: "#ffffff", fontWeight: 900 }}>Curated Honey Bundle</span>
            </span>
            {bundle.savings > 0 && (
              <span className="bundle-savings-badge" style={{ background: "#d07b00", color: "#ffffff", fontSize: "0.8rem", fontWeight: 900, padding: "6px 14px", borderRadius: "999px", display: "inline-block", boxShadow: "0 2px 8px rgba(208, 123, 0, 0.3)" }}>
                Save ₵{Number(bundle.savings).toFixed(0)} ({bundle.discount_percent}% OFF)
              </span>
            )}
          </div>

          {/* Bundle Title & Description */}
          <h1 style={{ fontSize: "1.85rem", fontWeight: 900, color: "#18181b", lineHeight: 1.25, margin: "0 0 10px 0" }}>
            {bundle.name}
          </h1>
          {bundle.description && (
            <p style={{ fontSize: "0.95rem", color: "#52525b", lineHeight: 1.6, margin: "0 0 24px 0" }}>
              {bundle.description}
            </p>
          )}

          {/* Visual Product Montage */}
          <div style={{ background: "linear-gradient(135deg, rgba(254, 243, 199, 0.5) 0%, #fff 100%)", borderRadius: "24px", padding: "24px", border: "1px solid #fde68a", marginBottom: "28px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "12px" }}>
              {bundle.items.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "#ffa200", color: "#000", fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}>
                      +
                    </div>
                  )}
                  <div style={{ position: "relative", textAlign: "center" }}>
                    <div style={{ width: "110px", height: "110px", borderRadius: "20px", background: "#fff", border: "2px solid #fef08a", boxShadow: "0 4px 15px rgba(0,0,0,0.06)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", padding: "6px" }}>
                      <img
                        src={item.image || DEFAULT_IMAGE}
                        alt={item.product_name}
                        style={{ width: "100%", height: "100%", objectFit: "contain" }}
                      />
                    </div>
                    <span className="bundle-qty-badge" style={{ position: "absolute", top: "-8px", right: "-8px", background: "#000000", border: "1px solid #ffa200", color: "#ffffff", fontSize: "0.75rem", fontWeight: 900, padding: "2px 8px", borderRadius: "999px", boxShadow: "0 2px 6px rgba(0,0,0,0.25)" }}>
                      <span style={{ color: "#ffffff", fontWeight: 900 }}>{item.quantity}x</span>
                    </span>
                    <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#18181b", marginTop: "8px", maxWidth: "110px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {item.product_name}
                    </p>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Included Products List Breakdown */}
          <div style={{ background: "#f8fafc", borderRadius: "20px", padding: "18px", border: "1px solid #e2e8f0", marginBottom: "28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "1px", color: "#94a3b8", marginBottom: "10px" }}>
              <span>Items Included in Pack</span>
              <span>Unit & Total</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {bundle.items.map((item, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", padding: "10px 14px", borderRadius: "14px", border: "1px solid #f1f5f9" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ background: "#fef3c7", color: "#92400e", fontWeight: 900, fontSize: "0.75rem", padding: "4px 8px", borderRadius: "8px" }}>
                      {item.quantity}x
                    </span>
                    <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "#1e293b" }}>
                      {item.product_name}
                    </span>
                  </div>
                  <span style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "#64748b" }}>
                    ₵{((item.unit_price || 0) * (item.quantity || 1)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Price & Stock Section */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <span style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "1px", color: "#71717a", display: "block", marginBottom: "4px" }}>
                Bundle Price
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                <span style={{ fontSize: "2.3rem", fontWeight: 900, color: "#18181b", letterSpacing: "-0.5px" }}>
                  <span style={{ color: "#d07b00", fontSize: "1.2rem", marginRight: "2px" }}>₵</span>{Number(bundle.package_price).toFixed(2)}
                </span>
                {bundle.regular_total > bundle.package_price && (
                  <span style={{ textDecoration: "line-through", color: "#a1a1aa", fontSize: "1rem", fontWeight: 600 }}>
                    ₵{Number(bundle.regular_total).toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            <div>
              {isOutOfStock ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", padding: "6px 14px", borderRadius: "10px", fontSize: "0.85rem", fontWeight: 700 }}>
                  <i className="fas fa-circle-xmark"></i> Temporarily Out of Stock
                </span>
              ) : (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#fefce8", color: "#854d0e", border: "1px solid #fef08a", padding: "6px 14px", borderRadius: "10px", fontSize: "0.85rem", fontWeight: 700 }}>
                  <i className="fas fa-check-circle" style={{ color: "#ffa200" }}></i> In Stock ({bundle.availableStock} available)
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div>
            <button
              disabled={isOutOfStock}
              onClick={handleAdd}
              style={{
                width: "100%",
                background: isOutOfStock ? "#e4e4e7" : "#ffa200",
                color: isOutOfStock ? "#a1a1aa" : "#000",
                fontWeight: 900,
                fontSize: "1rem",
                padding: "16px 20px",
                borderRadius: "16px",
                border: "none",
                cursor: isOutOfStock ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.2s ease",
                boxShadow: isOutOfStock ? "none" : "0 4px 15px rgba(255, 162, 0, 0.3)"
              }}
            >
              <i className="fas fa-cart-plus"></i> Add to Cart
            </button>
          </div>

          {/* Trust Guarantees */}
          <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid #f4f4f5", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", textAlign: "center", fontSize: "0.75rem", color: "#71717a" }}>
            <div>
              <i className="fas fa-shield-halved" style={{ color: "#ffa200", display: "block", fontSize: "1.2rem", marginBottom: "4px" }}></i>
              <strong>100% Raw & Pure</strong>
            </div>
            <div>
              <i className="fas fa-truck-fast" style={{ color: "#ffa200", display: "block", fontSize: "1.2rem", marginBottom: "4px" }}></i>
              <strong>Fast Accra Delivery</strong>
            </div>
            <div>
              <i className="fas fa-mobile-screen" style={{ color: "#ffa200", display: "block", fontSize: "1.2rem", marginBottom: "4px" }}></i>
              <strong>MoMo & Card Payment</strong>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
