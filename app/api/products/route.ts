import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const snapshot = await adminDb.collection('products').get();

        const products: Product[] = snapshot.docs
            .map((doc) => {
                const item = doc.data();
                const createdAt =
                    typeof item.createdAt?.toMillis === 'function'
                        ? item.createdAt.toMillis()
                        : typeof item.createdAt === 'number'
                          ? item.createdAt
                          : null;
                const updatedAt =
                    typeof item.updatedAt?.toMillis === 'function'
                        ? item.updatedAt.toMillis()
                        : typeof item.updatedAt === 'number'
                          ? item.updatedAt
                          : null;

                return {
                    id: doc.id,
                    slug: typeof item.slug === 'string' && item.slug ? item.slug : doc.id,
                    name: typeof item.name === 'string' ? item.name : '',
                    price: Number(item.price ?? 0),
                    category: typeof item.category === 'string' && item.category ? item.category : 'Luxury',
                    description: typeof item.description === 'string' ? item.description : '',
                    image: typeof item.image === 'string' ? item.image : '',
                    images: Array.isArray(item.images)
                        ? item.images
                        : item.image
                          ? [item.image]
                          : [],
                    rating: Number(item.rating ?? 0),
                    reviews: Number(item.reviews ?? 0),
                    stock: Number(item.stock ?? 0),
                    visible: item.visible !== false,
                    createdAt,
                    updatedAt,
                };
            })
            .filter((product) => product.visible !== false);

        return NextResponse.json(
            { products },
            {
                headers: {
                    'Cache-Control': 'no-store',
                },
            }
        );
    } catch (error) {
        console.error('[Products API] Failed to load visible products:', error);
        return NextResponse.json(
            { error: 'Unable to load products.' },
            { status: 500 }
        );
    }
}
