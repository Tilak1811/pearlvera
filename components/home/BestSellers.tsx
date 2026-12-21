'use client';

import { useEffect, useState } from 'react';

import ProductCard from '@/components/product/ProductCard';

import { fetchPublicProducts } from '@/lib/publicProducts';

import type { Product } from '@/lib/types';

export default function BestSellers() {

    const [products, setProducts] =
        useState<Product[]>([]);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {

        async function loadProducts() {

            try {

                const data = await fetchPublicProducts();

                setProducts(data.slice(0, 4));

            } catch (error) {

                console.error(
                    'Failed to load best sellers:',
                    error
                );

            } finally {

                setLoading(false);

            }
        }

        loadProducts();

    }, []);

    return (
        <section className="bg-[#FAF8F5] py-14 sm:py-20 lg:py-24">

            <div className="mx-auto max-w-7xl px-4 sm:px-6">

                {/* Heading */}

                <div className="mb-8 text-center sm:mb-14">

                    <p className="text-xs font-medium uppercase tracking-[0.3em] text-stone-600 sm:text-sm">
                        Most Loved
                    </p>

                    <h2
                        className="mt-2 text-3xl font-medium text-stone-900 sm:mt-3 sm:text-4xl lg:text-5xl"
                        style={{
                            fontFamily:
                                'var(--font-playfair)',
                        }}
                    >
                        Best Sellers
                    </h2>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-stone-600 sm:mt-4 sm:text-base sm:leading-7">
                        Discover the handcrafted Pearlvera pieces loved
                        by our customers.
                    </p>

                </div>

                {/* Products */}

                {loading ? (

                    <div className="py-16 text-center">

                        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-stone-900" />

                        <p className="mt-4 text-sm text-stone-500">
                            Loading our favourites...
                        </p>

                    </div>

                ) : products.length === 0 ? (

                    <div className="py-16 text-center text-stone-500">
                        No products available.
                    </div>

                ) : (

                    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4 lg:gap-8">

                        {products.map((product) => (

                            <ProductCard
                                key={product.id}
                                product={product}
                            />

                        ))}

                    </div>

                )}

            </div>

        </section>
    );
}