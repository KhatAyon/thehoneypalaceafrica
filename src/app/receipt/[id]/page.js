'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import './receipt-page.css';

function ReceiptPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const receiptId = params.id;

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!receiptId) return;

    async function fetchReceipt() {
      try {
        const res = await fetch(`/api/receipt/${receiptId}`);
        const data = await res.json();
        if (data.success) {
          setReceipt(data.receipt);
          // Check if print query parameter is true to auto-print
          if (searchParams.get('print') === 'true') {
            setTimeout(() => {
              window.print();
            }, 1000);
          }
        } else {
          setError(data.message || 'Failed to load receipt.');
        }
      } catch (err) {
        console.error(err);
        setError('Error connecting to the server.');
      } finally {
        setLoading(false);
      }
    }

    fetchReceipt();
  }, [receiptId, searchParams]);

  if (loading) {
    return (
      <div className="receipt-page-loader">
        <div className="receipt-spinner"></div>
        <p>Generating printable receipt...</p>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="receipt-page-error">
        <i className="fas fa-exclamation-triangle error-icon"></i>
        <h2>Receipt Not Found</h2>
        <p>{error || 'We could not find a receipt with the provided ID.'}</p>
        <Link href="/shop" className="receipt-btn-home">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="receipt-page-wrapper">
      {/* Print Control Bar - Hidden during printing */}
      <div className="print-control-bar">
        <Link href="/shop" className="control-btn back-btn">
          <i className="fas fa-arrow-left"></i> Back to Shop
        </Link>
        <button onClick={() => window.print()} className="control-btn print-btn">
          <i className="fas fa-print"></i> Print / Save PDF
        </button>
      </div>

      {/* Main Receipt Card */}
      <div className="receipt-ticket-card">
        
        {/* Top Brand Bar */}
        <div className="ticket-brand-header">
          <img src="https://thehoneypalaceafrica.com/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png" alt="The Honey Palace Logo" />
        </div>

        {/* Success Banner */}
        <div className="ticket-success-banner">
          <div className="success-badge-circle">✓</div>
          <h2 style={{ fontSize: "20px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "2px" }}>RECEIPT</h2>
          <p className="ticket-display-amount">GHS {receipt.total?.toFixed(2)}</p>
          <p className="ticket-success-sub">Thank you for shopping at The Honey Palace.</p>
        </div>

        {/* White dashed perforation straddling green/white boundary */}
        <div className="ticket-perforation-divider">
          <img src="/perforation.png" alt="" />
        </div>

        {/* Details List */}
        <div className="ticket-body-content">
          <div className="ticket-meta-grid">
            <div className="meta-grid-item">
              <span className="meta-grid-label">Receipt ID</span>
              <span className="meta-grid-val font-mono">{receipt.receiptId}</span>
            </div>
            <div className="meta-grid-item text-right">
              <span className="meta-grid-label">Date & Time</span>
              <span className="meta-grid-val">
                {receipt.saleDate ? new Date(receipt.saleDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Pending'}
              </span>
            </div>
            <div className="meta-grid-item">
              <span className="meta-grid-label">Customer</span>
              <span className="meta-grid-val">{receipt.customerName}</span>
            </div>
            <div className="meta-grid-item text-right">
              <span className="meta-grid-label">Method</span>
              <span className="meta-grid-val text-uppercase">{receipt.paymentMethod}</span>
            </div>
          </div>

          {/* Items Table */}
          <div className="ticket-items-divider"></div>
          <h4 className="ticket-section-title">Purchased Items</h4>
          <table className="ticket-items-table">
            <thead>
              <tr>
                <th className="text-left">Item Description</th>
                <th className="text-right">Price</th>
              </tr>
            </thead>
            <tbody>
              {(receipt.items || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="text-left">
                    <span className="item-title">{item.name}</span>
                    <span className="item-subtitle">Qty: {item.quantity}</span>
                  </td>
                  <td className="text-right font-mono">GHS {(item.quantity * item.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Summary list */}
          <div className="ticket-summary-totals">
            <div className="summary-total-row">
              <span>Subtotal</span>
              <span>GHS {receipt.subtotal?.toFixed(2)}</span>
            </div>
            {receipt.discount > 0 && (
              <div className="summary-total-row discount">
                <span>Discount</span>
                <span>-GHS {receipt.discount?.toFixed(2)}</span>
              </div>
            )}
            {receipt.tax > 0 && (
              <div className="summary-total-row">
                <span>{receipt.type === 'order' ? 'Delivery Fee' : 'Tax / Fee'}</span>
                <span>GHS {receipt.tax?.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-total-row grand-total-row">
              <span>Total Paid</span>
              <span>GHS {receipt.total?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="ticket-footer">
          <p className="footer-company">The Honey Palace</p>
          <p>Amrahia, Adentan Municipality, Greater Accra</p>
          <p>purchases@thehoneypalaceafrica.com | +233 50 260 6270 | +233 55 454 8978</p>
        </div>

      </div>
    </div>
  );
}

export default function ReceiptPage() {
  return (
    <Suspense fallback={
      <div className="receipt-page-loader">
        <div className="receipt-spinner"></div>
        <p>Loading receipt...</p>
      </div>
    }>
      <ReceiptPageContent />
    </Suspense>
  );
}
