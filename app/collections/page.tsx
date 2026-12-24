'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
    ArrowDownRight,
    ArrowRight,
    SlidersHorizontal,
    X,
} from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/ui/ProductCardSkeleton';
import ScrollReveal from '@/components/ui/ScrollReveal';
import { fetchPublicProducts } from '@/lib/publicProducts';
import type { Product } from '@/lib/types';

type SortOption = 'newest' | 'price-asc' | 'price-desc';

type CuratedCollection = {
    id: string;
    category: string;
    title: string;
    subtitle: string;
    description: string;
    image: string;
    isProductImage?: boolean;
};

const CURATED_COLLECTIONS: CuratedCollection[] = [
    {
        id: 'bridal',
        category: 'Bridal',
        title: 'Bridal Elegance',
        subtitle: 'Heirloom Pearl Pieces',
        description:
            'Luminous ivory pearl purses designed to grace wedding ceremonies, receptions, and unforgettable milestone celebrations.',
        image: '/collections/bridal.jpg',
    },
    {
        id: 'evening',
        category: 'Evening',
        title: 'Evening Grace',
        subtitle: 'After-Hours Sophistication',
        description:
            'Sculptural beaded silhouettes that catch twilight and candlelight, crafted for formal galas and intimate dinners.',
        image: '/collections/evening.jpg',
    },
    {
        id: 'luxury',
        category: 'Luxury',
        title: 'Signature Luxury',
        subtitle: 'The Atelier Icons',
        description:
            'Our quintessential handcrafted creations combining intricate beadweaving, balanced proportions, and timeless poise.',
        image: '/collections/luxury.jpg',
    },
];

function CollectionsContent() {
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get('category')?.trim() || 'All';

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
    const [sortBy, setSortBy] = useState<SortOption>('newest');

    const discoveryRef = useRef<HTMLElement | null>(null);

    // ==========================================
    // LOAD VISIBLE PRODUCTS
    // ==========================================

    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);
            setLoadError(false);
            const data = await fetchPublicProducts();
            setProducts(data);
        } catch (error) {
            console.error('Failed to load collection products:', error);
            setLoadError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function loadInitialProducts() {
            try {
                const data = await fetchPublicProducts();
                if (!cancelled) {
                    setProducts(data);
                }
            } catch (error) {
                console.error('Failed to load collection products:', error);
                if (!cancelled) {
                    setLoadError(true);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadInitialProducts();

        return () => {
            cancelled = true;
        };
    }, []);

    // ==========================================
    // VISIBLE PRODUCTS & DYNAMIC COLLECTIONS
    // ==========================================

    const visibleProducts = useMemo(() => {
        return products.filter((product) => product.visible !== false);
    }, [products]);

    const categoryCounts = useMemo(() => {
        const counts = new Map<string, number>();
        for (const product of visibleProducts) {
            const key = product.category || 'Luxury';
            counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        return counts;
    }, [visibleProducts]);

    const availableCategories = useMemo(() => {
        const base = ['Bridal', 'Evening', 'Luxury'];
        const extra = Array.from(categoryCounts.keys()).filter(
            (cat) => !base.includes(cat)
        );
        return ['All', ...base, ...extra];
    }, [categoryCounts]);

    const displayedCollections = useMemo(() => {
        const baseSet = new Set(
            CURATED_COLLECTIONS.map((col) => col.category.toLowerCase())
        );

        const extraCollections: CuratedCollection[] = Array.from(
            categoryCounts.keys()
        )
            .filter((cat) => !baseSet.has(cat.toLowerCase()))
            .map((cat) => {
                const sample = visibleProducts.find(
                    (product) =>
                        (product.category || '').toLowerCase() ===
                        cat.toLowerCase()
                );

                return {
                    id: cat.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    category: cat,
                    title: `${cat} Collection`,
                    subtitle: 'Pearlvera Curation',
                    description: `Explore handcrafted ${cat.toLowerCase()} pieces from the Pearlvera collection.`,
                    image:
                        sample?.image ||
                        sample?.images?.[0] ||
                        '/collections/luxury.jpg',
                    isProductImage: Boolean(sample?.image || sample?.images?.[0]),
                };
            });

        return [...CURATED_COLLECTIONS, ...extraCollections];
    }, [categoryCounts, visibleProducts]);

    // ==========================================
    // FILTER & SORT PRODUCTS
    // ==========================================

    const filteredAndSortedProducts = useMemo(() => {
        const filtered = visibleProducts.filter((product) => {
            if (activeCategory.toLowerCase() === 'all') return true;
            return (
                product.category.toLowerCase() === activeCategory.toLowerCase()
            );
        });

        const sorted = [...filtered];

        if (sortBy === 'price-asc') {
            sorted.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-desc') {
            sorted.sort((a, b) => b.price - a.price);
        } else {
            // 'newest'
            sorted.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        }

        return sorted;
    }, [visibleProducts, activeCategory, sortBy]);

    // ==========================================
    // HANDLERS
    // ==========================================

    function handleSelectCollection(category: string) {
        setActiveCategory(category);
        if (discoveryRef.current) {
            const prefersReducedMotion =
                typeof window !== 'undefined' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            discoveryRef.current.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start',
            });
        }
    }

    function handleClearFilters() {
        setActiveCategory('All');
        setSortBy('newest');
    }

    const hasActiveFilters = activeCategory !== 'All' || sortBy !== 'newest';

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased selection:bg-[#EAE0D5] selection:text-stone-900">
            <Navbar />

            <main>
                {/* ========================================================= */}
                {/* SECTION A: EDITORIAL HERO                                 */}
                {/* ========================================================= */}
                <section className="relative overflow-hidden py-12 sm:py-20 lg:py-28">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#F4ECE3]/65 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-[#EFE6DC]/55 blur-3xl"
                    />

                    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <div className="grid items-center gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-16">
                            {/* Editorial Copy */}
                            <ScrollReveal className="text-center lg:col-span-6 lg:text-left">
                                <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                    Pearlvera Collections
                                </p>

                                <h1
                                    className="mt-5 text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl lg:text-[62px] lg:leading-[1.12]"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Discover Our Collections
                                </h1>

                                <div
                                    aria-hidden="true"
                                    className="mx-auto mt-6 h-px w-16 bg-[#C5A880]/80 lg:mx-0"
                                />

                                <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-stone-600 sm:text-lg sm:leading-9 lg:mx-0">
                                    Explore curated pearl and beaded purses composed for
                                    luminous occasions and timeless personal style.
                                </p>

                                <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row lg:justify-start">
                                    <button
                                        type="button"
                                        onClick={() => handleSelectCollection('All')}
                                        className="btn-squeeze group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-[0.06em] text-white transition-all duration-300 hover:bg-black hover:shadow-lg hover:shadow-stone-900/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] focus-visible:ring-offset-2 sm:w-auto"
                                    >
                                        <span>Explore All Pieces</span>
                                        <ArrowDownRight
                                            size={16}
                                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                                        />
                                    </button>

                                    <Link
                                        href="/shop"
                                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-stone-300/90 bg-[#FCFBF9] px-8 py-3.5 text-sm font-medium tracking-[0.06em] text-stone-800 transition-colors duration-200 hover:border-[#C5A880] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] focus-visible:ring-offset-2 sm:w-auto"
                                    >
                                        <span>Visit Shop</span>
                                        <ArrowRight size={15} />
                                    </Link>
                                </div>
                            </ScrollReveal>

                            {/* Hero Editorial Visual */}
                            <ScrollReveal delay={0.1} className="lg:col-span-6">
                                <figure className="mx-auto max-w-md lg:ml-auto lg:mr-0 lg:max-w-lg">
                                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-stone-200/75 bg-[#FCFBF9] shadow-[0_24px_60px_-28px_rgba(28,25,23,0.22)]">
                                        <Image
                                            src="/hero/hero-bag.jpg"
                                            alt="Pearlvera curated luxury pearl handbag"
                                            fill
                                            priority
                                            sizes="(max-width: 1023px) 92vw, 42vw"
                                            className="object-cover"
                                        />
                                    </div>
                                    <figcaption className="mt-4 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.26em] text-stone-500">
                                        <span>Pearlvera</span>
                                        <span>Curated Purses</span>
                                    </figcaption>
                                </figure>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION B: COLLECTIONS GRID                               */}
                {/* ========================================================= */}
                <section className="border-y border-stone-200/75 bg-[#FCFBF9] py-16 sm:py-24 lg:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 sm:mb-14 md:flex-row md:items-end">
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                    The Curations
                                </p>
                                <h2
                                    className="mt-3 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Explore by Collection
                                </h2>
                            </div>
                            <p className="max-w-md text-sm leading-7 text-stone-600 sm:text-base">
                                Select a collection below to discover our handcrafted designs by
                                occasion and silhouette.
                            </p>
                        </ScrollReveal>

                        <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
                            {displayedCollections.map((col, idx) => {
                                const count = categoryCounts.get(col.category) ?? 0;
                                const isSelected =
                                    activeCategory.toLowerCase() ===
                                    col.category.toLowerCase();

                                return (
                                    <ScrollReveal
                                        key={col.id}
                                        delay={Math.min(idx, 5) * 0.06}
                                        className="h-full"
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSelectCollection(col.category)
                                            }
                                            aria-pressed={isSelected}
                                            className={`group flex h-full w-full flex-col overflow-hidden rounded-[24px] border text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] focus-visible:ring-offset-2 motion-reduce:transition-none lg:hover:-translate-y-1 sm:rounded-[28px] ${
                                                isSelected
                                                    ? 'border-[#C5A880] bg-white shadow-[0_20px_44px_-22px_rgba(28,25,23,0.2)] ring-1 ring-[#C5A880]/30'
                                                    : 'border-stone-200/85 bg-white shadow-[0_2px_12px_-6px_rgba(28,25,23,0.08)] hover:border-[#C5A880]/60 lg:hover:shadow-[0_20px_42px_-20px_rgba(28,25,23,0.18)]'
                                            }`}
                                        >
                                            <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-stone-100 bg-[#FAF8F5]">
                                                <Image
                                                    src={col.image}
                                                    alt={col.title}
                                                    fill
                                                    sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 31vw"
                                                    className={`transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
                                                        col.isProductImage
                                                            ? 'object-contain p-6 lg:group-hover:scale-[1.05]'
                                                            : 'object-cover lg:group-hover:scale-[1.05]'
                                                    }`}
                                                />

                                                <div className="absolute left-4 top-4 rounded-full border border-stone-200/70 bg-[#FCFBF9]/95 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-stone-700 shadow-xs backdrop-blur-sm sm:left-5 sm:top-5 sm:text-[11px]">
                                                    {loading
                                                        ? col.category
                                                        : `${count} ${count === 1 ? 'Piece' : 'Pieces'}`}
                                                </div>
                                            </div>

                                            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 lg:p-8">
                                                <div>
                                                    <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#8E6F4E]">
                                                        {col.subtitle}
                                                    </p>
                                                    <h3
                                                        className="mt-2 text-2xl font-medium text-stone-950 transition-colors duration-200 group-hover:text-[#7A5E3E]"
                                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                                    >
                                                        {col.title}
                                                    </h3>
                                                    <p className="mt-3 text-sm leading-7 text-stone-600">
                                                        {col.description}
                                                    </p>
                                                </div>

                                                <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-5">
                                                    <span className="text-xs font-medium uppercase tracking-[0.2em] text-stone-900">
                                                        {isSelected
                                                            ? 'Viewing Collection'
                                                            : 'Explore Collection'}
                                                    </span>
                                                    <span
                                                        className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                                                            isSelected
                                                                ? 'border-stone-900 bg-stone-900 text-white'
                                                                : 'border-stone-300/90 bg-[#FCFBF9] text-stone-900 group-hover:border-stone-900 group-hover:bg-stone-900 group-hover:text-white'
                                                        }`}
                                                    >
                                                        <ArrowRight
                                                            size={14}
                                                            className="transition-transform duration-300 group-hover:translate-x-0.5"
                                                        />
                                                    </span>
                                                </div>
                                            </div>
                                        </button>
                                    </ScrollReveal>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION C: PRODUCT DISCOVERY, FILTERING & SORTING         */}
                {/* ========================================================= */}
                <section
                    ref={discoveryRef}
                    id="collection-discovery"
                    className="scroll-mt-24 py-16 sm:py-20 lg:py-28"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        {/* Discovery Header */}
                        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-stone-200/80 pb-6 sm:mb-10 sm:gap-6 sm:pb-8 lg:flex-row lg:items-end">
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                    Product Discovery
                                </p>
                                <h2
                                    className="mt-2.5 text-2xl font-medium tracking-tight text-stone-950 sm:text-4xl"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    {activeCategory === 'All'
                                        ? 'All Curated Pieces'
                                        : `${activeCategory} Collection`}
                                </h2>
                                {!loading && (
                                    <p className="mt-2 text-sm text-stone-500">
                                        Showing {filteredAndSortedProducts.length}{' '}
                                        {filteredAndSortedProducts.length === 1
                                            ? 'piece'
                                            : 'pieces'}
                                    </p>
                                )}
                            </div>

                            {/* Filter & Sort Controls */}
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="flex min-h-11 items-center gap-2 rounded-full border border-stone-300/90 bg-[#FCFBF9] px-4 text-sm text-stone-700 transition-colors focus-within:border-[#C5A880]">
                                    <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#8E6F4E]" />
                                    <label
                                        htmlFor="collection-sort"
                                        className="sr-only"
                                    >
                                        Sort products
                                    </label>
                                    <select
                                        id="collection-sort"
                                        aria-label="Sort products"
                                        value={sortBy}
                                        onChange={(e) =>
                                            setSortBy(e.target.value as SortOption)
                                        }
                                        className="min-h-11 bg-transparent pr-2 text-sm font-medium text-stone-800 outline-none"
                                    >
                                        <option value="newest">Sort: Newest</option>
                                        <option value="price-asc">
                                            Price: Low to High
                                        </option>
                                        <option value="price-desc">
                                            Price: High to Low
                                        </option>
                                    </select>
                                </div>

                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={handleClearFilters}
                                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-stone-300/90 bg-[#FCFBF9] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-stone-700 transition hover:border-[#C5A880] hover:bg-white hover:text-stone-950"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                        <span>Clear Filters</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Category Filter Pills */}
                        <div
                            className="mb-8 flex flex-wrap items-center gap-2.5 sm:mb-12 sm:gap-3"
                            role="group"
                            aria-label="Filter by collection category"
                        >
                            {availableCategories.map((category) => {
                                const isActive =
                                    activeCategory.toLowerCase() ===
                                    category.toLowerCase();
                                const count =
                                    category === 'All'
                                        ? visibleProducts.length
                                        : categoryCounts.get(category) ?? 0;

                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => setActiveCategory(category)}
                                        aria-pressed={isActive}
                                        className={`inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-sm transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] focus-visible:ring-offset-1 sm:px-6 ${
                                            isActive
                                                ? 'bg-stone-900 text-white shadow-sm'
                                                : 'border border-stone-300/90 bg-[#FCFBF9] text-stone-700 hover:border-[#C5A880]/80 hover:bg-white hover:text-stone-950'
                                        }`}
                                    >
                                        <span>{category}</span>
                                        {!loading && (
                                            <span
                                                className={`ml-2 text-xs ${
                                                    isActive
                                                        ? 'text-stone-300'
                                                        : 'text-stone-400'
                                                }`}
                                            >
                                                ({count})
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Product Grid / Loading / Empty State */}
                        {loading ? (
                            <div
                                role="status"
                                aria-label="Loading collection products"
                                className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 lg:gap-8"
                            >
                                {[1, 2, 3, 4, 5, 6].map((item) => (
                                    <ProductCardSkeleton key={item} />
                                ))}
                            </div>
                        ) : loadError ? (
                            <div
                                role="alert"
                                className="rounded-[28px] border border-stone-200/80 bg-[#FCFBF9] px-6 py-16 text-center sm:py-20"
                            >
                                <p className="text-[11px] uppercase tracking-[0.35em] text-[#8E6F4E]">
                                    Unable to Load
                                </p>
                                <h3
                                    className="mt-3 text-2xl font-medium text-stone-900"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    We couldn&apos;t load our collections right now
                                </h3>
                                <p className="mx-auto mt-3 max-w-md text-sm text-stone-600">
                                    Please check your connection and try again to view our handcrafted pieces.
                                </p>
                                <button
                                    type="button"
                                    onClick={loadProducts}
                                    className="btn-squeeze mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-wider text-white hover:bg-black"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : filteredAndSortedProducts.length === 0 ? (
                            <div className="rounded-[28px] border border-stone-200/80 bg-[#FCFBF9] px-6 py-16 text-center sm:py-20">
                                <p className="text-[11px] uppercase tracking-[0.35em] text-[#8E6F4E]">
                                    No Matching Pieces
                                </p>
                                <h3
                                    className="mt-3 text-2xl font-medium text-stone-900"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Nothing found in {activeCategory}
                                </h3>
                                <p className="mx-auto mt-3 max-w-md text-sm text-stone-600">
                                    We could not find any available purses matching your current filter selection.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleClearFilters}
                                    className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-wider text-white transition hover:bg-black"
                                >
                                    View All Collections
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 lg:gap-8">
                                {filteredAndSortedProducts.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION D: CLOSING CALL TO ACTION                         */}
                {/* ========================================================= */}
                <section className="border-t border-stone-200/75 bg-[#FCFBF9] py-20 sm:py-24 lg:py-32">
                    <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
                        <ScrollReveal>
                            <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                Explore Pearlvera
                            </p>

                            <h2
                                className="mt-4 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl lg:leading-[1.15]"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Find a Piece Made for Your Moment
                            </h2>

                            <div
                                aria-hidden="true"
                                className="mx-auto mt-6 h-px w-14 bg-[#C5A880]/80"
                            />

                            <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-stone-600 sm:text-lg sm:leading-9">
                                Browse every handcrafted pearl and beaded design in the
                                Pearlvera shop.
                            </p>

                            <div className="mt-10 flex justify-center">
                                <Link
                                    href="/shop"
                                    className="btn-squeeze group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-stone-900 px-9 py-4 text-sm font-medium tracking-[0.06em] text-white transition-all duration-300 hover:bg-black hover:shadow-xl hover:shadow-stone-900/15 sm:w-auto"
                                >
                                    <span>Shop All Pieces</span>
                                    <ArrowRight
                                        size={16}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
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

export default function CollectionsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FAF8F5]">
                    <Navbar />
                    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-12">
                        <div className="pv-shimmer h-96 rounded-[28px]" />
                    </div>
                    <Footer />
                </div>
            }
        >
            <CollectionsContent />
        </Suspense>
    );
}
