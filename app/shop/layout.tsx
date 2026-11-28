import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Shop All Purses',
    description:
        'Explore Pearlvera’s complete collection of luxury handcrafted pearl and beaded purses. Filter by style and find your timeless statement piece.',
    alternates: {
        canonical: 'https://pearlvera.netlify.app/shop',
    },
};

export default function ShopLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
