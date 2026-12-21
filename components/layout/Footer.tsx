import Link from 'next/link';
import { Mail } from 'lucide-react';
import TrackedContactLink from '@/components/analytics/TrackedContactLink';

export default function Footer() {
    return (
        <footer className="bg-stone-950 text-stone-200">
            <div className="mx-auto max-w-7xl px-6 py-16">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
                    <div>
                        <h2
                            className="text-3xl"
                            style={{ fontFamily: 'var(--font-playfair)' }}
                        >
                            Pearlvera
                        </h2>

                        <p className="mt-4 text-stone-400">
                            Luxury handcrafted bead purses designed with timeless elegance.
                        </p>

                        <div className="mt-6 flex items-center gap-4">
                            <TrackedContactLink
                                href="https://instagram.com/pearlvera.in"
                                method="instagram"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Pearlvera on Instagram"
                                className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-800 text-stone-400 transition hover:border-stone-600 hover:text-white"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                                </svg>
                            </TrackedContactLink>
                            <TrackedContactLink
                                href="mailto:hello@pearlvera.com"
                                method="email"
                                aria-label="Email Pearlvera"
                                className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-800 text-stone-400 transition hover:border-stone-600 hover:text-white"
                            >
                                <Mail size={18} />
                            </TrackedContactLink>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold">Shop</h3>

                        <ul className="space-y-0 text-stone-400 sm:space-y-1">
                            <li><Link href="/shop" className="inline-flex min-h-11 items-center transition hover:text-white sm:min-h-0 sm:py-1">All Products</Link></li>
                            <li><Link href="/collections" className="inline-flex min-h-11 items-center transition hover:text-white sm:min-h-0 sm:py-1">Collections</Link></li>
                            <li><Link href="/about" className="inline-flex min-h-11 items-center transition hover:text-white sm:min-h-0 sm:py-1">Our Story</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold">Care &amp; Legal</h3>

                        <ul className="space-y-0 text-stone-400 sm:space-y-1">
                            <li><Link href="/contact" className="inline-flex min-h-11 items-center transition hover:text-white sm:min-h-0 sm:py-1">Contact Us</Link></li>
                            <li><Link href="/privacy-policy" className="inline-flex min-h-11 items-center transition hover:text-white sm:min-h-0 sm:py-1">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="inline-flex min-h-11 items-center transition hover:text-white sm:min-h-0 sm:py-1">Terms &amp; Conditions</Link></li>
                            <li><Link href="/refund-policy" className="inline-flex min-h-11 items-center transition hover:text-white sm:min-h-0 sm:py-1">Refund Policy</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold">
                            Stay Connected
                        </h3>

                        <p className="mb-4 text-stone-400">
                            Subscribe to receive exclusive collections and offers.
                        </p>

                        <input
                            type="email"
                            placeholder="Email Address"
                            className="w-full rounded-full border border-stone-700 bg-transparent px-4 py-3 outline-none"
                        />

                        <button className="mt-4 w-full rounded-full bg-white py-3 text-black transition hover:bg-stone-300">
                            Subscribe
                        </button>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-800 pt-8 text-sm text-stone-500 sm:flex-row">
                    <p>© 2026 Pearlvera. All Rights Reserved.</p>
                    <div className="flex flex-wrap justify-center gap-x-6 gap-y-1">
                        <Link href="/privacy-policy" className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 transition hover:text-stone-300 sm:min-h-0 sm:min-w-0 sm:justify-start sm:px-0 sm:py-1">Privacy</Link>
                        <Link href="/terms" className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 transition hover:text-stone-300 sm:min-h-0 sm:min-w-0 sm:justify-start sm:px-0 sm:py-1">Terms</Link>
                        <Link href="/refund-policy" className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 transition hover:text-stone-300 sm:min-h-0 sm:min-w-0 sm:justify-start sm:px-0 sm:py-1">Refunds</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
