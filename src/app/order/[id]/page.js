'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import './order.css';

export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!orderId) return;

    async function fetchOrder() {
      try {
        const res = await fetch(`/api/order/${orderId}`);
        const data = await res.json();
        if (data.success) {
          setOrder(data.order);
        } else {
          setError(data.message || 'Failed to load order.');
        }
      } catch (err) {
        console.error(err);
        setError('Error connecting to the server.');
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="order-loader-container">
        <div className="order-spinner"></div>
        <p>Retrieving order tracking details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-error-container">
        <div className="order-error-icon">
          <i className="fas fa-exclamation-triangle"></i>
        </div>
        <h2>Order Not Found</h2>
        <p>{error || 'We could not find an order with the provided ID. Please double-check your receipt.'}</p>
        <Link href="/shop" className="order-btn-back">
          Return to Shop
        </Link>
      </div>
    );
  }

  // Determine current step index
  // 0: PENDING_DELIVERY_COST
  // 1: PENDING_DELIVERY_PAYMENT
  // 2: confirmed / ready
  // 3: out_for_delivery / dispatched
  // 4: completed
  let currentStep = 0;
  const status = order.status;

  if (status === 'PENDING_DELIVERY_PAYMENT') {
    currentStep = 1;
  } else if (status === 'confirmed' || status === 'processing' || status === 'paid') {
    currentStep = 2;
  } else if (status === 'out_for_delivery' || status === 'dispatched') {
    currentStep = 3;
  } else if (status === 'completed') {
    currentStep = 4;
  }

  // Self pickup orders don't go through delivery fee steps
  const isPickup = order.deliveryType === 'pickup';

  const steps = isPickup
    ? [
        { label: 'Order Placed', desc: 'Order received & paid' },
        { label: 'Preparing', desc: 'Packaging your products' },
        { label: 'Ready for Pickup', desc: 'Ready at Amrahia Warehouse' },
        { label: 'Completed', desc: 'Picked up successfully' }
      ]
    : [
        { label: 'Placed / Quoting', desc: 'Calculating delivery fee' },
        { label: 'Pending Delivery Pay', desc: 'Delivery fee payment link sent' },
        { label: 'Confirmed / Packing', desc: 'Order is being processed' },
        { label: 'Dispatched', desc: 'Out for delivery' },
        { label: 'Completed', desc: 'Delivered successfully' }
      ];

  // Adjust currentStep logic index if pickup order
  let activeStepIndex = currentStep;
  if (isPickup) {
    if (status === 'confirmed' || status === 'processing' || status === 'paid') {
      activeStepIndex = 1; // Preparing
    } else if (status === 'ready_for_pickup') {
      activeStepIndex = 2; // Ready
    } else if (status === 'completed') {
      activeStepIndex = 3; // Completed
    } else {
      activeStepIndex = 0; // Placed
    }
  }

  // Status-specific instruction text
  let statusText = '';
  let statusColor = '#ffa200';

  if (isPickup) {
    if (status === 'completed') {
      statusText = 'Thank you! Your order has been successfully picked up.';
    } else if (status === 'ready_for_pickup') {
      statusText = 'Good news! Your order is ready for pickup at our Amrahia Warehouse. Please bring your Order ID.';
    } else {
      statusText = 'We are currently preparing your honey products. We will notify you once they are packaged and ready.';
    }
  } else {
    if (status === 'PENDING_DELIVERY_COST') {
      statusText = 'We have received payment for your products. Our team is calculating the delivery fee for your address. Check back soon!';
    } else if (status === 'PENDING_DELIVERY_PAYMENT') {
      statusText = `Delivery fee of ₵${order.deliveryFee?.toFixed(2)} has been quoted. A payment link has been sent to your phone and email.`;
    } else if (status === 'confirmed' || status === 'processing' || status === 'paid') {
      statusText = 'Delivery payment verified! We are preparing and packaging your order for shipment.';
    } else if (status === 'out_for_delivery' || status === 'dispatched') {
      statusText = 'Your order is currently out for delivery with our rider. Please keep your phone reachable!';
    } else if (status === 'completed') {
      statusText = 'Delivered! Your order has been successfully handed over. Thank you for choosing The Honey Palace!';
      statusColor = '#10b981';
    }
  }

  return (
    <>
      <PageHero 
        title="TRACK ORDER" 
        tagline={`Order #${order.orderNumber}`} 
        className="contact-hero theme-dark-section"
      />
      <div className="track-container">
        <div className="track-layout">
          {/* Tracker Column */}
          <div className="track-card main-card">
            <div className="track-header-row">
              <div>
                <span className="track-meta-label">Status</span>
                <h3 className="track-status-pill" style={{ color: statusColor }}>
                  {status === 'PENDING_DELIVERY_COST' ? 'Pending Quote' : status.replace(/_/g, ' ').toUpperCase()}
                </h3>
              </div>
              <div className="text-right">
                <span className="track-meta-label">Placed On</span>
                <p className="track-meta-value">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Pending'}
                </p>
              </div>
            </div>

            <p className="track-status-message">{statusText}</p>

            {/* Stepper tracker */}
            <div className="stepper-wrap">
              {steps.map((step, idx) => {
                const isPassed = idx < activeStepIndex;
                const isActive = idx === activeStepIndex;
                return (
                  <div key={idx} className={`step-item ${isPassed ? 'passed' : ''} ${isActive ? 'active' : ''}`}>
                    <div className="step-marker">
                      {isPassed ? <i className="fas fa-check"></i> : idx + 1}
                    </div>
                    <div className="step-info">
                      <h4 className="step-label">{step.label}</h4>
                      <p className="step-desc">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar Summary Column */}
          <div className="track-sidebar">
            <div className="track-card">
              <h3 className="sidebar-title">Order Summary</h3>
              <div className="summary-items">
                {(order.cartItems || []).map((item, idx) => (
                  <div key={idx} className="summary-item-row">
                    <span className="item-qty-name">
                      <strong>{item.quantity}x</strong> {item.name}
                    </span>
                    <span className="item-price">₵{((item.price || item.unitPrice || 0) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="summary-totals">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>₵{order.subtotal?.toFixed(2)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="total-row discount">
                    <span>Discount</span>
                    <span>-₵{order.discountAmount?.toFixed(2)}</span>
                  </div>
                )}
                {!isPickup && order.deliveryFee > 0 && (
                  <div className="total-row">
                    <span>Delivery Fee</span>
                    <span>₵{order.deliveryFee?.toFixed(2)}</span>
                  </div>
                )}
                <div className="total-row grand-total">
                  <span>Total Paid</span>
                  <span>₵{((order.subtotal - order.discountAmount) + (isPickup ? 0 : order.deliveryFee)).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="track-card help-card">
              <h3>Need Help?</h3>
              <p>Have questions about your delivery or pickup? Tap below to chat with our team on WhatsApp.</p>
              <a 
                href={`https://wa.me/233502606270?text=Hello%20Honey%20Palace,%20I%20have%20a%20question%20about%20order%20%23${order.orderNumber}`}
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn-whatsapp"
              >
                <i className="fab fa-whatsapp"></i> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
