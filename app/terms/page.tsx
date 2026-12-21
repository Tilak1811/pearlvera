import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
    title: 'Terms & Conditions',
    description: 'Read Pearlvera\'s Terms & Conditions governing the use of our website and purchase of our luxury handcrafted purses.',
    alternates: { canonical: `${SITE_URL}/terms` },
};

const LAST_UPDATED = 'November 2026';

export default function TermsPage() {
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
                        Terms &amp; Conditions
                    </h1>
                    <p className="mt-4 text-sm text-stone-500">Last updated: {LAST_UPDATED}</p>
                </div>

                <div className="prose prose-stone max-w-none space-y-8 text-stone-700 leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">1. Acceptance of Terms</h2>
                        <p>By accessing and using the Pearlvera website, you accept and agree to be bound by these Terms &amp; Conditions. If you do not agree, please do not use our website.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">2. Products & Orders</h2>
                        <p>All products are handcrafted and subject to availability. We reserve the right to refuse or cancel any order. Prices are listed in Indian Rupees (INR) and are subject to change without notice. Product images are for illustrative purposes; minor variations in handcrafted items are inherent and not defects.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">3. Payment</h2>
                        <p>Payments are processed securely through Razorpay. By placing an order, you confirm that you are authorised to use the payment method provided. Pearlvera does not store payment card details.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">4. Shipping & Delivery</h2>
                        <p>Delivery timelines are estimates and may vary due to circumstances beyond our control. We will make every effort to dispatch your order promptly and provide tracking information where available.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">5. Intellectual Property</h2>
                        <p>All content on this website, including images, text, designs, and logos, is the property of Pearlvera and is protected by applicable intellectual property laws. Unauthorised reproduction is prohibited.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">6. Limitation of Liability</h2>
                        <p>Pearlvera shall not be liable for any indirect, incidental, or consequential damages arising from the use of our website or products. Our liability is limited to the purchase price of the relevant product.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">7. Governing Law</h2>
                        <p>These terms are governed by and construed in accordance with the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in India.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">8. Contact</h2>
                        <p>For any queries regarding these Terms, please contact us at <a href="mailto:hello@pearlvera.com" className="underline underline-offset-4 hover:text-stone-900 transition-colors">hello@pearlvera.com</a>.</p>
                    </section>
                </div>

                <div className="mt-16 border-t border-stone-200/80 pt-8 flex flex-wrap gap-4 text-sm text-stone-500">
                    <Link href="/privacy-policy" className="underline underline-offset-4 hover:text-stone-800 transition-colors">Privacy Policy</Link>
                    <Link href="/refund-policy" className="underline underline-offset-4 hover:text-stone-800 transition-colors">Refund Policy</Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}
