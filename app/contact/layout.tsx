import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/constants';

const title = 'Contact Us';
const description =
    'Get in touch with the Pearlvera team. Reach out for questions about orders, products, shipping, or anything else — we are here to help.';

export const metadata: Metadata = {
    title,
    description,
    alternates: {
        canonical: `${SITE_URL}/contact`,
    },
    openGraph: {
        type: 'website',
        title: `${title} | Pearlvera`,
        description,
        url: `${SITE_URL}/contact`,
        images: [
            {
                url: `${SITE_URL}/opengraph-image.jpg`,
                width: 1200,
                height: 630,
                alt: 'Contact Pearlvera Concierge',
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

export default function ContactLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
