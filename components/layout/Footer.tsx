import Link from 'next/link';
import { Mail } from 'lucide-react';
import TrackedContactLink from '@/components/analytics/TrackedContactLink';

export default function Footer() {
    return (
        <footer className="bg-stone-950 text-stone-200">
            <div className="mx-auto max-w-7xl px-6 py-16">
                <div className="grid gap-12 md:grid-cols-4">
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
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-800 text-stone-400 transition hover:border-stone-600 hover:text-white"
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
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-800 text-stone-400 transition hover:border-stone-600 hover:text-white"
                            >
                                <Mail size={18} />
                            </TrackedContactLink>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold">Shop</h3>

                        <ul className="space-y-2 text-stone-400">
                            <li><Link href="/shop" className="transition hover:text-white">All Products</Link></li>
                            <li><Link href="/collections" className="transition hover:text-white">Collections</Link></li>
                            <li><Link href="/about" className="transition hover:text-white">Our Story</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold">Care &amp; Legal</h3>

                        <ul className="space-y-2 text-stone-400">
                            <li><Link href="/contact" className="transition hover:text-white">Contact Us</Link></li>
                            <li><Link href="/privacy-policy" className="transition hover:text-white">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="transition hover:text-white">Terms &amp; Conditions</Link></li>
                            <li><Link href="/refund-policy" className="transition hover:text-white">Refund Policy</Link></li>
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
                    <div className="flex flex-wrap gap-6">
                        <Link href="/privacy-policy" className="transition hover:text-stone-300">Privacy</Link>
                        <Link href="/terms" className="transition hover:text-stone-300">Terms</Link>
                        <Link href="/refund-policy" className="transition hover:text-stone-300">Refunds</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
