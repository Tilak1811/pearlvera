import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Gem, Heart, Sparkles } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ScrollReveal from '@/components/ui/ScrollReveal';
import { SITE_URL } from '@/lib/constants';

const title = 'About Us — The Art of Timeless Elegance';
const description =
    'Discover the story, craftsmanship, and philosophy behind Pearlvera handcrafted pearl and beaded luxury purses.';

export const metadata: Metadata = {
    title,
    description,
    alternates: {
        canonical: `${SITE_URL}/about`,
    },
    openGraph: {
        type: 'website',
        title: `${title} | Pearlvera`,
        description,
        url: `${SITE_URL}/about`,
        images: [
            {
                url: `${SITE_URL}/opengraph-image.jpg`,
                width: 1200,
                height: 630,
                alt: 'About Pearlvera — Handcrafted Luxury Pearl Purses',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: `${title} | Pearlvera`,
        description,
        images: [`${SITE_URL}/opengraph-image.jpg`],
    },
};

const PHILOSOPHY_PILLARS = [
    {
        index: '01',
        title: 'Craftsmanship',
        description:
            'Celebrating the beauty of intricate details and carefully considered designs.',
        icon: Gem,
    },
    {
        index: '02',
        title: 'Timeless Elegance',
        description:
            'Designs intended to complement special occasions and personal style.',
        icon: Sparkles,
    },
    {
        index: '03',
        title: 'Thoughtful Details',
        description:
            'An appreciation for the small details that make each accessory distinctive.',
        icon: Heart,
    },
] as const;

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased selection:bg-[#EAE0D5] selection:text-stone-900">
            <Navbar />

            <main>
                {/* ========================================================= */}
                {/* SECTION 1: HERO — BRAND INTRODUCTION                      */}
                {/* ========================================================= */}
                <section className="relative overflow-hidden py-14 sm:py-20 lg:py-28">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#F4ECE3]/65 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-[#EFE6DC]/55 blur-3xl"
                    />

                    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                            {/* Editorial Copy */}
                            <ScrollReveal className="text-center lg:col-span-6 lg:text-left">
                                <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                    About Pearlvera
                                </p>

                                <h1
                                    className="mt-5 text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl lg:text-[62px] lg:leading-[1.12]"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    The Art of Timeless Elegance
                                </h1>

                                <div
                                    aria-hidden="true"
                                    className="mx-auto mt-7 h-px w-16 bg-[#C5A880]/80 lg:mx-0"
                                />

                                <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-stone-600 sm:text-lg sm:leading-9 lg:mx-0">
                                    Discover the beauty of handcrafted purses, where delicate
                                    details meet timeless sophistication.
                                </p>

                                <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                                    <Link
                                        href="/shop"
                                        className="btn-squeeze group inline-flex min-h-12 items-center gap-3 rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-[0.06em] text-white transition-all duration-300 hover:bg-black hover:shadow-lg hover:shadow-stone-900/15"
                                    >
                                        <span>Explore Collection</span>
                                        <ArrowRight
                                            size={16}
                                            className="transition-transform duration-300 group-hover:translate-x-1"
                                        />
                                    </Link>
                                </div>
                            </ScrollReveal>

                            {/* Hero Editorial Visual */}
                            <ScrollReveal delay={0.1} className="lg:col-span-6">
                                <figure className="mx-auto max-w-md lg:ml-auto lg:mr-0 lg:max-w-lg">
                                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-stone-200/75 bg-[#FCFBF9] shadow-[0_24px_60px_-28px_rgba(28,25,23,0.22)]">
                                        <Image
                                            src="/hero/hero-bag.jpg"
                                            alt="Pearlvera handcrafted pearl purse"
                                            fill
                                            priority
                                            sizes="(max-width: 1023px) 92vw, 42vw"
                                            className="object-cover"
                                        />
                                    </div>
                                    <figcaption className="mt-4 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.26em] text-stone-500">
                                        <span>Pearlvera</span>
                                        <span>Handcrafted Purses</span>
                                    </figcaption>
                                </figure>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 2: OUR STORY                                      */}
                {/* ========================================================= */}
                <section className="border-y border-stone-200/75 bg-[#FCFBF9] py-16 sm:py-24 lg:py-32">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
                            {/* Editorial Image */}
                            <ScrollReveal className="order-2 lg:order-1 lg:col-span-6">
                                <div className="mx-auto max-w-md lg:max-w-none">
                                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-stone-200/75 bg-[#FAF8F5] shadow-[0_20px_50px_-26px_rgba(28,25,23,0.16)]">
                                        <Image
                                            src="/collections/bridal.jpg"
                                            alt="Delicate beaded purse detail from the Pearlvera collection"
                                            fill
                                            sizes="(max-width: 1023px) 92vw, 48vw"
                                            className="object-cover"
                                        />
                                    </div>
                                </div>
                            </ScrollReveal>

                            {/* Story Narrative */}
                            <ScrollReveal delay={0.08} className="order-1 lg:order-2 lg:col-span-6">
                                <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                    Our Story
                                </p>

                                <h2
                                    className="mt-4 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl lg:leading-[1.15]"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    More Than an Accessory
                                </h2>

                                <div
                                    aria-hidden="true"
                                    className="mt-6 h-px w-12 bg-[#C5A880]/80"
                                />

                                <p className="mt-7 text-base leading-8 text-stone-600 sm:text-lg sm:leading-9">
                                    At Pearlvera, we celebrate the beauty of thoughtful details. Our
                                    collection brings together delicate beadwork, elegant designs
                                    and a timeless aesthetic, creating purses that make every
                                    occasion feel special.
                                </p>

                                <p className="mt-5 text-base leading-8 text-stone-600 sm:text-[17px] sm:leading-8">
                                    Each piece is designed to harmonize with your personal style —
                                    refined enough for celebratory evenings and understated enough
                                    to remain effortlessly timeless.
                                </p>

                                <div className="mt-10 border-l-2 border-[#C5A880]/70 pl-5">
                                    <p
                                        className="text-lg italic leading-relaxed text-stone-800 sm:text-xl"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        “Elegance lives in the delicate details that linger long
                                        after the moment.”
                                    </p>
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 3: BRAND PHILOSOPHY                               */}
                {/* ========================================================= */}
                <section className="py-16 sm:py-24 lg:py-32">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <ScrollReveal className="mx-auto max-w-2xl text-center">
                            <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                Brand Philosophy
                            </p>
                            <h2
                                className="mt-4 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Guided by Quiet Elegance
                            </h2>
                            <div
                                aria-hidden="true"
                                className="mx-auto mt-6 h-px w-12 bg-[#C5A880]/80"
                            />
                        </ScrollReveal>

                        <div className="mt-14 grid gap-10 border-t border-stone-200/80 pt-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-stone-200/80 lg:mt-16 lg:pt-14">
                            {PHILOSOPHY_PILLARS.map((pillar, idx) => {
                                const Icon = pillar.icon;

                                return (
                                    <ScrollReveal
                                        key={pillar.title}
                                        delay={idx * 0.08}
                                        className="md:px-8 lg:px-10 md:first:pl-0 md:last:pr-0"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FCFBF9] text-[#8E6F4E]">
                                                <Icon size={18} strokeWidth={1.6} />
                                            </span>
                                            <span
                                                className="text-2xl font-normal tracking-wide text-[#C5A880]/75"
                                                style={{ fontFamily: 'var(--font-playfair)' }}
                                            >
                                                {pillar.index}
                                            </span>
                                        </div>

                                        <h3
                                            className="mt-7 text-2xl font-medium text-stone-950 lg:text-[26px]"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            {pillar.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-7 text-stone-600 sm:text-base sm:leading-8">
                                            {pillar.description}
                                        </p>
                                    </ScrollReveal>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 4: VISUAL STORYTELLING                            */}
                {/* ========================================================= */}
                <section className="border-y border-stone-200/75 bg-[#FCFBF9] py-16 sm:py-24 lg:py-32">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <ScrollReveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                    Visual Journal
                                </p>
                                <h2
                                    className="mt-3 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Studies in Light & Form
                                </h2>
                            </div>
                            <p className="max-w-sm text-sm leading-7 text-stone-600 sm:text-right sm:text-base">
                                Soft ivory tones, delicate textures, and graceful silhouettes from
                                the Pearlvera collection.
                            </p>
                        </ScrollReveal>

                        {/* Editorial Asymmetric Lookbook */}
                        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8">
                            {/* Large Feature Plate */}
                            <ScrollReveal className="lg:col-span-7">
                                <figure className="h-full">
                                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[24px] border border-stone-200/70 bg-[#FAF8F5] lg:aspect-[5/6]">
                                        <Image
                                            src="/collections/evening.jpg"
                                            alt="Pearlvera evening purse silhouette"
                                            fill
                                            sizes="(max-width: 1023px) 92vw, 56vw"
                                            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] motion-reduce:transition-none"
                                        />
                                    </div>
                                    <figcaption className="mt-3 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.24em] text-stone-500">
                                        <span>Evening Collection</span>
                                        <span>01</span>
                                    </figcaption>
                                </figure>
                            </ScrollReveal>

                            {/* Paired Pearl-White Product Frames */}
                            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-8">
                                <ScrollReveal delay={0.08}>
                                    <figure>
                                        <div className="relative aspect-square w-full overflow-hidden rounded-[24px] border border-stone-200/70 bg-[#FAF8F5] lg:aspect-[4/3]">
                                            <Image
                                                src="/products/crystal-charm.jpg"
                                                alt="Crystal Charm beaded purse by Pearlvera"
                                                fill
                                                sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 38vw"
                                                className="object-contain p-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] motion-reduce:transition-none sm:p-8"
                                            />
                                        </div>
                                        <figcaption className="mt-3 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.24em] text-stone-500">
                                            <span>Crystal Charm</span>
                                            <span>02</span>
                                        </figcaption>
                                    </figure>
                                </ScrollReveal>

                                <ScrollReveal delay={0.14}>
                                    <figure>
                                        <div className="relative aspect-square w-full overflow-hidden rounded-[24px] border border-stone-200/70 bg-[#FAF8F5] lg:aspect-[4/3]">
                                            <Image
                                                src="/products/royal-beads.jpg"
                                                alt="Royal Beads pearl purse by Pearlvera"
                                                fill
                                                sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 38vw"
                                                className="object-contain p-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04] motion-reduce:transition-none sm:p-8"
                                            />
                                        </div>
                                        <figcaption className="mt-3 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.24em] text-stone-500">
                                            <span>Royal Beads</span>
                                            <span>03</span>
                                        </figcaption>
                                    </figure>
                                </ScrollReveal>
                            </div>

                            {/* Wide Closing Editorial Frame */}
                            <ScrollReveal delay={0.1} className="lg:col-span-12">
                                <figure>
                                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border border-stone-200/70 bg-[#FAF8F5] sm:aspect-[16/9] lg:aspect-[21/9]">
                                        <Image
                                            src="/collections/luxury.jpg"
                                            alt="Pearlvera luxury beaded purse curation"
                                            fill
                                            sizes="(max-width: 1023px) 92vw, 90vw"
                                            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] motion-reduce:transition-none"
                                        />
                                    </div>
                                    <figcaption className="mt-3 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.24em] text-stone-500">
                                        <span>Luxury Signature Series</span>
                                        <span>04</span>
                                    </figcaption>
                                </figure>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 5: CLOSING CALL TO ACTION                         */}
                {/* ========================================================= */}
                <section className="py-20 sm:py-28 lg:py-36">
                    <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
                        <ScrollReveal>
                            <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                The Collection
                            </p>

                            <h2
                                className="mt-4 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl lg:leading-[1.15]"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Discover the Pearlvera Collection
                            </h2>

                            <div
                                aria-hidden="true"
                                className="mx-auto mt-6 h-px w-14 bg-[#C5A880]/80"
                            />

                            <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-stone-600 sm:text-lg sm:leading-9">
                                Find a piece that reflects your style and makes every moment a
                                little more special.
                            </p>

                            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                                <Link
                                    href="/shop"
                                    className="btn-squeeze group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-stone-900 px-9 py-4 text-sm font-medium tracking-[0.06em] text-white transition-all duration-300 hover:bg-black hover:shadow-xl hover:shadow-stone-900/15 sm:w-auto"
                                >
                                    <span>Explore Collection</span>
                                    <ArrowRight
                                        size={16}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </Link>

                                <Link
                                    href="/collections"
                                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-stone-300/90 bg-[#FCFBF9] px-8 py-4 text-sm font-medium tracking-[0.06em] text-stone-800 transition-colors duration-200 hover:border-[#C5A880] hover:bg-white sm:w-auto"
                                >
                                    View Collections
                                </Link>
                            </div>
                        </ScrollReveal>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
