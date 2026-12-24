import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Pearlvera — Luxury Handcrafted Pearl Purses',
        short_name: 'Pearlvera',
        description:
            'Discover luxury handcrafted pearl and beaded purses — timeless elegance, artisanal craftsmanship.',
        start_url: '/',
        display: 'standalone',
        background_color: '#FAF8F5',
        theme_color: '#FAF8F5',
        icons: [
            {
                src: '/icon.png',
                sizes: '512x512',
                type: 'image/png',
            },
            {
                src: '/favicon.ico',
                sizes: 'any',
                type: 'image/x-icon',
            },
        ],
    };
}
