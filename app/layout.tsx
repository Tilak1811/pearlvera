import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from '@/context/WishlistContext';
import { AuthProvider } from '@/context/AuthContext';

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const viewport: Viewport = {
  themeColor: "#FAF8F5",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://pearlvera.netlify.app"),
  title: {
    default: "Pearlvera — Luxury Handcrafted Pearl & Beaded Purses",
    template: "%s | Pearlvera",
  },
  description:
    "Discover Pearlvera's collection of luxury handcrafted pearl and beaded purses. Each piece is individually woven with hand-sorted pearls and premium beads for timeless, feminine elegance.",
  keywords: [
    "pearl purse",
    "beaded handbag",
    "luxury handcrafted purse",
    "pearl bag",
    "bridal purse",
    "artisan handbag",
    "bead weaving",
    "Pearlvera",
  ],
  authors: [{ name: "Pearlvera" }],
  creator: "Pearlvera",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://pearlvera.netlify.app",
    siteName: "Pearlvera",
    title: "Pearlvera — Luxury Handcrafted Pearl & Beaded Purses",
    description:
      "Discover Pearlvera's collection of luxury handcrafted pearl and beaded purses — timeless elegance, artisanal craftsmanship.",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: "Pearlvera — Luxury Handcrafted Pearl Purses",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pearlvera — Luxury Handcrafted Pearl & Beaded Purses",
    description:
      "Handcrafted pearl and beaded purses for life's most cherished occasions.",
    images: ["/opengraph-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
        },
      }
    : {}),
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Pearlvera',
  url: 'https://pearlvera.netlify.app',
  logo: 'https://pearlvera.netlify.app/favicon.ico',
  description:
    'Pearlvera is a luxury e-commerce brand specialising in handcrafted pearl and beaded purses — timeless elegance, artisanal craftsmanship.',
  contactPoint: [
    {
      '@type': 'ContactPoint',
      email: 'hello@pearlvera.com',
      contactType: 'customer service',
    },
  ],
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Pearlvera',
  url: 'https://pearlvera.netlify.app',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://pearlvera.netlify.app/shop?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://identitytoolkit.googleapis.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className={`${inter.variable} ${playfair.variable}`}>
        <WishlistProvider>
          <CartProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </CartProvider>
        </WishlistProvider>
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        )}
      </body>
    </html>
  );
}