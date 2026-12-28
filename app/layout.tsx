import type { Metadata, Viewport } from 'next';
import { DM_Sans, Noto_Sans_Devanagari, Playfair_Display } from 'next/font/google';
import './globals.css';
import { SiteChrome } from '@/components/SiteChrome';

const display = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const body = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600', '700'],
  variable: '--font-devanagari',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Rasbora Da Dhaba — Bhook lagi hai? Chef AI se poochho.',
  description:
    'Free AI-powered Indian recipe generator. Tell us what is in your kitchen and what you are craving — Chef AI creates a quick, delicious, beginner-friendly recipe.',
  keywords: ['AI recipes', 'Indian recipes', 'home cooking', 'recipe generator', 'Hinglish recipes', 'hostel cooking'],
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Rasbora Da Dhaba',
    description: 'Ghar ke ingredients, dhaba wala swaad. Free AI recipe generator.',
    type: 'website',
    images: ['/images/hero-feast.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rasbora Da Dhaba',
    description: 'Bhook lagi hai? Chef AI se poochho.',
    images: ['/images/hero-feast.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#17120E',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${display.variable} ${body.variable} ${devanagari.variable} font-sans antialiased bg-cream text-charcoal dark:bg-charcoal dark:text-cream`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-saffron focus:px-4 focus:py-2 focus:font-semibold focus:text-charcoal"
        >
          Skip to main content
        </a>
        <SiteChrome />
        {children}
      </body>
    </html>
  );
}
