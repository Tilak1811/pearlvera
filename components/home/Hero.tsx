'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

export default function Hero() {
    return (
        <section className="relative overflow-hidden bg-[#FAF8F5]">

            {/* Background Decoration */}

            <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-stone-200/40 blur-3xl" />
            <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-[#F4ECE3] blur-3xl" />

            <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 py-10 sm:gap-12 sm:px-6 sm:py-16 lg:min-h-[90vh] lg:flex-row">

                {/* Left */}

                <motion.div
                    className="w-full lg:w-1/2"
                    initial={{ opacity: 0, x: -60 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.8,
                        ease: "easeOut",
                    }}
                >

                    <p className="mb-4 inline-block rounded-full border border-stone-300 bg-white/70 px-4 py-1.5 text-[11px] uppercase tracking-[0.28em] text-stone-600 backdrop-blur sm:mb-6 sm:px-5 sm:py-2 sm:text-xs sm:tracking-[0.35em]">
                        Luxury Handcrafted Collection
                    </p>

                    <h1
                        className="text-4xl font-semibold leading-tight text-stone-900 sm:text-5xl lg:text-7xl"
                        style={{ fontFamily: 'var(--font-playfair)' }}
                    >
                        Carry
                        <br />
                        Luxury.
                        <br />
                        Wear Art.
                    </h1>

                    <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 sm:mt-8 sm:text-lg sm:leading-8">
                        Every Pearlvera purse is handcrafted with premium beads,
                        timeless elegance, and exceptional craftsmanship,
                        designed to become part of your story.
                    </p>

                    <motion.div
                        className="mt-7 flex flex-wrap gap-3 sm:mt-10 sm:gap-5"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            delay: 0.6,
                            duration: 0.7,
                        }}
                    >

                        <Link
                            href="/shop"
                            className="btn-squeeze inline-flex min-h-11 items-center justify-center rounded-full bg-stone-900 px-5 py-3 text-sm text-white hover:bg-stone-800 hover:shadow-md sm:px-8 sm:py-4 sm:text-base"
                        >
                            Shop Collection
                        </Link>

                        <Link
                            href="/collections"
                            className="btn-squeeze inline-flex min-h-11 items-center justify-center rounded-full border border-stone-300 bg-white px-5 py-3 text-sm text-stone-800 hover:bg-stone-100 sm:px-8 sm:py-4 sm:text-base"
                        >
                            Explore Collections
                        </Link>

                    </motion.div>

                    {/* Brand Pillars */}

                    <motion.div
                        className="mt-8 grid grid-cols-3 gap-3 border-t border-[#C5A880]/30 pt-6 sm:mt-14 sm:flex sm:flex-wrap sm:gap-12 sm:pt-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                            delay: 0.9,
                            duration: 0.8,
                        }}
                    >

                        <div>
                            <p
                                className="text-lg font-medium text-stone-900 sm:text-2xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Artisan Made
                            </p>

                            <p className="mt-1.5 text-[11px] uppercase leading-tight tracking-wider text-stone-500 sm:mt-2 sm:text-xs sm:tracking-widest">
                                Artisan Crafted
                            </p>
                        </div>

                        <div>
                            <p
                                className="text-lg font-medium text-stone-900 sm:text-2xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Handmade
                            </p>

                            <p className="mt-1.5 text-[11px] uppercase leading-tight tracking-wider text-stone-500 sm:mt-2 sm:text-xs sm:tracking-widest">
                                Pearl &amp; Beadwork
                            </p>
                        </div>

                        <div>
                            <p
                                className="text-lg font-medium text-stone-900 sm:text-2xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Pan-India
                            </p>

                            <p className="mt-1.5 text-[11px] uppercase leading-tight tracking-wider text-stone-500 sm:mt-2 sm:text-xs sm:tracking-widest">
                                Free Shipping
                            </p>
                        </div>

                    </motion.div>

                </motion.div>



                {/* Right */}

                <div className="flex w-full items-center justify-center lg:w-1/2">
                    <motion.div
                        className="relative h-[360px] w-full max-w-[500px] sm:h-[480px] lg:h-[650px]"
                        animate={{ y: [0, -10, 0] }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                    >
                        <Image
                            src="/hero/hero-bag.webp"
                            alt="Luxury Pearlvera Bag"
                            fill
                            priority
                            fetchPriority="high"
                            sizes="(max-width: 640px) calc(100vw - 48px), 500px"
                            className="object-contain"
                        />
                    </motion.div>
                </div>

            </div>

        </section >

    );
}