import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
    Sparkles,
    Gem,
    Heart,
    ArrowRight,
    CheckCircle2,
    ShieldCheck,
    PackageCheck,
    Clock,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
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

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased selection:bg-[#EAE0D5] selection:text-stone-900">
            <Navbar />

            <main>
                {/* ========================================================= */}
                {/* SECTION 1: HERO SECTION                                   */}
                {/* ========================================================= */}
                <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 lg:pt-24 lg:pb-36">
                    {/* Subtle Champagne & Pearl Ambient Glow */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-40 top-12 h-96 w-96 rounded-full bg-[#F4ECE3]/70 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-32 top-24 h-[450px] w-[450px] rounded-full bg-[#EFE6DC]/50 blur-3xl"
                    />

                    <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
                        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                            {/* Hero Copy (7 cols on desktop) */}
                            <div className="lg:col-span-7">
                                <div className="inline-flex items-center gap-2 rounded-full border border-stone-300/80 bg-white/80 px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-stone-600 backdrop-blur-sm">
                                    <Sparkles className="h-3.5 w-3.5 text-[#C5A880]" />
                                    <span>About Pearlvera</span>
                                </div>

                                <h1
                                    className="mt-6 text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl lg:text-6xl lg:leading-[1.15]"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    The Art of Timeless Elegance.
                                </h1>

                                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone-600 sm:text-xl sm:leading-relaxed">
                                    Inspired by the delicate harmony of light, form, and handcrafted detail,
                                    Pearlvera creates pearl and beaded purses for life’s most cherished occasions.
                                    Each piece is an invitation to slow down and celebrate the enduring grace of thoughtful artistry.
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
                                    <Link
                                        href="/shop"
                                        className="group inline-flex items-center gap-3 rounded-full bg-stone-900 px-8 py-4 text-sm font-medium tracking-wider text-white transition-all duration-300 hover:bg-stone-800 hover:shadow-lg hover:shadow-stone-900/10"
                                    >
                                        <span>Explore Collection</span>
                                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                    </Link>

                                    <Link
                                        href="/collections"
                                        className="inline-flex items-center rounded-full border border-stone-300/90 bg-white/80 px-8 py-4 text-sm font-medium tracking-wider text-stone-800 backdrop-blur-sm transition-all duration-300 hover:bg-white hover:border-stone-400"
                                    >
                                        View Curations
                                    </Link>
                                </div>

                                {/* Subtle Editorial Badges */}
                                <div className="mt-12 grid grid-cols-3 gap-6 border-t border-stone-200/80 pt-8 sm:max-w-xl">
                                    <div>
                                        <p
                                            className="text-2xl font-semibold text-stone-900 lg:text-3xl"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            100%
                                        </p>
                                        <p className="mt-1 text-xs uppercase tracking-widest text-stone-500">
                                            Handcrafted
                                        </p>
                                    </div>
                                    <div>
                                        <p
                                            className="text-2xl font-semibold text-stone-900 lg:text-3xl"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            Artisanal
                                        </p>
                                        <p className="mt-1 text-xs uppercase tracking-widest text-stone-500">
                                            Beadweaving
                                        </p>
                                    </div>
                                    <div>
                                        <p
                                            className="text-2xl font-semibold text-stone-900 lg:text-3xl"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            Timeless
                                        </p>
                                        <p className="mt-1 text-xs uppercase tracking-widest text-stone-500">
                                            Silhouettes
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Hero Visual (5 cols on desktop) */}
                            <div className="relative lg:col-span-5">
                                <div className="group relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl border border-stone-200/60 bg-white shadow-2xl shadow-stone-300/40 lg:max-w-none">
                                    <Image
                                        src="/hero/hero-bag.jpg"
                                        alt="Pearlvera handcrafted pearl luxury bag"
                                        fill
                                        priority
                                        sizes="(max-width: 1024px) 100vw, 42vw"
                                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/30 via-transparent to-transparent opacity-60" />

                                    <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/40 bg-white/85 p-4 backdrop-blur-md">
                                        <p className="text-xs uppercase tracking-[0.25em] text-stone-500">
                                            Signature Silhouette
                                        </p>
                                        <p
                                            className="mt-0.5 text-base font-medium text-stone-900"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            The Pearlvera Atelier Edition
                                        </p>
                                    </div>
                                </div>

                                {/* Floating Accent Label */}
                                <div
                                    aria-hidden="true"
                                    className="hidden sm:flex absolute -bottom-5 -left-6 items-center gap-2.5 rounded-full border border-stone-200 bg-white/95 px-4 py-2.5 shadow-lg shadow-stone-200/50 backdrop-blur"
                                >
                                    <Gem className="h-4 w-4 text-[#C5A880]" />
                                    <span className="text-xs font-medium uppercase tracking-wider text-stone-700">
                                        Hand-Strung Pearls
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 2: OUR STORY                                      */}
                {/* ========================================================= */}
                <section className="border-y border-stone-200/70 bg-white py-20 md:py-28 lg:py-32">
                    <div className="mx-auto max-w-7xl px-6 lg:px-12">
                        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
                            {/* Left: Editorial Image Composition */}
                            <div className="relative order-2 lg:order-1 lg:col-span-6">
                                <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-stone-200/80 bg-[#FAF8F5] shadow-xl shadow-stone-200/40">
                                    <Image
                                        src="/collections/bridal.jpg"
                                        alt="Pearlvera intricate pearl bridal purse"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-stone-900/10 transition-opacity duration-500 group-hover:opacity-0" />
                                </div>

                                {/* Layered quote accent block */}
                                <div className="mt-6 rounded-2xl border border-stone-200/80 bg-[#FAF8F5] p-6 sm:-mr-8 sm:-mt-12 sm:ml-auto sm:max-w-sm sm:relative sm:z-10 sm:shadow-lg sm:shadow-stone-200/60">
                                    <p
                                        className="text-base italic leading-relaxed text-stone-700"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        “A single purse holds more than essentials; it holds memories, elegance, and the quiet pride of authentic craft.”
                                    </p>
                                    <p className="mt-3 text-xs uppercase tracking-[0.25em] text-stone-500">
                                        The Pearlvera Philosophy
                                    </p>
                                </div>
                            </div>

                            {/* Right: Story Narrative */}
                            <div className="order-1 lg:order-2 lg:col-span-6">
                                <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                                    Our Inspiration & Roots
                                </p>

                                <h2
                                    className="mt-3 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl lg:leading-tight"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    A Story Woven with Elegance.
                                </h2>

                                <div className="mt-6 space-y-5 text-base leading-relaxed text-stone-600 sm:text-lg sm:leading-relaxed">
                                    <p>
                                        Pearlvera was born from a deep appreciation for the artistry of handcrafted adornment.
                                        In an era defined by transient fashion cycles and automated mass production, we sought to create
                                        accessories that honor the beauty of patience, intention, and human touch.
                                    </p>
                                    <p>
                                        Each purse begins as a vision of balanced symmetry and tactile grace. Using carefully selected
                                        pearls and premium beads, our artisans thread, loop, and tension every element row by row.
                                        What emerges is not merely a handbag, but a sculptural work of art meant to accompany you through
                                        every milestone—from evening celebrations to luminous daytime gatherings.
                                    </p>
                                    <p>
                                        We design for the woman who values individuality and timeless poise. With Pearlvera, elegance is not
                                        loud; it is found in the quiet perfection of a handmade seam, the soft sheen of an ivory bead, and
                                        the knowledge that your accessory was crafted with devoted care.
                                    </p>
                                </div>

                                <div className="mt-8 flex items-center gap-6 border-t border-stone-200/80 pt-6">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF8F5] text-stone-900 border border-stone-300">
                                            <Heart className="h-4 w-4 text-[#A68A68]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-stone-900">Crafted with Heart</p>
                                            <p className="text-xs text-stone-500">Every piece individually made</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF8F5] text-stone-900 border border-stone-300">
                                            <Clock className="h-4 w-4 text-[#A68A68]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-stone-900">Patient Mastery</p>
                                            <p className="text-xs text-stone-500">Hours of beadwork per purse</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 3: OUR PHILOSOPHY                                 */}
                {/* ========================================================= */}
                <section className="py-20 md:py-28 lg:py-32">
                    <div className="mx-auto max-w-7xl px-6 lg:px-12">
                        {/* Section Header */}
                        <div className="mx-auto max-w-3xl text-center">
                            <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                                Guiding Values
                            </p>
                            <h2
                                className="mt-3 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Our Philosophy
                            </h2>
                            <p className="mt-4 text-base text-stone-600 sm:text-lg">
                                Three principles shape every silhouette, bead selection, and finished purse we craft.
                            </p>
                        </div>

                        {/* Three Luxury Cards */}
                        <div className="mt-14 grid gap-8 md:grid-cols-3 lg:gap-10">
                            {/* Card 1 */}
                            <div className="group relative flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-8 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-stone-300 hover:shadow-xl hover:shadow-stone-200/60 sm:p-10">
                                <div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-stone-900 border border-stone-200 transition-colors duration-300 group-hover:bg-stone-900 group-hover:text-white">
                                            <Sparkles className="h-5 w-5 text-[#C5A880]" />
                                        </div>
                                        <span
                                            className="text-2xl font-light text-stone-300 transition-colors duration-300 group-hover:text-stone-400"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            01
                                        </span>
                                    </div>

                                    <h3
                                        className="mt-8 text-2xl font-medium text-stone-950"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        Timeless Elegance
                                    </h3>

                                    <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                                        Designs that remain beautiful beyond trends. We reject the fleeting nature of fast fashion in favor of classic, sculptural silhouettes that feel as breathtaking years from now as they do today.
                                    </p>
                                </div>

                                <div className="mt-8 pt-6 border-t border-stone-100">
                                    <span className="text-xs uppercase tracking-[0.2em] text-[#A68A68]">
                                        Enduring Beauty
                                    </span>
                                </div>
                            </div>

                            {/* Card 2 */}
                            <div className="group relative flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-8 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-stone-300 hover:shadow-xl hover:shadow-stone-200/60 sm:p-10">
                                <div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-stone-900 border border-stone-200 transition-colors duration-300 group-hover:bg-stone-900 group-hover:text-white">
                                            <Gem className="h-5 w-5 text-[#C5A880]" />
                                        </div>
                                        <span
                                            className="text-2xl font-light text-stone-300 transition-colors duration-300 group-hover:text-stone-400"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            02
                                        </span>
                                    </div>

                                    <h3
                                        className="mt-8 text-2xl font-medium text-stone-950"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        Art of Craftsmanship
                                    </h3>

                                    <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                                        Celebrating the beauty of carefully handcrafted details. From individual bead sorting to exacting tensioning and hand-knotted closures, our craft is a tribute to patient artisanal mastery.
                                    </p>
                                </div>

                                <div className="mt-8 pt-6 border-t border-stone-100">
                                    <span className="text-xs uppercase tracking-[0.2em] text-[#A68A68]">
                                        Artisanal Integrity
                                    </span>
                                </div>
                            </div>

                            {/* Card 3 */}
                            <div className="group relative flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-8 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-stone-300 hover:shadow-xl hover:shadow-stone-200/60 sm:p-10">
                                <div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-stone-900 border border-stone-200 transition-colors duration-300 group-hover:bg-stone-900 group-hover:text-white">
                                            <Heart className="h-5 w-5 text-[#C5A880]" />
                                        </div>
                                        <span
                                            className="text-2xl font-light text-stone-300 transition-colors duration-300 group-hover:text-stone-400"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            03
                                        </span>
                                    </div>

                                    <h3
                                        className="mt-8 text-2xl font-medium text-stone-950"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        Thoughtful Design
                                    </h3>

                                    <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                                        Every detail contributes to a meaningful experience. From comfortable handle drops to the tactile harmony of bead textures against fabric, each dimension is tuned for effortless wear.
                                    </p>
                                </div>

                                <div className="mt-8 pt-6 border-t border-stone-100">
                                    <span className="text-xs uppercase tracking-[0.2em] text-[#A68A68]">
                                        Tactile Harmony
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 4: THE CRAFT BEHIND EVERY PIECE                   */}
                {/* ========================================================= */}
                <section className="border-t border-stone-200/70 bg-white py-20 md:py-28 lg:py-32">
                    <div className="mx-auto max-w-7xl px-6 lg:px-12">
                        {/* Section Header */}
                        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                            <div className="lg:col-span-7">
                                <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                                    Precision & Dedication
                                </p>
                                <h2
                                    className="mt-3 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    The Craft Behind Every Piece
                                </h2>
                            </div>
                            <div className="lg:col-span-5">
                                <p className="text-base leading-relaxed text-stone-600 sm:text-lg">
                                    From the careful selection of high-grade faux pearls and sparkling crystal beads to the final hand-inspection, discover the dedication poured into every Pearlvera creation.
                                </p>
                            </div>
                        </div>

                        {/* Craft Steps / Vignettes */}
                        <div className="mt-14 grid gap-8 md:grid-cols-3">
                            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F5] p-8">
                                <div className="text-xs uppercase tracking-widest text-[#A68A68]">Phase 01</div>
                                <h3
                                    className="mt-2 text-xl font-medium text-stone-900"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Curation of Pearls & Beads
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                                    Every bead is hand-sorted for luster, weight, and color consistency. We look for smooth finishes that reflect light with an understated, pearlescent glow.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F5] p-8">
                                <div className="text-xs uppercase tracking-widest text-[#A68A68]">Phase 02</div>
                                <h3
                                    className="mt-2 text-xl font-medium text-stone-900"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Structured Hand-Weaving
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                                    Employing high-tensile, reinforced cordage, each row is meticulously woven to achieve structural resilience without sacrificing the bag’s fluid grace.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F5] p-8">
                                <div className="text-xs uppercase tracking-widest text-[#A68A68]">Phase 03</div>
                                <h3
                                    className="mt-2 text-xl font-medium text-stone-900"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Artisanal Finishing
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                                    Handles are triple-reinforced, edges are smoothed, and every purse undergoes rigorous tension and aesthetic evaluation before unboxing.
                                </p>
                            </div>
                        </div>

                        {/* Editorial Imagery Mosaic */}
                        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200/70 bg-stone-100">
                                <Image
                                    src="/products/crystal-charm.jpg"
                                    alt="Close-up of pearl bead purse texture"
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                <span className="absolute bottom-4 left-4 text-xs tracking-wider text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    Luminous Details
                                </span>
                            </div>

                            <div className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200/70 bg-stone-100">
                                <Image
                                    src="/products/royal-beads.jpg"
                                    alt="Intricate beadwork structure"
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                <span className="absolute bottom-4 left-4 text-xs tracking-wider text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    Architectural Weave
                                </span>
                            </div>

                            <div className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200/70 bg-stone-100">
                                <Image
                                    src="/collections/evening.jpg"
                                    alt="Evening handbag silhouette"
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                <span className="absolute bottom-4 left-4 text-xs tracking-wider text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    Evening Silhouette
                                </span>
                            </div>

                            <div className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200/70 bg-stone-100">
                                <Image
                                    src="/collections/luxury.jpg"
                                    alt="Pearlvera luxury craftsmanship"
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                <span className="absolute bottom-4 left-4 text-xs tracking-wider text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    Sculptural Form
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 5: OUR PROMISE                                    */}
                {/* ========================================================= */}
                <section className="py-20 md:py-28 lg:py-32">
                    <div className="mx-auto max-w-7xl px-6 lg:px-12">
                        <div className="relative overflow-hidden rounded-3xl border border-[#E8DFD3] bg-gradient-to-b from-[#FBF8F4] to-[#F3ECE3] p-10 shadow-xl shadow-stone-200/50 sm:p-14 lg:p-20">
                            {/* Decorative ambient light */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/70 blur-2xl"
                            />

                            <div className="relative mx-auto max-w-3xl text-center">
                                <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                                    The Pearlvera Standard
                                </p>

                                <h2
                                    className="mt-4 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Made to Make Every Moment Special.
                                </h2>

                                <p className="mt-6 text-base leading-relaxed text-stone-700 sm:text-lg sm:leading-relaxed">
                                    When you carry a Pearlvera purse, you carry a promise of uncompromised elegance,
                                    attentive design, and a memorable customer experience. We pour intentionality into
                                    every touchpoint—from our hands to yours.
                                </p>

                                {/* Three Promise Pillars */}
                                <div className="mt-12 grid gap-6 text-left sm:grid-cols-3">
                                    <div className="rounded-2xl border border-stone-200/60 bg-white/90 p-6 backdrop-blur-sm">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF8F5] text-stone-900 border border-stone-200">
                                            <ShieldCheck className="h-5 w-5 text-[#C5A880]" />
                                        </div>
                                        <h3 className="mt-4 text-base font-semibold text-stone-900">
                                            Hand-Inspected Quality
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                                            Every purse is individually checked for seam strength, bead finish, and symmetry.
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-stone-200/60 bg-white/90 p-6 backdrop-blur-sm">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF8F5] text-stone-900 border border-stone-200">
                                            <PackageCheck className="h-5 w-5 text-[#C5A880]" />
                                        </div>
                                        <h3 className="mt-4 text-base font-semibold text-stone-900">
                                            Luxury Presentation
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                                            Thoughtfully boxed and wrapped to ensure your unboxing feels truly extraordinary.
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-stone-200/60 bg-white/90 p-6 backdrop-blur-sm">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF8F5] text-stone-900 border border-stone-200">
                                            <CheckCircle2 className="h-5 w-5 text-[#C5A880]" />
                                        </div>
                                        <h3 className="mt-4 text-base font-semibold text-stone-900">
                                            Dedicated Support
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                                            Personalized assistance before and after purchase to ensure complete satisfaction.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 6: FINAL CALL TO ACTION                           */}
                {/* ========================================================= */}
                <section className="border-t border-stone-200/70 bg-white py-20 md:py-28 lg:py-32">
                    <div className="mx-auto max-w-7xl px-6 lg:px-12">
                        <div className="mx-auto max-w-3xl text-center">
                            <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                                The Collection Awaits
                            </p>

                            <h2
                                className="mt-4 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Discover Your Kind of Elegance.
                            </h2>

                            <p className="mt-6 text-base leading-relaxed text-stone-600 sm:text-lg sm:leading-relaxed">
                                Find the handcrafted pearl or beaded purse that speaks to your personal style.
                                Designed to elevate your evenings and bring refined artistry to every step.
                            </p>

                            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                                <Link
                                    href="/shop"
                                    className="group inline-flex items-center gap-3 rounded-full bg-stone-900 px-9 py-4 text-sm font-medium tracking-wider text-white transition-all duration-300 hover:bg-stone-800 hover:shadow-xl hover:shadow-stone-900/15"
                                >
                                    <span>Explore Collection</span>
                                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                </Link>

                                <Link
                                    href="/collections"
                                    className="inline-flex items-center rounded-full border border-stone-300 bg-white px-9 py-4 text-sm font-medium tracking-wider text-stone-800 transition-all duration-300 hover:bg-stone-50 hover:border-stone-400"
                                >
                                    Browse Collections
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
