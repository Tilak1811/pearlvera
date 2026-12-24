import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import fs from 'node:fs';
import path from 'node:path';
import { ChevronRight } from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo from '@/components/product/ProductInfo';
import RelatedProducts from '@/components/product/RelatedProducts';

import { adminDb } from '@/lib/firebaseAdmin';
import { SITE_URL } from '@/lib/constants';

import type { Product } from '@/lib/types';

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

async function getVisibleProductDoc(slug: string) {
  if (!slug || slug.includes('/') || (slug.startsWith('__') && slug.endsWith('__'))) {
    return null;
  }

  try {
    const snap = await adminDb.collection('products').doc(slug).get();
    const data = snap.exists ? snap.data() : undefined;
    if (!snap.exists || !data || data.visible === false) {
      return null;
    }
    return { id: snap.id, data };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const record = await getVisibleProductDoc(slug);

  if (!record) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: false },
    };
  }

  const { data } = record;
  const name: string = data.name ?? 'Pearlvera Purse';
  const description: string =
    data.description ??
    `Discover the ${name} — a luxury handcrafted pearl and beaded purse by Pearlvera.`;
  const image: string = data.image ?? '';

  const ogImage = image || `${SITE_URL}/opengraph-image.jpg`;

  return {
    title: name,
    description,
    alternates: {
      canonical: `${SITE_URL}/products/${slug}`,
    },
    openGraph: {
      title: `${name} | Pearlvera`,
      description,
      url: `${SITE_URL}/products/${slug}`,
      images: [{ url: ogImage, alt: name }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} | Pearlvera`,
      description,
      images: [ogImage],
    },
  };
}

export default async function ProductPage({
  params,
}: Props) {

  const { slug } = await params;

  // ==========================================
  // GET PRODUCT FROM FIRESTORE
  // ==========================================

  const record = await getVisibleProductDoc(slug);

  if (!record) {
    notFound();
  }

  const productId = record.id;
  const data = record.data;

  // ==========================================
  // CONVERT FIRESTORE DATA TO PRODUCT
  // ==========================================

  const rawImages: string[] = Array.isArray(data.images)
    ? data.images
    : data.image
      ? [data.image]
      : [];

  const publicDir = path.join(process.cwd(), 'public');
  const validatedImages = Array.from(
    new Set(
      rawImages.filter((img): img is string => {
        if (typeof img !== 'string' || !img.trim()) return false;
        if (!img.startsWith('/')) return true;
        const relativeAssetPath = img.replace(/^\/+/, '').split('?')[0];
        return fs.existsSync(path.join(publicDir, relativeAssetPath));
      })
    )
  );

  const product: Product = {
    id: productId,

    slug: data.slug ?? slug,

    name: data.name ?? '',

    price: Number(data.price ?? 0),

    category: data.category ?? 'Luxury',

    image: data.image ?? '',

    images:
      validatedImages.length > 0
        ? validatedImages
        : data.image
          ? [data.image]
          : [],

    description: data.description ?? '',

    rating: Number(data.rating ?? 0),

    reviews: Number(data.reviews ?? 0),

    stock: Number(data.stock ?? 0),

    createdAt: data.createdAt
      ? data.createdAt.toMillis()
      : null,

    updatedAt: data.updatedAt
      ? data.updatedAt.toMillis()
      : null,
  };


  // ==========================================
  // PAGE
  // ==========================================

  const productDescription =
    product.description ||
    `Discover the ${product.name || 'Pearlvera Purse'} — a luxury handcrafted pearl and beaded purse by Pearlvera.`;

  const rawSchemaImages =
    product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];

  const schemaImages = Array.from(
    new Set(
      rawSchemaImages
        .filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
        .map((img) => {
          const trimmed = img.trim();
          if (/^https?:\/\//i.test(trimmed)) return trimmed;
          return `${SITE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
        })
    )
  );

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name || 'Pearlvera Purse',
    description: productDescription,
    ...(schemaImages.length > 0 ? { image: schemaImages } : {}),
    url: `${SITE_URL}/products/${slug}`,
    brand: {
      '@type': 'Brand',
      name: 'Pearlvera',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price.toFixed(2),
      availability:
        product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      url: `${SITE_URL}/products/${slug}`,
      seller: { '@type': 'Organization', name: 'Pearlvera' },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: 0,
          currency: 'INR',
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'IN',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 3,
            maxValue: 4,
            unitCode: 'DAY',
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 4,
            maxValue: 7,
            unitCode: 'DAY',
          },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
        merchantReturnLink: `${SITE_URL}/refund-policy`,
      },
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Shop',
        item: `${SITE_URL}/shop`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `${SITE_URL}/products/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <Navbar />

      <main className="min-h-screen bg-[#FAF8F5] pb-24 md:pb-0">

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:py-14">

          {/* Visible Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-stone-500 sm:mb-8 sm:gap-2 sm:text-[13px]"
          >
            <Link
              href="/"
              className="inline-flex min-h-8 items-center transition-colors hover:text-stone-900"
            >
              Home
            </Link>
            <ChevronRight size={13} aria-hidden="true" className="shrink-0 text-stone-400" />
            <Link
              href="/shop"
              className="inline-flex min-h-8 items-center transition-colors hover:text-stone-900"
            >
              Shop
            </Link>
            {product.category && (
              <>
                <ChevronRight size={13} aria-hidden="true" className="shrink-0 text-stone-400" />
                <Link
                  href={`/collections?category=${encodeURIComponent(product.category)}`}
                  className="inline-flex min-h-8 items-center transition-colors hover:text-stone-900"
                >
                  {product.category}
                </Link>
              </>
            )}
            <ChevronRight size={13} aria-hidden="true" className="shrink-0 text-stone-400" />
            <span
              aria-current="page"
              className="truncate max-w-[180px] font-medium text-stone-800 sm:max-w-xs"
            >
              {product.name}
            </span>
          </nav>

          <div className="grid items-start gap-8 sm:gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">

            {/* Product Gallery */}

            <ProductGallery
              images={product.images}
              name={product.name}
            />


            {/* Product Information */}

            <ProductInfo
              product={product}
            />

          </div>


          {/* Related Products */}

          <RelatedProducts
            currentProduct={product}
          />

        </div>

      </main>

      <Footer />
    </>
  );
}