'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    Check,
    Heart,
    Loader2,
    ShoppingBag,
    Star,
    Eye,
} from 'lucide-react';
import { motion } from 'framer-motion';

import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { flyToCart } from '@/lib/flyToCart';

import type { Product } from '@/lib/types';

type ProductCardProps = {
    product: Product;
    headingAs?: 'h2' | 'h3';
};

export default function ProductCard({
    product,
    headingAs = 'h3',
}: ProductCardProps) {
    const TitleHeading = headingAs;

    const { addToCart } = useCart();

    const {
        toggleWishlist,
        isWishlisted,
    } = useWishlist();

    const imageContainerRef = useRef<HTMLDivElement | null>(null);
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


    // ==========================================
    // SAFE VALUES
    // ==========================================

    const productSlug =
        product.slug || String(product.id);

    const productImage =
        product.image ||
        product.images?.[0] ||
        '/products/placeholder.jpg';

    const productRating =
        Number(product.rating || 0);

    const productReviews =
        Number(product.reviews || 0);

    const productPrice =
        Number(product.price || 0);

    const productStock =
        product.stock === undefined
            ? 1
            : Number(product.stock);


    const isFavorite =
        isWishlisted(product.id);

    const isOutOfStock =
        productStock <= 0;


    // ==========================================
    // ADD TO CART
    // ==========================================

    function handleAddToCart(
        event: React.MouseEvent<HTMLButtonElement>
    ) {

        event.preventDefault();
        event.stopPropagation();


        if (isOutOfStock || addLockRef.current) {
            return;
        }

        addLockRef.current = true;
        setAddState('adding');

        addToCart(product);

        flyToCart({
            sourceElement: imageContainerRef.current,
            imageUrl: productImage,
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


    // ==========================================
    // WISHLIST
    // ==========================================

    function handleWishlist(
        event: React.MouseEvent<HTMLButtonElement>
    ) {

        event.preventDefault();
        event.stopPropagation();

        const willBeFavorite = !isFavorite;
        toggleWishlist(product);

        if (willBeFavorite) {
            setHeartPulse(false);
            window.requestAnimationFrame(() => setHeartPulse(true));
        }

    }


    // ==========================================
    // PRODUCT URL
    // ==========================================

    const productUrl =
        `/products/${encodeURIComponent(
            productSlug
        )}`;


    return (

        <article
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/85 bg-white shadow-[0_2px_12px_-6px_rgba(28,25,23,0.08)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#C5A880]/60 lg:hover:-translate-y-1 lg:hover:shadow-[0_20px_42px_-20px_rgba(28,25,23,0.2)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:rounded-[28px]"
        >


            {/* ==================================
                IMAGE
            ================================== */}

            <div className="relative">


                <Link
                    href={productUrl}
                    aria-label={`View ${product.name}`}
                    className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A880]"
                >

                    <div
                        ref={imageContainerRef}
                        className="relative aspect-square overflow-hidden border-b border-stone-100 bg-[#FCFBF9]"
                    >


                        <Image
                            src={productImage}
                            alt={product.name}
                            fill
                            sizes="(max-width: 1023px) 50vw, 25vw"
                            className="object-contain p-3 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:p-7"
                        />


                        {/* CATEGORY */}

                        <span className="absolute left-2.5 top-2.5 rounded-full border border-stone-200/70 bg-[#FCFBF9]/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-stone-700 shadow-xs backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-[0.18em]">

                            {product.category}

                        </span>


                        {/* OUT OF STOCK */}

                        {isOutOfStock && (

                            <div className="absolute inset-0 flex items-center justify-center bg-[#FAF8F5]/55 backdrop-blur-[1px]">

                                <span className="rounded-full border border-stone-200/80 bg-[#FCFBF9]/95 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-stone-900 shadow-sm sm:px-4 sm:py-2 sm:text-[11px]">

                                    Out of Stock

                                </span>

                            </div>

                        )}

                    </div>

                </Link>


                {/* ==================================
                    WISHLIST
                ================================== */}

                <button
                    type="button"
                    onClick={handleWishlist}
                    aria-pressed={isFavorite}
                    aria-label={
                        isFavorite
                            ? `Remove ${product.name} from wishlist`
                            : `Add ${product.name} to wishlist`
                    }
                    className={`btn-squeeze absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] sm:right-4 sm:top-4 ${
                        isFavorite
                            ? 'border-[#C5A880]/70 bg-[#FBF6F0]/95 shadow-[0_4px_14px_-4px_rgba(182,141,97,0.35)]'
                            : 'border-stone-200/70 bg-[#FCFBF9]/95 hover:border-[#C5A880]/60 hover:bg-white'
                    }`}
                >

                    <Heart
                        size={18}
                        strokeWidth={1.8}
                        onAnimationEnd={() => setHeartPulse(false)}
                        className={`transition-colors duration-200 ${
                            isFavorite
                                ? 'fill-[#B68D61] text-[#B68D61]'
                                : 'text-stone-700 hover:text-[#A68A68]'
                        } ${heartPulse ? 'pv-heart-pop' : ''}`}
                    />

                </button>


                {/* ==================================
                    QUICK VIEW
                ================================== */}

                {!isOutOfStock && (

                    <>
                        <Link
                            href={productUrl}
                            aria-label={`Quick view ${product.name}`}
                            className="btn-squeeze absolute bottom-2 right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-stone-200/70 bg-[#FCFBF9]/95 text-stone-800 shadow-sm backdrop-blur-sm transition-colors duration-200 hover:border-stone-900 hover:bg-stone-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] lg:hidden"
                        >
                            <Eye size={18} strokeWidth={1.75} />
                        </Link>

                        <Link
                            href={productUrl}
                            className="pointer-events-none absolute inset-x-0 bottom-5 z-10 hidden justify-center opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex lg:translate-y-2 lg:group-hover:pointer-events-auto lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:pointer-events-auto lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 motion-reduce:transition-none"
                        >

                            <span className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-[#FCFBF9]/95 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-stone-900 shadow-md backdrop-blur-sm transition-colors duration-200 hover:border-stone-900 hover:bg-stone-900 hover:text-white">

                                <Eye size={15} strokeWidth={1.8} />

                                Quick View

                            </span>

                        </Link>
                    </>

                )}

            </div>


            {/* ==================================
                PRODUCT INFO
            ================================== */}

            <div className="flex flex-1 flex-col p-3.5 sm:p-5 lg:p-6">


                {/* ==================================
                    RATING
                ================================== */}

                <div className="mb-1.5 flex items-center gap-1.5 sm:mb-2.5 sm:gap-2">

                    <Star
                        size={13}
                        className="fill-[#C5A880] text-[#C5A880] sm:h-3.5 sm:w-3.5"
                    />


                    <span className="text-xs font-medium text-stone-700 sm:text-[13px]">

                        {productRating > 0
                            ? productRating.toFixed(1)
                            : 'New'}

                    </span>


                    {productReviews > 0 && (

                        <span className="text-[11px] text-stone-500 sm:text-xs">

                            ({productReviews}{' '}
                            {productReviews === 1
                                ? 'review'
                                : 'reviews'})

                        </span>

                    )}

                </div>


                {/* ==================================
                    NAME
                ================================== */}

                <Link
                    href={productUrl}
                    className="focus-visible:outline-none focus-visible:underline"
                >

                    <TitleHeading
                        className="line-clamp-2 text-[15px] leading-snug text-stone-900 transition-colors duration-200 group-hover:text-[#7A5E3E] sm:text-xl sm:leading-snug lg:text-[22px]"
                        style={{
                            fontFamily:
                                'var(--font-playfair)',
                        }}
                    >

                        {product.name}

                    </TitleHeading>

                </Link>


                {/* ==================================
                    PRICE
                ================================== */}

                <p className="mt-1.5 text-[15px] font-semibold tabular-nums tracking-tight text-stone-900 sm:mt-2.5 sm:text-lg">

                    ₹{' '}

                    {productPrice.toLocaleString(
                        'en-IN'
                    )}

                </p>


                {/* ==================================
                    STOCK
                ================================== */}

                {productStock > 0 &&
                    productStock <= 5 && (

                        <p className="mb-3 mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8E6F4E] sm:mb-5 sm:mt-2 sm:text-xs">

                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#C5A880]"
                            />

                            Only {productStock}{' '}
                            {productStock === 1
                                ? 'piece'
                                : 'pieces'}{' '}
                            left

                        </p>

                    )}

                {!(productStock > 0 && productStock <= 5) && (
                    <div className="mb-3 sm:mb-5" />
                )}


                {/* ==================================
                    ADD TO CART
                ================================== */}

                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || addState !== 'idle'}
                    aria-busy={addState === 'adding'}
                    aria-live="polite"
                    className={`btn-squeeze mt-auto flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border py-2.5 text-xs font-medium tracking-[0.04em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] focus-visible:ring-offset-1 sm:gap-2 sm:py-3.5 sm:text-sm sm:tracking-[0.06em] ${
                        isOutOfStock
                            ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400'
                            : addState === 'added'
                              ? 'cursor-default border-[#C5A880] bg-[#F4ECE3] text-stone-950'
                              : addState === 'adding'
                                ? 'cursor-wait border-stone-900 bg-stone-800 text-white'
                                : 'border-stone-900 bg-stone-900 text-white hover:border-black hover:bg-black hover:shadow-md'
                    }`}
                >
                    <motion.span
                        key={isOutOfStock ? 'out' : addState}
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2"
                    >
                        {isOutOfStock ? (
                            <>
                                <ShoppingBag
                                    size={15}
                                    className="sm:h-4 sm:w-4"
                                />
                                Out of Stock
                            </>
                        ) : addState === 'adding' ? (
                            <>
                                <Loader2
                                    size={15}
                                    className="animate-spin motion-reduce:animate-none sm:h-4 sm:w-4"
                                />
                                Adding...
                            </>
                        ) : addState === 'added' ? (
                            <>
                                <Check
                                    size={15}
                                    strokeWidth={2.4}
                                    className="text-[#8E6F4E] sm:h-4 sm:w-4"
                                />
                                Added to Bag
                            </>
                        ) : (
                            <>
                                <ShoppingBag
                                    size={15}
                                    className="sm:h-4 sm:w-4"
                                />
                                Add to Cart
                            </>
                        )}
                    </motion.span>
                </button>

            </div>

        </article>

    );

}