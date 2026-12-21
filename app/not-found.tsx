import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Gem } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
    title: 'Page Not Found',
    description: "The page you are looking for does not exist. Explore Pearlvera's luxury handcrafted pearl purse collection.",
    robots: { index: false, follow: false },
};

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased flex flex-col">
            <Navbar />

            <main className="flex flex-1 items-center justify-center px-6 py-24">
                <div className="mx-auto max-w-xl text-center">
                    {/* Decorative orb */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-[#F4ECE3]/60 blur-3xl"
                    />

                    <div className="relative">
                        {/* Icon */}
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-stone-200 bg-white shadow-sm">
                            <Gem className="h-8 w-8 text-[#C5A880]" />
                        </div>

                        {/* Error code */}
                        <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68] mb-4">
                            Error 404
                        </p>

                        {/* Heading */}
                        <h1
                            className="text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl"
                            style={{ fontFamily: 'var(--font-playfair)' }}
                        >
                            Page Not Found
                        </h1>

                        <p className="mt-5 text-base leading-relaxed text-stone-600">
                            The page you are looking for may have moved or no longer exists.
                            Let us guide you back to our collection of handcrafted elegance.
                        </p>

                        {/* Actions */}
                        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                            <Link
                                href="/"
                                className="group inline-flex items-center gap-2.5 rounded-full border border-stone-300 bg-white px-7 py-3.5 text-sm font-medium tracking-wider text-stone-800 transition-all duration-300 hover:bg-stone-50 hover:border-stone-400"
                            >
                                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                                Back to Home
                            </Link>

                            <Link
                                href="/shop"
                                className="inline-flex items-center rounded-full bg-stone-900 px-7 py-3.5 text-sm font-medium tracking-wider text-white transition-all duration-300 hover:bg-stone-800 hover:shadow-lg hover:shadow-stone-900/10"
                            >
                                Explore Collection
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
