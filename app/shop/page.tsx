'use client';

import { useEffect, useMemo, useState } from 'react';

import SearchBar from '@/components/shop/SearchBar';
import CategoryFilter from '@/components/shop/CategoryFilter';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/product/ProductCard';

import { fetchPublicProducts } from '@/lib/publicProducts';

import type { Product } from '@/lib/types';

export default function ShopPage() {

    const [products, setProducts] =
        useState<Product[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [searchValue, setSearchValue] =
        useState('');

    const [activeCategory, setActiveCategory] =
        useState('All');


    // ==========================================
    // LOAD PRODUCTS FROM FIRESTORE
    // ==========================================

    useEffect(() => {

        async function loadProducts() {

            try {

                setLoading(true);

                const data = await fetchPublicProducts();

                setProducts(data);

            } catch (error) {

                console.error(
                    'Failed to load products:',
                    error
                );

            } finally {

                setLoading(false);

            }

        }


        loadProducts();

    }, []);


    // ==========================================
    // FILTER PRODUCTS
    // ==========================================

    const filteredProducts =
        useMemo(() => {

            return products.filter(
                (product) => {

                    // ==================================
                    // HIDDEN PRODUCTS
                    // ==================================

                    if (
                        product.visible ===
                        false
                    ) {
                        return false;
                    }


                    // ==================================
                    // SEARCH
                    // ==================================

                    const search =
                        searchValue
                            .trim()
                            .toLowerCase();


                    const matchesSearch =
                        !search ||
                        product.name
                            .toLowerCase()
                            .includes(
                                search
                            ) ||
                        product.category
                            .toLowerCase()
                            .includes(
                                search
                            );


                    // ==================================
                    // CATEGORY
                    // ==================================

                    const matchesCategory =
                        activeCategory ===
                        'All' ||
                        product.category ===
                        activeCategory;


                    return (
                        matchesSearch &&
                        matchesCategory
                    );

                }
            );

        }, [
            products,
            searchValue,
            activeCategory,
        ]);


    // ==========================================
    // PAGE
    // ==========================================

    return (

        <>

            <Navbar />


            <main className="min-h-screen bg-[#FAF8F5]">

                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">


                    {/* ==================================
                        HEADER
                    ================================== */}

                    <div className="mb-10 text-center sm:mb-16">

                        <p className="text-xs uppercase tracking-[0.3em] text-stone-500 sm:text-sm">
                            Luxury Collection
                        </p>


                        <h1
                            className="mt-2 text-4xl text-stone-900 sm:mt-3 sm:text-5xl lg:text-6xl"
                            style={{
                                fontFamily:
                                    'var(--font-playfair)',
                            }}
                        >
                            Shop Pearlvera
                        </h1>


                        <p className="mx-auto mt-4 max-w-2xl text-base text-stone-500 sm:mt-6 sm:text-lg">
                            Discover handcrafted
                            luxury bead purses
                            designed for timeless
                            elegance.
                        </p>

                    </div>


                    {/* ==================================
                        FILTERS
                    ================================== */}

                    <SearchBar
                        value={searchValue}
                        onChange={
                            setSearchValue
                        }
                    />


                    <CategoryFilter
                        active={
                            activeCategory
                        }
                        onSelect={
                            setActiveCategory
                        }
                    />


                    {/* ==================================
                        LOADING
                    ================================== */}

                    {loading ? (

                        <div className="py-24 text-center">

                            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-stone-200 border-t-stone-900" />

                            <p className="mt-5 text-sm text-stone-500">
                                Loading our collection...
                            </p>

                        </div>

                    ) : filteredProducts.length ===
                        0 ? (

                        /* ==================================
                           NO PRODUCTS
                        ================================== */

                        <div className="py-24 text-center">

                            <h2
                                className="text-3xl text-stone-900"
                                style={{
                                    fontFamily:
                                        'var(--font-playfair)',
                                }}
                            >
                                No products found
                            </h2>


                            <p className="mt-3 text-stone-500">
                                Try another search
                                or category.
                            </p>

                        </div>

                    ) : (

                        /* ==================================
                           PRODUCTS
                        ================================== */

                        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4 lg:gap-8">

                            {filteredProducts.map(
                                (product) => (

                                    <ProductCard
                                        key={
                                            product.id
                                        }
                                        product={
                                            product
                                        }
                                        headingAs="h2"
                                    />

                                )
                            )}

                        </div>

                    )}

                </div>

            </main>


            <Footer />

        </>

    );

}