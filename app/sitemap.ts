import type { MetadataRoute } from 'next';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const BASE_URL = 'https://pearlvera.netlify.app';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // ==========================================
    // STATIC PAGES
    // ==========================================
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: BASE_URL,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: `${BASE_URL}/shop`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/collections`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/about`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/contact`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/privacy-policy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${BASE_URL}/terms`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${BASE_URL}/refund-policy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
    ];

    // ==========================================
    // DYNAMIC PRODUCT PAGES
    // ==========================================
    let productPages: MetadataRoute.Sitemap = [];

    try {
        const snapshot = await getDocs(collection(db, 'products'));
        productPages = snapshot.docs.map((doc) => {
            const data = doc.data();
            const slug: string = data.slug ?? doc.id;
            const updatedAt: Date = data.updatedAt?.toDate?.() ?? new Date();
            return {
                url: `${BASE_URL}/products/${slug}`,
                lastModified: updatedAt,
                changeFrequency: 'weekly' as const,
                priority: 0.8,
            };
        });
    } catch (error) {
        console.error('[Sitemap] Failed to fetch products from Firestore:', error);
    }

    return [...staticPages, ...productPages];
}
