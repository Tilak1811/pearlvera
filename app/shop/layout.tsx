import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/constants';

const title = 'Shop All Purses';
const description =
    'Explore Pearlvera’s complete collection of luxury handcrafted pearl and beaded purses. Filter by style and find your timeless statement piece.';

export const metadata: Metadata = {
    title,
    description,
    alternates: {
        canonical: `${SITE_URL}/shop`,
    },
    openGraph: {
        type: 'website',
        title: `${title} | Pearlvera`,
        description,
        url: `${SITE_URL}/shop`,
        images: [
            {
                url: `${SITE_URL}/opengraph-image.jpg`,
                width: 1200,
                height: 630,
                alt: 'Pearlvera — Shop Handcrafted Pearl Purses',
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

export default function ShopLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
