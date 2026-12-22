'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
    ArrowDownRight,
    ArrowRight,
    SlidersHorizontal,
    Sparkles,
    X,
} from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/ui/ProductCardSkeleton';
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
    // VISIBLE PRODUCTS & DYNAMIC CATEGORIES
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
            discoveryRef.current.scrollIntoView({
                behavior: 'smooth',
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
                {/* SECTION 1: EDITORIAL HERO                                 */}
                {/* ========================================================= */}
                <section className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 md:pt-20 md:pb-24 lg:pt-24 lg:pb-28">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#F4ECE3]/80 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#EFE6DC]/60 blur-3xl"
                    />

                    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
                            {/* Hero Text */}
                            <div className="lg:col-span-7">
                                <div className="inline-flex items-center gap-2 rounded-full border border-stone-300/80 bg-white/80 px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-stone-600 backdrop-blur-sm">
                                    <Sparkles className="h-3.5 w-3.5 text-[#C5A880]" />
                                    <span>Pearlvera Atelier</span>
                                </div>

                                <h1
                                    className="mt-5 text-3xl font-medium tracking-tight text-stone-950 sm:mt-6 sm:text-5xl lg:text-6xl lg:leading-[1.12]"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Curated Elegance
                                </h1>

                                <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:mt-6 sm:text-xl sm:leading-relaxed">
                                    Discover pieces that bring timeless beauty to every occasion.
                                </p>

                                <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-500 sm:mt-4 sm:text-base">
                                    Each collection is thoughtfully composed around luminous pearls, sculpted silhouettes, and patient handcrafted beadwork.
                                </p>

                                <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
                                    <button
                                        type="button"
                                        onClick={() => handleSelectCollection('All')}
                                        className="btn-squeeze group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-medium tracking-wider text-white hover:bg-stone-800 hover:shadow-lg hover:shadow-stone-900/10 sm:gap-3 sm:px-8 sm:py-4"
                                    >
                                        <span>Explore All Pieces</span>
                                        <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                                    </button>

                                    <Link
                                        href="/shop"
                                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-300/90 bg-white/80 px-6 py-3.5 text-sm font-medium tracking-wider text-stone-800 backdrop-blur-sm transition-all duration-300 hover:border-stone-400 hover:bg-white sm:px-8 sm:py-4"
                                    >
                                        <span>Visit Shop</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>

                            {/* Hero Image */}
                            <div className="relative lg:col-span-5">
                                <div className="group relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-2xl shadow-stone-300/40 lg:max-w-none">
                                    <Image
                                        src="/hero/hero-bag.jpg"
                                        alt="Pearlvera curated luxury pearl handbag"
                                        fill
                                        priority
                                        sizes="(max-width: 1024px) 100vw, 42vw"
                                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/30 via-transparent to-transparent opacity-50" />
                                    <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/40 bg-white/85 p-4 backdrop-blur-md">
                                        <p className="text-[11px] uppercase tracking-[0.25em] text-stone-500">
                                            Seasonal Curation
                                        </p>
                                        <p
                                            className="mt-0.5 text-base font-medium text-stone-900"
                                            style={{ fontFamily: 'var(--font-playfair)' }}
                                        >
                                            Handcrafted Pearl &amp; Beaded Purses
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 2: COLLECTION CATEGORIES                          */}
                {/* ========================================================= */}
                <section className="border-y border-stone-200/70 bg-white py-12 sm:py-16 md:py-24">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-14 md:flex-row md:items-end">
                            <div>
                                <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                                    The Curations
                                </p>
                                <h2
                                    className="mt-2 text-2xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Explore by Collection
                                </h2>
                            </div>
                            <p className="max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
                                Select a collection below to filter our handcrafted designs by occasion and silhouette.
                            </p>
                        </div>

                        <div className="grid gap-6 sm:gap-8 md:grid-cols-3">
                            {CURATED_COLLECTIONS.map((col) => {
                                const count = categoryCounts.get(col.category) ?? 0;
                                const isSelected =
                                    activeCategory.toLowerCase() ===
                                    col.category.toLowerCase();

                                return (
                                    <button
                                        key={col.id}
                                        type="button"
                                        onClick={() =>
                                            handleSelectCollection(col.category)
                                        }
                                        aria-pressed={isSelected}
                                        className={`group flex flex-col overflow-hidden rounded-3xl border text-left transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-stone-200/60 ${
                                            isSelected
                                                ? 'border-stone-900 bg-[#FAF8F5] shadow-lg shadow-stone-200/50'
                                                : 'border-stone-200/80 bg-[#FAF8F5]/60 hover:border-stone-300'
                                        }`}
                                    >
                                        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F7F3EE]">
                                            <Image
                                                src={col.image}
                                                alt={col.title}
                                                fill
                                                sizes="(max-width: 768px) 100vw, 33vw"
                                                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/40 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-75" />

                                            <div className="absolute left-5 top-5 rounded-full border border-white/40 bg-white/90 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-stone-800 backdrop-blur-sm">
                                                {loading
                                                    ? col.category
                                                    : `${count} ${count === 1 ? 'Piece' : 'Pieces'}`}
                                            </div>
                                        </div>

                                        <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                                            <div>
                                                <p className="text-[11px] uppercase tracking-[0.25em] text-[#A68A68]">
                                                    {col.subtitle}
                                                </p>
                                                <h3
                                                    className="mt-2 text-2xl font-medium text-stone-950"
                                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                                >
                                                    {col.title}
                                                </h3>
                                                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                                                    {col.description}
                                                </p>
                                            </div>

                                            <div className="mt-6 flex items-center justify-between border-t border-stone-200/70 pt-5">
                                                <span className="text-xs font-medium uppercase tracking-[0.2em] text-stone-900">
                                                    Explore Collection
                                                </span>
                                                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-900 transition-all duration-300 group-hover:border-stone-900 group-hover:bg-stone-900 group-hover:text-white">
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 3: PRODUCT DISCOVERY, FILTERING & SORTING         */}
                {/* ========================================================= */}
                <section
                    ref={discoveryRef}
                    id="collection-discovery"
                    className="scroll-mt-28 py-12 sm:py-16 md:py-28"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        {/* Discovery Header */}
                        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-stone-200/80 pb-6 sm:mb-10 sm:gap-6 sm:pb-8 lg:flex-row lg:items-end">
                            <div>
                                <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                                    Product Discovery
                                </p>
                                <h2
                                    className="mt-2 text-2xl font-medium tracking-tight text-stone-950 sm:text-4xl"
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
                                <div className="flex min-h-11 items-center gap-2 rounded-full border border-stone-300/90 bg-white px-4 text-sm text-stone-700">
                                    <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#A68A68]" />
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
                                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-stone-700 transition hover:border-stone-900 hover:text-stone-950"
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
                                        className={`inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-sm transition-all duration-300 sm:px-6 ${
                                            isActive
                                                ? 'bg-stone-900 text-white shadow-sm'
                                                : 'border border-stone-300/90 bg-white text-stone-700 hover:border-stone-400 hover:text-stone-950'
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
                                className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 lg:gap-10"
                            >
                                {[1, 2, 3, 4, 5, 6].map((item) => (
                                    <ProductCardSkeleton key={item} />
                                ))}
                            </div>
                        ) : loadError ? (
                            <div
                                role="alert"
                                className="rounded-3xl border border-stone-200/80 bg-white px-6 py-16 text-center sm:py-20"
                            >
                                <p className="text-xs uppercase tracking-[0.3em] text-[#A68A68]">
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
                                    className="btn-squeeze mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-wider text-white hover:bg-stone-800"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : filteredAndSortedProducts.length === 0 ? (
                            <div className="rounded-3xl border border-stone-200/80 bg-white px-6 py-16 text-center sm:py-20">
                                <p className="text-xs uppercase tracking-[0.3em] text-[#A68A68]">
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
                                    className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-stone-900 px-8 py-3.5 text-sm font-medium tracking-wider text-white transition hover:bg-stone-800"
                                >
                                    View All Collections
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 lg:gap-10">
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
                    <div className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
                        <div className="pv-shimmer h-96 rounded-3xl" />
                    </div>
                    <Footer />
                </div>
            }
        >
            <CollectionsContent />
        </Suspense>
    );
}
