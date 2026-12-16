import HoneyBotWidget from '@/components/HoneyBotWidget';
import ChristmasPopup from '@/components/ChristmasPopup';
import ChristmasSnowfall from '@/components/ChristmasSnowfall';
import './globals.css';
import { headers } from 'next/headers';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ComingSoon from '@/components/ComingSoon';

export const metadata = {
  title: 'The Honey Palace Africa – The Home Of Quality Honey',
  description: 'Your trusted source for premium, natural, and sustainable honey sourced from Ghana\'s finest beekeepers.',
  icons: {
    icon: '/assets/cloud/THPFavicon_wfqf8h.png',
    apple: '/assets/cloud/THPFavicon_wfqf8h.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1.0,
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  
  const targetDate = new Date('2026-08-01T08:00:00Z'); // Thursday 8:00 AM UTC/GMT
  const isAfterTarget = new Date() >= targetDate;
  
  // Show coming soon screen ONLY on production domain (excluding vercel domains and local servers) before target date
  const isProductionDomain = host.includes('thehoneypalaceafrica.com') && !host.includes('vercel.app') && !host.includes('localhost') && !host.includes('127.0.0.1');

  if (isProductionDomain && !isAfterTarget) {
    return (
      <html lang="en-US" suppressHydrationWarning>
        <head>
          <link
            rel="stylesheet"
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
            precedence="default"
          />
          <link rel="icon" href="/assets/cloud/THPFavicon_wfqf8h.png" />
          <link rel="shortcut icon" href="/assets/cloud/THPFavicon_wfqf8h.png" />
        </head>
        <body suppressHydrationWarning style={{ margin: 0, padding: 0 }}>
          <ComingSoon />
        </body>
      </html>
    );
  }

  return (
    <html lang="en-US" suppressHydrationWarning>
      <head>
        {/* FontAwesome Icons for UI symbols */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          precedence="default"
        />
        {/* Force instant site icon update bypassing browser favicon cache */}
        <link rel="icon" href="/assets/cloud/THPFavicon_wfqf8h.png" />
        <link rel="shortcut icon" href="/assets/cloud/THPFavicon_wfqf8h.png" />
        <link rel="apple-touch-icon" href="/assets/cloud/THPFavicon_wfqf8h.png" />
      </head>
      <body suppressHydrationWarning>
        <CartProvider>
          <Header />
          <main style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
            {children}
          </main>
          <Footer />

          {/* Persistent E-commerce Overlays */}
          <ChristmasSnowfall />
          <CartDrawer />
          <ChristmasPopup />
          {/* Floating HoneyBot AI Concierge Widget */}
          <HoneyBotWidget />
        </CartProvider>
      </body>
    </html>
  );
}
