import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import {
  doc,
  getDoc,
} from 'firebase/firestore';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo from '@/components/product/ProductInfo';
import RelatedProducts from '@/components/product/RelatedProducts';

import { db } from '@/lib/firebase';

import type { Product } from '@/lib/types';

const BASE_URL = 'https://pearlvera.netlify.app';

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const productRef = doc(db, 'products', slug);
  const snap = await getDoc(productRef);

  if (!snap.exists()) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: false },
    };
  }

  const data = snap.data();
  const name: string = data.name ?? 'Pearlvera Purse';
  const description: string =
    data.description ??
    `Discover the ${name} — a luxury handcrafted pearl and beaded purse by Pearlvera.`;
  const image: string = data.image ?? '';

  return {
    title: `${name} — Luxury Handcrafted Purse`,
    description,
    alternates: {
      canonical: `${BASE_URL}/products/${slug}`,
    },
    openGraph: {
      title: `${name} | Pearlvera`,
      description,
      url: `${BASE_URL}/products/${slug}`,
      images: image ? [{ url: image, alt: name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} | Pearlvera`,
      description,
      images: image ? [image] : [],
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

  const productRef = doc(
    db,
    'products',
    slug
  );

  const productSnapshot =
    await getDoc(productRef);

  if (!productSnapshot.exists()) {
    notFound();
  }

  const data = productSnapshot.data();

  // ==========================================
  // CONVERT FIRESTORE DATA TO PRODUCT
  // ==========================================

  const product: Product = {
    id: productSnapshot.id,

    slug: data.slug ?? slug,

    name: data.name ?? '',

    price: Number(data.price ?? 0),

    category: data.category ?? 'Luxury',

    image: data.image ?? '',

    images: Array.isArray(data.images)
      ? data.images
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
    url: `${BASE_URL}/products/${slug}`,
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
      url: `${BASE_URL}/products/${slug}`,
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
        item: BASE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Shop',
        item: `${BASE_URL}/shop`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `${BASE_URL}/products/${slug}`,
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

      <main className="min-h-screen bg-[#FAF8F5]">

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