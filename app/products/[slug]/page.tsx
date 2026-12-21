import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import fs from 'node:fs';
import path from 'node:path';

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

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name || 'Pearlvera Purse',
    description: productDescription,
    image: product.image,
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

        <div className="mx-auto max-w-7xl px-6 py-16">

          <div className="grid items-start gap-16 lg:grid-cols-[1.05fr_0.95fr]">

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