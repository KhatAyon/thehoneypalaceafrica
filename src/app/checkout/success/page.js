'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import './success.css';

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const orderNumberParam = searchParams.get('orderNumber') || '';
  const totalParam = searchParams.get('total') || '';
  const nameParam = searchParams.get('name') || '';
  const refParam = searchParams.get('ref') || ''; // This is orderId for invoice redirect
  const referenceParam = searchParams.get('reference') || ''; // Paystack transaction reference

  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    // If we land here from a hosted Paystack payment page redirect (e.g. invoice/delivery payment)
    if (refParam && referenceParam) {
      setVerifying(true);
      fetch('/api/verify-invoice-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: referenceParam, orderId: refParam })
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setSuccessInfo(data.order);
          } else {
            setVerificationError(data.error || 'Failed to verify payment.');
          }
        })
        .catch((err) => {
          console.error(err);
          setVerificationError('A connection error occurred while verifying your payment.');
        })
        .finally(() => {
          setVerifying(false);
        });
    }
  }, [refParam, referenceParam]);

  // If verifying, show a premium loading indicator
  if (verifying) {
    return (
      <div className="success-container">
        <div className="success-card">
          <div className="success-loader-spinner"></div>
          <h2 className="success-title">Verifying Payment...</h2>
          <p className="success-instruction">Please hold on while we secure your payment and update the warehouse.</p>
        </div>
      </div>
    );
  }

  // If there was an error verifying the transaction
  if (verificationError) {
    return (
      <div className="success-container">
        <div className="success-card error-card">
          <div className="success-icon-wrap error-icon">
            <i className="fas fa-exclamation-triangle"></i>
          </div>
          <h2 className="success-title text-red-600">Verification Alert</h2>
          <div className="success-message">
            <p>{verificationError}</p>
            <p className="text-xs text-gray-500 mt-2">If your money has been deducted, do not worry — please contact customer support with your transaction reference.</p>
          </div>
          <div className="success-details-box">
            <div className="details-row">
              <span className="details-label">Reference ID:</span>
              <span className="details-val font-mono">{referenceParam}</span>
            </div>
          </div>
          <div className="success-actions">
            <Link href="/shop" className="success-btn secondary">Return to Shop</Link>
          </div>
        </div>
      </div>
    );
  }

  // Determine displayed info
  const name = successInfo?.customerName || nameParam || 'valued customer';
  const displayTotal = successInfo?.total || totalParam || '0.00';
  const orderId = successInfo?.orderNumber || orderNumberParam || refParam;

  return (
    <div className="success-container">
      <div className="success-card">
        <div className="success-icon-wrap">
          <i className="fas fa-check"></i>
        </div>
        <h2 className="success-title">Payment Successful!</h2>
        
        <div className="success-message">
          <p>
            Thank you, <strong>{name}</strong>! Your payment of{' '}
            <strong className="success-amount">₵{parseFloat(displayTotal).toFixed(2)}</strong> has been received.
          </p>
          {refParam && referenceParam ? (
            <p className="success-instruction">
              Your payment has been successfully recorded. The warehouse has been notified and your delivery will be processed shortly.
            </p>
          ) : searchParams.get('type') === 'pickup' ? (
            <p className="success-instruction">
              Your order (<strong>#{orderId}</strong>) is confirmed for <strong>Self Pickup</strong> at our Amrahia Warehouse. We will prepare your products and notify you when they are ready.
            </p>
          ) : (
            <p className="success-instruction">
              We are now calculating the delivery cost for your address. You will receive an SMS and email shortly with a link to pay the delivery fee once quoted.
            </p>
          )}
        </div>

        <div className="success-details-box">
          <div className="details-row">
            <span className="details-label">Order Number:</span>
            <span className="details-val font-mono">{orderId}</span>
          </div>
          {(referenceParam || refParam) && (
            <div className="details-row">
              <span className="details-label">Transaction Ref:</span>
              <span className="details-val font-mono">{referenceParam || refParam}</span>
            </div>
          )}
        </div>

        <div className="success-actions">
          {orderId && (
            <Link href={`/order/${orderId}`} className="success-btn primary">
              Track Order Status <i className="fas fa-route" style={{ marginLeft: '8px' }}></i>
            </Link>
          )}
          <Link href="/shop" className="success-btn secondary">
            Continue Shopping <i className="fas fa-shopping-bag" style={{ marginLeft: '8px' }}></i>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <>
      <PageHero 
        title="CHECKOUT SUCCESS" 
        tagline="Thank you for your order"
        className="contact-hero theme-dark-section"
      />
      <Suspense fallback={
        <div className="success-container">
          <div className="success-card">
            <h2 className="success-title">Loading...</h2>
          </div>
        </div>
      }>
        <SuccessPageContent />
      </Suspense>
    </>
  );
}
