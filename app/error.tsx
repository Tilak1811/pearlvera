'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log to an error monitoring service in production
        console.error('[Pearlvera] Unhandled error:', error);
    }, [error]);

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased flex items-center justify-center px-6">
            <div className="mx-auto max-w-md text-center">
                {/* Icon */}
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-stone-200 bg-white shadow-sm">
                    <AlertCircle className="h-8 w-8 text-[#C5A880]" />
                </div>

                <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68] mb-4">
                    Something went wrong
                </p>

                <h1
                    className="text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl"
                    style={{ fontFamily: 'var(--font-playfair)' }}
                >
                    An Unexpected Error Occurred
                </h1>

                <p className="mt-5 text-base leading-relaxed text-stone-600">
                    We apologize for the inconvenience. Please try again or return to the homepage.
                </p>

                <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                    <button
                        onClick={reset}
                        className="inline-flex items-center rounded-full bg-stone-900 px-7 py-3.5 text-sm font-medium tracking-wider text-white transition-all duration-300 hover:bg-stone-800 hover:shadow-lg hover:shadow-stone-900/10"
                    >
                        Try Again
                    </button>

                    <Link
                        href="/"
                        className="inline-flex items-center rounded-full border border-stone-300 bg-white px-7 py-3.5 text-sm font-medium tracking-wider text-stone-800 transition-all duration-300 hover:bg-stone-50"
                    >
                        Return Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
