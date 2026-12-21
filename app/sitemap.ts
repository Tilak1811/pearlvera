import type { MetadataRoute } from 'next';
import { adminDb } from '@/lib/firebaseAdmin';
import { SITE_URL } from '@/lib/constants';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // ==========================================
    // STATIC PAGES
    // ==========================================
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: SITE_URL,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: `${SITE_URL}/shop`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${SITE_URL}/collections`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${SITE_URL}/about`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${SITE_URL}/contact`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${SITE_URL}/privacy-policy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${SITE_URL}/terms`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${SITE_URL}/refund-policy`,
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
        const snapshot = await adminDb.collection('products').get();
        productPages = snapshot.docs
            .filter((doc) => doc.data().visible !== false)
            .map((doc) => {
                const data = doc.data();
                const slug: string = typeof data.slug === 'string' && data.slug ? data.slug : doc.id;
                const updatedAt: Date =
                    typeof data.updatedAt?.toDate === 'function' ? data.updatedAt.toDate() : new Date();
                return {
                    url: `${SITE_URL}/products/${slug}`,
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
