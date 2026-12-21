import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
    title: 'Refund Policy',
    description: 'Read Pearlvera\'s Refund & Returns Policy. We want you to love every purchase. Find out how to request a return or refund.',
    alternates: { canonical: `${SITE_URL}/refund-policy` },
};

const LAST_UPDATED = 'November 2026';

export default function RefundPolicyPage() {
    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased">
            <Navbar />
            <main className="mx-auto max-w-3xl px-6 py-20 md:py-28">
                <div className="mb-12 text-center">
                    <p className="text-xs uppercase tracking-[0.35em] text-[#A68A68]">Legal</p>
                    <h1
                        className="mt-3 text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl"
                        style={{ fontFamily: 'var(--font-playfair)' }}
                    >
                        Refund &amp; Returns Policy
                    </h1>
                    <p className="mt-4 text-sm text-stone-500">Last updated: {LAST_UPDATED}</p>
                </div>

                <div className="prose prose-stone max-w-none space-y-8 text-stone-700 leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">1. Our Commitment</h2>
                        <p>At Pearlvera, every purse is hand-inspected before dispatch. We want you to love your purchase. If something is not right, we will do our best to make it right.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">2. Return Eligibility</h2>
                        <p>Items may be returned within <strong>7 days</strong> of delivery if they are:</p>
                        <ul className="list-disc pl-5 mt-2 space-y-1">
                            <li>Defective or damaged upon arrival</li>
                            <li>Significantly different from the product description</li>
                            <li>Unused, in original condition, and with original packaging</li>
                        </ul>
                        <p className="mt-3">Please note that due to the handcrafted nature of our products, minor natural variations are not considered defects.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">3. Non-Returnable Items</h2>
                        <p>Customised or personalised orders cannot be returned or refunded unless they arrive damaged or defective.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">4. How to Initiate a Return</h2>
                        <p>To request a return, please contact us within 7 days of delivery at <a href="mailto:orders@pearlvera.com" className="underline underline-offset-4 hover:text-stone-900 transition-colors">orders@pearlvera.com</a> with your order number and photographs of the item. We will provide instructions and a return authorisation.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">5. Refund Process</h2>
                        <p>Once we receive and inspect the returned item, we will notify you of the approval or rejection of your refund. Approved refunds will be credited to your original payment method within <strong>5–10 business days</strong>. Shipping costs are non-refundable unless the return is due to our error.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">6. Exchanges</h2>
                        <p>We do not offer direct exchanges. If you wish to exchange a product, please return the original item for a refund and place a new order.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">7. Contact</h2>
                        <p>For any refund or return queries, please email us at <a href="mailto:orders@pearlvera.com" className="underline underline-offset-4 hover:text-stone-900 transition-colors">orders@pearlvera.com</a>.</p>
                    </section>
                </div>

                <div className="mt-16 border-t border-stone-200/80 pt-8 flex flex-wrap gap-4 text-sm text-stone-500">
                    <Link href="/privacy-policy" className="underline underline-offset-4 hover:text-stone-800 transition-colors">Privacy Policy</Link>
                    <Link href="/terms" className="underline underline-offset-4 hover:text-stone-800 transition-colors">Terms &amp; Conditions</Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}
