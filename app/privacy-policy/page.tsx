import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
    title: 'Privacy Policy',
    description: 'Read Pearlvera\'s Privacy Policy to understand how we collect, use, and protect your personal information.',
    alternates: { canonical: `${SITE_URL}/privacy-policy` },
};

const LAST_UPDATED = 'November 2026';

export default function PrivacyPolicyPage() {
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
                        Privacy Policy
                    </h1>
                    <p className="mt-4 text-sm text-stone-500">Last updated: {LAST_UPDATED}</p>
                </div>

                <div className="prose prose-stone max-w-none space-y-8 text-stone-700 leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">1. Information We Collect</h2>
                        <p>We collect information you provide directly to us, such as when you create an account, place an order, or contact us. This may include your name, email address, shipping address, and payment information (processed securely by Razorpay — we do not store payment card details).</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">2. How We Use Your Information</h2>
                        <p>We use the information we collect to process your orders, manage your account, communicate with you about your purchases, and improve our services. We do not sell your personal information to third parties.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">3. Data Storage & Security</h2>
                        <p>Your data is stored securely using Firebase (Google Cloud) infrastructure with industry-standard encryption. We implement appropriate technical and organisational measures to protect your personal information against unauthorised access, alteration, or disclosure.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">4. Cookies</h2>
                        <p>We use essential cookies for authentication and session management. No third-party advertising cookies are used. By using our website, you consent to the use of these essential cookies.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">5. Third-Party Services</h2>
                        <p>We use Razorpay for payment processing. Their use of your information is governed by <a href="https://razorpay.com/privacy/" className="underline underline-offset-4 hover:text-stone-900 transition-colors" target="_blank" rel="noopener noreferrer">Razorpay&apos;s Privacy Policy</a>.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">6. Your Rights</h2>
                        <p>You have the right to access, correct, or delete your personal data. To exercise these rights, please contact us at <a href="mailto:hello@pearlvera.com" className="underline underline-offset-4 hover:text-stone-900 transition-colors">hello@pearlvera.com</a>.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-stone-900 mb-3">7. Contact</h2>
                        <p>If you have any questions about this Privacy Policy, please contact us at <a href="mailto:hello@pearlvera.com" className="underline underline-offset-4 hover:text-stone-900 transition-colors">hello@pearlvera.com</a>.</p>
                    </section>
                </div>

                <div className="mt-16 border-t border-stone-200/80 pt-8 flex flex-wrap gap-4 text-sm text-stone-500">
                    <Link href="/terms" className="underline underline-offset-4 hover:text-stone-800 transition-colors">Terms &amp; Conditions</Link>
                    <Link href="/refund-policy" className="underline underline-offset-4 hover:text-stone-800 transition-colors">Refund Policy</Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}
