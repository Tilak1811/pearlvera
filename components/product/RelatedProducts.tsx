'use client';

import { useEffect, useState } from 'react';

import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/ui/ProductCardSkeleton';
import ScrollReveal from '@/components/ui/ScrollReveal';

import { fetchPublicProducts } from '@/lib/publicProducts';

import type { Product } from '@/lib/types';

type Props = {
    currentProduct: Product;
};

export default function RelatedProducts({
    currentProduct,
}: Props) {

    const [related, setRelated] =
        useState<Product[]>([]);

    const [loading, setLoading] =
        useState(true);


    // ==========================================
    // LOAD RELATED PRODUCTS
    // ==========================================

    useEffect(() => {

        async function loadRelatedProducts() {

            try {

                setLoading(true);

                const allProducts = await fetchPublicProducts();

                // ==================================
                // FIND RELATED PRODUCTS
                // ==================================

                const relatedProducts =
                    allProducts
                        .filter(
                            (product) => {

                                // Don't show current product

                                const isCurrentProduct =
                                    product.id ===
                                    currentProduct.id ||
                                    product.slug ===
                                    currentProduct.slug;


                                // Same category

                                const sameCategory =
                                    product.category ===
                                    currentProduct.category;


                                return (
                                    product.visible !== false &&
                                    !isCurrentProduct &&
                                    sameCategory
                                );

                            }
                        )
                        .slice(0, 4);


                setRelated(
                    relatedProducts
                );

            } catch (error) {

                console.error(
                    'Failed to load related products:',
                    error
                );

                setRelated([]);

            } finally {

                setLoading(false);

            }

        }


        loadRelatedProducts();

    }, [
        currentProduct.id,
        currentProduct.slug,
        currentProduct.category,
    ]);


    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {

        return (

            <section className="mt-16 sm:mt-24 lg:mt-28">

                <div className="text-center">

                    <p className="text-xs uppercase tracking-[0.3em] text-stone-500 sm:text-sm">
                        You May Also Like
                    </p>

                    <h2
                        className="mt-2 text-3xl text-stone-900 sm:mt-3 sm:text-4xl lg:text-5xl"
                        style={{
                            fontFamily:
                                'var(--font-playfair)',
                        }}
                    >
                        Related Products
                    </h2>

                    <div
                        role="status"
                        aria-label="Loading related products"
                        className="mt-8 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-6 lg:grid-cols-4 lg:gap-8"
                    >
                        {[1, 2, 3, 4].map((idx) => (
                            <ProductCardSkeleton key={idx} />
                        ))}
                    </div>

                </div>

            </section>

        );

    }


    // ==========================================
    // EMPTY
    // ==========================================

    if (related.length === 0) {
        return null;
    }


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <section className="mt-16 sm:mt-24 lg:mt-28">


            {/* HEADER */}

            <div className="text-center">

                <p className="text-xs uppercase tracking-[0.3em] text-stone-500 sm:text-sm">
                    You May Also Like
                </p>


                <h2
                    className="mt-2 text-3xl text-stone-900 sm:mt-3 sm:text-4xl lg:text-5xl"
                    style={{
                        fontFamily:
                            'var(--font-playfair)',
                    }}
                >
                    Related Products
                </h2>

            </div>


            {/* PRODUCTS */}

            <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-6 lg:grid-cols-4 lg:gap-8">

                {related.map(
                    (product, index) => (

                        <ScrollReveal
                            key={product.id}
                            delay={index * 0.06}
                            className="h-full"
                        >
                            <ProductCard product={product} />
                        </ScrollReveal>

                    )
                )}

            </div>

        </section>

    );

}