'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

const collections = [
    {
        title: 'Bridal Collection',
        description:
            'Handcrafted bead purses for unforgettable wedding moments.',
        image: '/collections/bridal.jpg',
        href: '/shop?category=Bridal',
    },
    {
        title: 'Evening Collection',
        description:
            'Elegant silhouettes designed for sophisticated evenings.',
        image: '/collections/evening.jpg',
        href: '/shop?category=Evening',
    },
    {
        title: 'Luxury Collection',
        description:
            'Signature Pearlvera masterpieces crafted with precision.',
        image: '/collections/luxury.jpg',
        href: '/shop?category=Luxury',
    },
];

export default function FeaturedCollections() {
    return (
        <section className="bg-white py-14 sm:py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">

                <div className="mb-8 text-center sm:mb-16">

                    <p className="text-xs uppercase tracking-[0.35em] text-stone-500 sm:text-sm">
                        Curated Collections
                    </p>

                    <h2
                        className="mt-3 text-3xl text-stone-900 sm:mt-4 sm:text-4xl lg:text-5xl"
                        style={{ fontFamily: 'var(--font-playfair)' }}
                    >
                        Crafted for Every Occasion
                    </h2>

                </div>

                <div className="grid gap-5 sm:gap-8 md:grid-cols-3 lg:gap-10">

                    {collections.map((collection, index) => (

                        <motion.div
                            key={collection.title}
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{
                                duration: 0.52,
                                delay: index * 0.08,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                        >

                            <Link
                                href={collection.href}
                                className="group block overflow-hidden rounded-3xl bg-[#F7F3EE] shadow-md transition duration-500 hover:-translate-y-3 hover:shadow-2xl lg:rounded-[36px]"
                            >

                                <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/5] lg:aspect-auto lg:h-[420px]">

                                    <Image
                                        src={collection.image}
                                        alt={collection.title}
                                        fill
                                        sizes="(max-width: 767px) 100vw, 33vw"
                                        className="object-cover transition duration-700 group-hover:scale-110"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />

                                    <div className="absolute bottom-5 left-5 right-5 text-white md:bottom-5 md:left-5 md:right-5 lg:bottom-10 lg:left-8 lg:right-8">

                                        <h3
                                            className="text-2xl md:text-xl lg:text-3xl"
                                            style={{
                                                fontFamily:
                                                    'var(--font-playfair)',
                                            }}
                                        >
                                            {collection.title}
                                        </h3>

                                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-stone-100 md:mt-1.5 md:leading-5 lg:mt-3 lg:line-clamp-none lg:text-sm lg:leading-7">
                                            {collection.description}
                                        </p>

                                        <span className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] md:mt-3 lg:mt-8 lg:text-sm">
                                            Explore →
                                        </span>

                                    </div>

                                </div>

                            </Link>

                        </motion.div>

                    ))}

                </div>

            </div>
        </section>
    );
}