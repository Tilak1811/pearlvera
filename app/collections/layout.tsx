import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/constants';

const title = 'Collections';
const description =
    'Browse Pearlvera\u2019s curated collections of handcrafted pearl and beaded purses — Bridal Elegance, Evening Glamour, Everyday Luxury, and more.';

export const metadata: Metadata = {
    title,
    description,
    alternates: {
        canonical: `${SITE_URL}/collections`,
    },
    openGraph: {
        type: 'website',
        title: `${title} | Pearlvera`,
        description,
        url: `${SITE_URL}/collections`,
        images: [
            {
                url: `${SITE_URL}/opengraph-image.jpg`,
                width: 1200,
                height: 630,
                alt: 'Pearlvera — Curated Pearl Purse Collections',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: `${title} | Pearlvera`,
        description,
        images: [`${SITE_URL}/opengraph-image.jpg`],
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
            name: 'Collections',
            item: `${SITE_URL}/collections`,
        },
    ],
};

export default function CollectionsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
            />
            {children}
        </>
    );
}
