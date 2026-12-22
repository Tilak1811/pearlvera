'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    Heart,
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


        if (isOutOfStock) {
            return;
        }


        addToCart(product);

        flyToCart({
            sourceElement: imageContainerRef.current,
            imageUrl: productImage,
        });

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

        <motion.article
            whileHover={{
                y: -8,
            }}
            transition={{
                duration: 0.3,
            }}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-500 hover:shadow-2xl sm:rounded-[32px]"
        >


            {/* ==================================
                IMAGE
            ================================== */}

            <div className="relative">


                <Link
                    href={productUrl}
                    aria-label={`View ${product.name}`}
                >

                    <div
                        ref={imageContainerRef}
                        className="relative aspect-square overflow-hidden bg-[#F7F3EE]"
                    >


                        <Image
                            src={productImage}
                            alt={product.name}
                            fill
                            sizes="(max-width: 1023px) 50vw, 25vw"
                            className="object-contain p-3 transition duration-700 group-hover:scale-110 sm:p-8"
                        />


                        {/* CATEGORY */}

                        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-stone-700 shadow sm:left-5 sm:top-5 sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.2em]">

                            {product.category}

                        </span>


                        {/* OUT OF STOCK */}

                        {isOutOfStock && (

                            <div className="absolute inset-0 flex items-center justify-center bg-black/10">

                                <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.15em] text-stone-900 shadow sm:px-5 sm:py-2 sm:text-xs">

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
                    className="btn-squeeze absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-md backdrop-blur-sm hover:scale-105 sm:right-5 sm:top-5"
                >

                    <Heart
                        size={19}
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
                            className="absolute bottom-2 right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-stone-900 shadow-md transition hover:bg-stone-900 hover:text-white lg:hidden"
                        >
                            <Eye size={18} />
                        </Link>

                        <Link
                            href={productUrl}
                            className="absolute inset-x-0 bottom-6 z-10 hidden justify-center opacity-0 transition duration-300 group-hover:opacity-100 lg:flex"
                        >

                            <span className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-stone-900 shadow-lg transition hover:bg-stone-900 hover:text-white">

                                <Eye size={18} />

                                Quick View

                            </span>

                        </Link>
                    </>

                )}

            </div>


            {/* ==================================
                PRODUCT INFO
            ================================== */}

            <div className="flex flex-1 flex-col p-3.5 sm:p-6">


                {/* ==================================
                    RATING
                ================================== */}

                <div className="mb-1.5 flex items-center gap-1.5 sm:mb-3 sm:gap-2">

                    <Star
                        size={14}
                        className="fill-yellow-400 text-yellow-400 sm:h-4 sm:w-4"
                    />


                    <span className="text-xs text-stone-700 sm:text-sm">

                        {productRating > 0
                            ? productRating.toFixed(1)
                            : 'New'}

                    </span>


                    {productReviews > 0 && (

                        <span className="text-xs text-stone-500 sm:text-sm">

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
                >

                    <TitleHeading
                        className="line-clamp-2 text-base leading-snug text-stone-900 transition hover:text-stone-600 sm:text-2xl sm:leading-normal"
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

                <p className="mt-1.5 text-base font-semibold text-stone-900 sm:mt-3 sm:text-2xl">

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

                        <p className="mb-3 mt-1.5 text-[11px] font-medium text-amber-600 sm:mb-6 sm:mt-2 sm:text-xs">

                            Only {productStock}{' '}
                            {productStock === 1
                                ? 'piece'
                                : 'pieces'}{' '}
                            left

                        </p>

                    )}

                {!(productStock > 0 && productStock <= 5) && (
                    <div className="mb-3 sm:mb-6" />
                )}


                {/* ==================================
                    ADD TO CART
                ================================== */}

                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className={`btn-squeeze mt-auto flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-medium sm:gap-2 sm:py-4 sm:text-base ${isOutOfStock
                            ? 'cursor-not-allowed bg-stone-200 text-stone-400'
                            : 'bg-stone-900 text-white hover:bg-black hover:shadow-md'
                        }`}
                >

                    <ShoppingBag
                        size={16}
                        className="sm:h-[18px] sm:w-[18px]"
                    />


                    {isOutOfStock
                        ? 'Out of Stock'
                        : 'Add to Cart'}

                </button>

            </div>

        </motion.article>

    );

}