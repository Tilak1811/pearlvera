import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Contact Us',
    description:
        'Get in touch with the Pearlvera team. Reach out for questions about orders, products, shipping, or anything else — we are here to help.',
    alternates: {
        canonical: 'https://pearlvera.netlify.app/contact',
    },
};

export default function ContactLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
