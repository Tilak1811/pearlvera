'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Check,
    Heart,
    Loader2,
    Package,
    RotateCcw,
    ShieldCheck,
    ShoppingBag,
    Star,
    Truck,
} from 'lucide-react';
import { motion } from 'framer-motion';

import type { Product } from '@/lib/types';

import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { trackViewItem } from '@/lib/analytics';
import { flyToCart } from '@/lib/flyToCart';

import ProductAccordion from './ProductAccordion';

type Props = {
    product: Product;
};

export default function ProductInfo({
    product,
}: Props) {

    const router = useRouter();
    const { addToCart, setItemQuantity } = useCart();

    const {
        toggleWishlist,
        isWishlisted,
    } = useWishlist();

    const isFavorite =
        isWishlisted(product.id);

    const [heartPulse, setHeartPulse] = useState(false);
    const [addState, setAddState] = useState<'idle' | 'adding' | 'added'>('idle');
    const addLockRef = useRef(false);
    const addingTimerRef = useRef<number | null>(null);
    const resetTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (addingTimerRef.current !== null) {
                window.clearTimeout(addingTimerRef.current);
            }
            if (resetTimerRef.current !== null) {
                window.clearTimeout(resetTimerRef.current);
            }
        };
    }, []);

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

        if (isOutOfStock || addLockRef.current) {
            return;
        }

        addLockRef.current = true;
        setAddState('adding');

        for (let i = 0; i < effectiveQuantity; i++) {
            addToCart(product);
        }

        const mainImageEl = document.querySelector<HTMLElement>(
            '[data-product-main-image="true"]'
        );
        flyToCart({
            sourceElement: mainImageEl,
            imageUrl: product.image || product.images?.[0] || null,
        });

        if (addingTimerRef.current !== null) {
            window.clearTimeout(addingTimerRef.current);
        }
        if (resetTimerRef.current !== null) {
            window.clearTimeout(resetTimerRef.current);
        }

        addingTimerRef.current = window.setTimeout(() => {
            setAddState('added');
            addingTimerRef.current = null;
        }, 160);

        resetTimerRef.current = window.setTimeout(() => {
            setAddState('idle');
            addLockRef.current = false;
            resetTimerRef.current = null;
        }, 1600);
    }


    function handleBuyNow() {

        if (isOutOfStock) {
            return;
        }

        setItemQuantity(product, effectiveQuantity);

        router.push('/checkout');
    }


    function handleToggleWishlist() {
        const willBeFavorite = !isFavorite;
        toggleWishlist(product);

        if (willBeFavorite) {
            setHeartPulse(false);
            window.requestAnimationFrame(() => setHeartPulse(true));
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


    const ratingValue = Math.max(0, Math.min(5, Number(product.rating) || 0));
    const reviewCount = Math.max(0, Number(product.reviews) || 0);
    const hasReviews = reviewCount > 0 && ratingValue > 0;
    const filledStars = Math.round(ratingValue);

    return (

        <div className="flex min-w-0 flex-col text-stone-900 sm:pt-2">

            {/* Category Eyebrow */}

            <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#8E6F4E] sm:text-xs">
                {product.category}
            </p>


            {/* Title */}

            <h1
                className="mt-2.5 text-3xl font-medium tracking-tight text-stone-950 opacity-100 sm:mt-3.5 sm:text-4xl lg:text-5xl lg:leading-[1.12]"
                style={{
                    fontFamily:
                        'var(--font-playfair)',
                }}
            >
                {product.name}
            </h1>


            {/* Rating */}

            <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-2.5">
                {hasReviews ? (
                    <>
                        <div
                            className="flex items-center gap-0.5"
                            aria-label={`Rated ${ratingValue.toFixed(1)} out of 5 stars`}
                        >
                            {[1, 2, 3, 4, 5].map((starIndex) => {
                                const isFilled = starIndex <= filledStars;
                                return (
                                    <Star
                                        key={starIndex}
                                        size={15}
                                        aria-hidden="true"
                                        className={
                                            isFilled
                                                ? 'fill-[#C5A880] text-[#C5A880]'
                                                : 'fill-transparent text-stone-300'
                                        }
                                    />
                                );
                            })}
                        </div>

                        <span className="text-sm font-medium text-stone-800">
                            {ratingValue.toFixed(1)}
                        </span>

                        <span className="text-xs text-stone-500 sm:text-sm">
                            ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                        </span>
                    </>
                ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
                        <Star size={14} aria-hidden="true" className="text-[#C5A880]" />
                        New arrival
                    </span>
                )}
            </div>


            {/* Price */}

            <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight text-stone-950 opacity-100 sm:mt-6 sm:text-4xl">
                ₹ {product.price.toLocaleString('en-IN')}
            </p>


            {/* Short Description Excerpt */}

            {product.description?.trim() && (
                <p className="mt-3 line-clamp-3 max-w-xl text-sm leading-6 text-stone-600 sm:mt-4 sm:text-[15px] sm:leading-7">
                    {product.description.trim()}
                </p>
            )}


            {/* Stock Status */}

            <div className="mt-4 sm:mt-5">

                {isOutOfStock ? (

                    <div className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-red-50/90 px-3.5 py-1.5 text-xs font-medium text-red-700 sm:text-sm">

                        <span className="h-1.5 w-1.5 rounded-full bg-red-600" />

                        Out of Stock

                    </div>

                ) : stock <= 5 ? (

                    <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A880]/60 bg-[#FBF6F0] px-3.5 py-1.5 text-xs font-medium text-[#8E6F4E] sm:text-sm">

                        <span className="h-1.5 w-1.5 rounded-full bg-[#C5A880]" />

                        Only {stock} {stock === 1 ? 'piece' : 'pieces'} left

                    </div>

                ) : (

                    <div className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-[#FCFBF9] px-3.5 py-1.5 text-xs font-medium text-stone-700 sm:text-sm">

                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />

                        In Stock

                    </div>

                )}

            </div>


            {/* Quantity */}

            {!isOutOfStock && (

                <div className="mt-6 sm:mt-7">

                    <p className="mb-2.5 text-xs font-medium uppercase tracking-[0.22em] text-stone-600">
                        Quantity
                    </p>

                    <div className="flex w-fit items-center rounded-full border border-stone-300/90 bg-[#FCFBF9] shadow-xs">

                        <button
                            type="button"
                            onClick={
                                decreaseQuantity
                            }
                            disabled={
                                effectiveQuantity <= 1
                            }
                            aria-label="Decrease quantity"
                            className="min-h-11 min-w-11 px-5 py-2 text-xl font-medium text-stone-800 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            −
                        </button>


                        <span className="min-w-[48px] text-center text-base font-semibold tabular-nums text-stone-900">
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
                            className="min-h-11 min-w-11 px-5 py-2 text-xl font-medium text-stone-800 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            +
                        </button>

                    </div>

                </div>

            )}


            {/* Buttons */}

            <div ref={inlineCtaRef} className="mt-6 flex flex-col gap-3 sm:mt-8">

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={isOutOfStock || addState !== 'idle'}
                        aria-busy={addState === 'adding'}
                        aria-live="polite"
                        className={`btn-squeeze inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold tracking-[0.04em] transition-colors sm:py-4 sm:text-base ${
                            isOutOfStock
                                ? 'cursor-not-allowed border-stone-300 bg-stone-300 text-stone-500'
                                : addState === 'added'
                                  ? 'cursor-default border-[#C5A880] bg-[#F4ECE3] text-stone-950'
                                  : addState === 'adding'
                                    ? 'cursor-wait border-stone-900 bg-stone-800 text-white'
                                    : 'border-stone-900 bg-stone-900 text-white hover:bg-stone-800'
                        }`}
                    >
                        <motion.span
                            key={isOutOfStock ? 'out' : addState}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            className="inline-flex items-center justify-center gap-2"
                        >
                            {isOutOfStock ? (
                                <>
                                    <ShoppingBag size={18} />
                                    Out of Stock
                                </>
                            ) : addState === 'adding' ? (
                                <>
                                    <Loader2 size={18} className="animate-spin motion-reduce:animate-none" />
                                    Adding...
                                </>
                            ) : addState === 'added' ? (
                                <>
                                    <Check size={18} className="text-[#8E6F4E]" strokeWidth={2.4} />
                                    Added to Bag
                                </>
                            ) : (
                                <>
                                    <ShoppingBag size={18} />
                                    Add to Cart
                                </>
                            )}
                        </motion.span>
                    </button>

                    {!isOutOfStock && (
                        <button
                            type="button"
                            onClick={handleBuyNow}
                            className="btn-squeeze inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-[#C5A880] px-6 py-3.5 text-sm font-semibold tracking-[0.04em] text-stone-950 shadow-sm hover:bg-[#B8976B] sm:py-4 sm:text-base"
                        >
                            Buy Now
                        </button>
                    )}
                </div>


                <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-pressed={isFavorite}
                    className={`btn-squeeze inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border py-3 text-sm font-medium transition-colors sm:min-h-12 sm:text-[15px] ${
                        isFavorite
                            ? 'border-[#C5A880] bg-[#FAF4EC] text-stone-900 hover:bg-[#F3E9DB]'
                            : 'border-stone-300/90 bg-[#FCFBF9] text-stone-900 hover:border-stone-900 hover:bg-stone-900 hover:text-white'
                    }`}
                >
                    <Heart
                        size={18}
                        onAnimationEnd={() => setHeartPulse(false)}
                        className={`transition-colors duration-200 ${
                            isFavorite
                                ? 'fill-[#B68D61] text-[#B68D61]'
                                : 'text-current'
                        } ${heartPulse ? 'pv-heart-pop' : ''}`}
                    />
                    {isFavorite
                        ? 'Saved in Wishlist'
                        : 'Add to Wishlist'}
                </button>

            </div>


            {/* Trust Strip */}

            <div className="mt-7 grid grid-cols-2 gap-3 border-y border-stone-200/80 py-5 sm:mt-8 sm:gap-4 sm:py-6">
                <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FCFBF9] text-[#8E6F4E]">
                        <Truck size={15} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-stone-900 sm:text-[13px]">
                            Free Shipping
                        </p>
                        <p className="text-[11px] text-stone-500">
                            Across India
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FCFBF9] text-[#8E6F4E]">
                        <Package size={15} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-stone-900 sm:text-[13px]">
                            Premium Packaging
                        </p>
                        <p className="text-[11px] text-stone-500">
                            Securely packed
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FCFBF9] text-[#8E6F4E]">
                        <ShieldCheck size={15} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-stone-900 sm:text-[13px]">
                            Secure Checkout
                        </p>
                        <p className="text-[11px] text-stone-500">
                            Protected payments
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FCFBF9] text-[#8E6F4E]">
                        <RotateCcw size={15} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-stone-900 sm:text-[13px]">
                            7-Day Returns
                        </p>
                        <p className="text-[11px] text-stone-500">
                            Unused eligible items
                        </p>
                    </div>
                </div>
            </div>


            <ProductAccordion description={product.description} />

            {/* Mobile Sticky Purchase Bar */}
            {!isOutOfStock && showStickyBar && !footerVisible && (
                <div
                    className="pv-sticky-enter fixed inset-x-0 bottom-0 z-40 border-t border-[#E6DACB] bg-[#FAF8F5]/95 px-3.5 pt-3 shadow-[0_-10px_30px_rgba(28,25,23,0.08)] backdrop-blur-md md:hidden"
                    style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
                >
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5">
                        <div className="min-w-0">
                            <p className="truncate text-[11px] uppercase tracking-[0.14em] text-stone-500">
                                Price
                            </p>
                            <p className="whitespace-nowrap text-base font-bold text-stone-950">
                                ₹ {product.price.toLocaleString('en-IN')}
                            </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                disabled={isOutOfStock || addState !== 'idle'}
                                aria-busy={addState === 'adding'}
                                aria-label={
                                    addState === 'added'
                                        ? `${product.name} added to bag`
                                        : addState === 'adding'
                                          ? `Adding ${product.name} to bag`
                                          : `Add ${product.name} to cart`
                                }
                                className={`btn-squeeze inline-flex min-h-11 min-w-[88px] items-center justify-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
                                    addState === 'added'
                                        ? 'border-[#C5A880] bg-[#F4ECE3] text-stone-950'
                                        : addState === 'adding'
                                          ? 'border-stone-900 bg-stone-100 text-stone-800'
                                          : 'border-stone-900 bg-white text-stone-900 hover:bg-stone-100 disabled:opacity-50'
                                }`}
                            >
                                <motion.span
                                    key={addState}
                                    initial={{ opacity: 0, y: 3 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.14, ease: 'easeOut' }}
                                    className="inline-flex items-center justify-center gap-1.5"
                                >
                                    {addState === 'adding' ? (
                                        <>
                                            <Loader2 size={14} className="animate-spin motion-reduce:animate-none" />
                                            <span>Adding...</span>
                                        </>
                                    ) : addState === 'added' ? (
                                        <>
                                            <Check size={14} className="text-[#8E6F4E]" strokeWidth={2.5} />
                                            <span>Added</span>
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingBag size={14} />
                                            <span>Add</span>
                                        </>
                                    )}
                                </motion.span>
                            </button>

                            <button
                                type="button"
                                onClick={handleBuyNow}
                                disabled={isOutOfStock}
                                aria-label={`Buy ${product.name} now`}
                                className="btn-squeeze inline-flex min-h-11 items-center justify-center rounded-full bg-[#C5A880] px-4 py-2.5 text-xs font-semibold text-stone-950 shadow-sm hover:bg-[#B8976B] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}