import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/admin/',
                    '/api/',
                    '/checkout',
                    '/cart',
                    '/login',
                    '/signup',
                    '/orders/',
                    '/account/',
                    '/profile/',
                    '/order-success',
                    '/wishlist',
                ],
            },
        ],
        sitemap: 'https://pearlvera.netlify.app/sitemap.xml',
    };
}
