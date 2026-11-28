import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Collections',
    description:
        'Browse Pearlvera\u2019s curated collections of handcrafted pearl and beaded purses — Bridal Elegance, Evening Glamour, Everyday Luxury, and more.',
    alternates: {
        canonical: 'https://pearlvera.netlify.app/collections',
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
            item: 'https://pearlvera.netlify.app',
        },
        {
            '@type': 'ListItem',
            position: 2,
            name: 'Collections',
            item: 'https://pearlvera.netlify.app/collections',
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
