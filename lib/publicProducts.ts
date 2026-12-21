import type { Product } from './types';

/**
 * Loads publicly visible products from the server API so hidden drafts
 * (`visible === false`) never reach client bundles and legacy products without
 * an explicit `visible` flag remain visible.
 */
export async function fetchPublicProducts(): Promise<Product[]> {
    const response = await fetch('/api/products', {
        cache: 'no-store',
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch products (${response.status}).`);
    }

    const data = (await response.json()) as { products?: Product[] };
    const list = Array.isArray(data.products) ? data.products : [];
    return list.filter((product) => product.visible !== false);
}
