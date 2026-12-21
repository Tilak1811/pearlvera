'use client';

import { useEffect, useRef, useState } from 'react';

import type { Product } from '@/lib/types';

import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { trackViewItem } from '@/lib/analytics';

import ProductAccordion from './ProductAccordion';

type Props = {
    product: Product;
};

export default function ProductInfo({
    product,
}: Props) {

    const { addToCart } = useCart();

    const {
        toggleWishlist,
        isWishlisted,
    } = useWishlist();

    const isFavorite =
        isWishlisted(product.id);

    // Products created before stock was added
    // are treated as having 0 stock.
    const stock = product.stock ?? 0;

    const [quantity, setQuantity] =
        useState(1);

    const [showStickyBar, setShowStickyBar] =
        useState(false);

    const [footerVisible, setFooterVisible] =
        useState(false);

    const inlineCtaRef = useRef<HTMLDivElement | null>(null);
    const trackedProductIdRef = useRef<string | null>(null);

    useEffect(() => {
        const target = inlineCtaRef.current;
        if (!target || typeof IntersectionObserver === 'undefined') {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                setShowStickyBar(
                    !entry.isIntersecting && entry.boundingClientRect.top < 0
                );
            },
            { threshold: 0 }
        );

        observer.observe(target);

        return () => {
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        const footer = document.querySelector('footer');
        if (!footer || typeof IntersectionObserver === 'undefined') {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                setFooterVisible(entry.isIntersecting);
            },
            { threshold: 0 }
        );

        observer.observe(footer);

        return () => {
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        if (trackedProductIdRef.current === product.id) {
            return;
        }
        trackedProductIdRef.current = product.id;

        trackViewItem({
            id: product.id,
            name: product.name,
            price: product.price,
            category: product.category,
        });
    }, [product.id, product.name, product.price, product.category]);


    // Make sure quantity stays valid
    // if the available stock changes.
    const effectiveQuantity =
        stock <= 0 ? 1 : Math.min(quantity, stock);


    const isOutOfStock =
        stock <= 0;


    function handleAddToCart() {

        if (isOutOfStock) {
            return;
        }

        for (let i = 0; i < effectiveQuantity; i++) {
            addToCart(product);
        }
    }


    function increaseQuantity() {

        setQuantity((current) =>
            Math.min((stock <= 0 ? 1 : Math.min(current, stock)) + 1, stock)
        );
    }


    function decreaseQuantity() {

        setQuantity((current) =>
            Math.max(1, (stock <= 0 ? 1 : Math.min(current, stock)) - 1)
        );
    }


    return (

        <div className="flex min-w-0 flex-col pt-2 text-stone-900 sm:pt-6">

            {/* Category */}

            <span className="inline-flex w-fit rounded-full bg-stone-900 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-white sm:px-5 sm:py-2">

                {product.category}

            </span>


            {/* Title */}

            <h1
                className="mt-4 text-3xl font-semibold text-stone-900 opacity-100 sm:mt-6 sm:text-4xl lg:text-6xl"
                style={{
                    fontFamily:
                        'var(--font-playfair)',
                }}
            >
                {product.name}
            </h1>


            {/* Rating */}

            <div className="mt-4 flex items-center gap-3 sm:mt-5">

                <div className="text-lg text-yellow-500">
                    ★★★★★
                </div>

                <span className="font-medium text-stone-700">
                    {product.rating} (
                    {product.reviews} Reviews)
                </span>

            </div>


            {/* Price */}

            <p className="mt-5 text-3xl font-bold text-stone-900 opacity-100 sm:mt-8 sm:text-4xl lg:text-5xl">
                ₹ {product.price.toLocaleString()}
            </p>


            {/* Stock Status */}

            <div className="mt-5">

                {isOutOfStock ? (

                    <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">

                        <span className="h-2 w-2 rounded-full bg-red-600" />

                        Out of Stock

                    </div>

                ) : stock <= 5 ? (

                    <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">

                        <span className="h-2 w-2 rounded-full bg-amber-500" />

                        Only {stock} left

                    </div>

                ) : (

                    <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">

                        <span className="h-2 w-2 rounded-full bg-green-600" />

                        In Stock

                    </div>

                )}

            </div>


            {/* Description */}

            <p className="mt-8 text-lg leading-8 text-stone-600">
                {product.description}
            </p>


            {/* Quantity */}

            {!isOutOfStock && (

                <div className="mt-10">

                    <p className="mb-3 font-semibold text-stone-800">
                        Quantity
                    </p>

                    <div className="flex w-fit items-center rounded-full border-2 border-stone-300 bg-white shadow-sm">

                        <button
                            type="button"
                            onClick={
                                decreaseQuantity
                            }
                            disabled={
                                effectiveQuantity <= 1
                            }
                            aria-label="Decrease quantity"
                            className="min-h-11 min-w-11 px-6 py-3 text-2xl font-bold text-stone-800 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            −
                        </button>


                        <span className="min-w-[60px] text-center text-xl font-bold text-stone-900">
                            {effectiveQuantity}
                        </span>


                        <button
                            type="button"
                            onClick={
                                increaseQuantity
                            }
                            disabled={
                                effectiveQuantity >= stock
                            }
                            aria-label="Increase quantity"
                            className="min-h-11 min-w-11 px-6 py-3 text-2xl font-bold text-stone-800 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            +
                        </button>

                    </div>

                </div>

            )}


            {/* Buttons */}

            <div ref={inlineCtaRef} className="mt-10 flex flex-col gap-4">

                <button
                    type="button"
                    onClick={
                        handleAddToCart
                    }
                    disabled={
                        isOutOfStock
                    }
                    className="rounded-full bg-stone-900 py-4 text-lg font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
                >
                    {isOutOfStock
                        ? 'Out of Stock'
                        : 'Add to Cart'}
                </button>


                <button
                    type="button"
                    onClick={() =>
                        toggleWishlist(product)
                    }
                    className="rounded-full border-2 border-stone-900 bg-white py-4 text-lg font-semibold text-stone-900 transition hover:bg-stone-900 hover:text-white"
                >
                    {isFavorite
                        ? '♥ Remove Wishlist'
                        : '♡ Add to Wishlist'}
                </button>

            </div>


            {/* Features */}

            <div className="mt-12 space-y-5 border-t border-stone-300 pt-8">

                <div className="flex items-center gap-3 text-stone-800">

                    <span className="text-xl">
                        🚚
                    </span>

                    <span className="font-medium">
                        Free Shipping Across India
                    </span>

                </div>


                <div className="flex items-center gap-3 text-stone-800">

                    <span className="text-xl">
                        🎁
                    </span>

                    <span className="font-medium">
                        Premium Gift Packaging
                    </span>

                </div>


                <div className="flex items-center gap-3 text-stone-800">

                    <span className="text-xl">
                        🔒
                    </span>

                    <span className="font-medium">
                        100% Secure Checkout
                    </span>

                </div>

            </div>


            <ProductAccordion />

            {/* Mobile Sticky Add to Cart Bar */}
            {!isOutOfStock && showStickyBar && !footerVisible && (
                <div
                    className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-4 pt-3 backdrop-blur-md shadow-[0_-8px_30px_rgba(0,0,0,0.06)] md:hidden"
                    style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
                >
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-stone-900">
                                {product.name}
                            </p>
                            <p className="text-base font-bold text-stone-900">
                                ₹ {product.price.toLocaleString()}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleAddToCart}
                            disabled={isOutOfStock}
                            className="min-h-11 shrink-0 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
                        >
                            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}