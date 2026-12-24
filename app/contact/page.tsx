import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Mail, Package } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ContactForm from '@/components/contact/ContactForm';
import TrackedContactLink from '@/components/analytics/TrackedContactLink';
import ScrollReveal from '@/components/ui/ScrollReveal';

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased selection:bg-[#EAE0D5] selection:text-stone-900">
            <Navbar />

            <main>
                {/* ========================================================= */}
                {/* SECTION A: EDITORIAL HERO                                 */}
                {/* ========================================================= */}
                <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#F4ECE3]/65 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-[#EFE6DC]/55 blur-3xl"
                    />

                    <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
                        <ScrollReveal>
                            <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                Pearlvera Concierge
                            </p>

                            <h1
                                className="mt-5 text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl lg:text-[60px] lg:leading-[1.12]"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                We&apos;d Love to Hear From You
                            </h1>

                            <div
                                aria-hidden="true"
                                className="mx-auto mt-6 h-px w-16 bg-[#C5A880]/80"
                            />

                            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-stone-600 sm:text-lg sm:leading-9">
                                Whether you have a question about an order, a product, or
                                bespoke bridal styling, our team is here to help.
                            </p>
                        </ScrollReveal>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION B & C: CONTACT DETAILS + FORM                     */}
                {/* ========================================================= */}
                <section className="border-y border-stone-200/75 bg-[#FCFBF9] py-14 sm:py-20 lg:py-24">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
                            {/* Contact Information Column */}
                            <ScrollReveal className="lg:col-span-5">
                                <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#8E6F4E] sm:text-xs">
                                    Reach Us Directly
                                </p>
                                <h2
                                    className="mt-3 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl"
                                    style={{ fontFamily: 'var(--font-playfair)' }}
                                >
                                    Customer Concierge
                                </h2>

                                <div className="mt-8 divide-y divide-stone-200/80 border-y border-stone-200/80">
                                    {/* Customer Care */}
                                    <div className="flex items-start gap-4 py-6">
                                        <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FAF8F5] text-[#8E6F4E]">
                                            <Mail size={18} strokeWidth={1.6} />
                                        </span>
                                        <div>
                                            <h3
                                                className="text-lg font-medium text-stone-900"
                                                style={{ fontFamily: 'var(--font-playfair)' }}
                                            >
                                                Customer Care
                                            </h3>
                                            <p className="mt-1 text-sm leading-6 text-stone-600">
                                                Have a question about your order or product?
                                                Get in touch with us.
                                            </p>
                                            <TrackedContactLink
                                                href="mailto:hello@pearlvera.in"
                                                method="email"
                                                className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-stone-900 underline decoration-[#C5A880] underline-offset-4 transition-colors hover:text-[#8E6F4E]"
                                            >
                                                hello@pearlvera.in
                                            </TrackedContactLink>
                                        </div>
                                    </div>

                                    {/* Orders & Shipping */}
                                    <div className="flex items-start gap-4 py-6">
                                        <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FAF8F5] text-[#8E6F4E]">
                                            <Package size={18} strokeWidth={1.6} />
                                        </span>
                                        <div>
                                            <h3
                                                className="text-lg font-medium text-stone-900"
                                                style={{ fontFamily: 'var(--font-playfair)' }}
                                            >
                                                Orders &amp; Shipping
                                            </h3>
                                            <p className="mt-1 text-sm leading-6 text-stone-600">
                                                For questions about delivery, returns,
                                                cancellations, or existing orders.
                                            </p>
                                            <TrackedContactLink
                                                href="mailto:orders@pearlvera.in"
                                                method="email"
                                                className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-stone-900 underline decoration-[#C5A880] underline-offset-4 transition-colors hover:text-[#8E6F4E]"
                                            >
                                                orders@pearlvera.in
                                            </TrackedContactLink>
                                        </div>
                                    </div>

                                    {/* Follow Pearlvera */}
                                    <div className="flex items-start gap-4 py-6">
                                        <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/40 bg-[#FAF8F5] text-[#8E6F4E]">
                                            <svg
                                                aria-hidden="true"
                                                width="18"
                                                height="18"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                                            </svg>
                                        </span>
                                        <div>
                                            <h3
                                                className="text-lg font-medium text-stone-900"
                                                style={{ fontFamily: 'var(--font-playfair)' }}
                                            >
                                                Follow Pearlvera
                                            </h3>
                                            <p className="mt-1 text-sm leading-6 text-stone-600">
                                                Stay connected with Pearlvera and discover our
                                                latest handcrafted collections.
                                            </p>
                                            <TrackedContactLink
                                                href="https://instagram.com/pearlvera.in"
                                                method="instagram"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-stone-900 underline decoration-[#C5A880] underline-offset-4 transition-colors hover:text-[#8E6F4E]"
                                            >
                                                @pearlvera
                                            </TrackedContactLink>
                                        </div>
                                    </div>
                                </div>

                                {/* Subtle Editorial Image Accent */}
                                <figure className="mt-8 hidden lg:block">
                                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-stone-200/75 bg-[#FAF8F5]">
                                        <Image
                                            src="/collections/luxury.jpg"
                                            alt="Pearlvera handcrafted pearl and beaded purses"
                                            fill
                                            sizes="(max-width: 1023px) 100vw, 38vw"
                                            className="object-cover"
                                        />
                                    </div>
                                </figure>
                            </ScrollReveal>

                            {/* Contact Form Column */}
                            <ScrollReveal delay={0.08} className="lg:col-span-7">
                                <ContactForm />
                            </ScrollReveal>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION D: ADDITIONAL SUPPORT                             */}
                {/* ========================================================= */}
                <section className="py-14 sm:py-20">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <ScrollReveal className="text-center">
                            <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                Helpful Links
                            </p>
                            <h2
                                className="mt-3 text-2xl font-medium text-stone-950 sm:text-3xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Looking for Quick Assistance?
                            </h2>
                            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-stone-600 sm:text-base">
                                Manage your existing orders, review our refund policy, or
                                continue browsing the Pearlvera shop.
                            </p>

                            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                                <Link
                                    href="/orders"
                                    className="group flex min-h-12 flex-col items-center justify-center rounded-2xl border border-stone-200/85 bg-[#FCFBF9] px-6 py-5 transition-all duration-300 hover:border-[#C5A880]/70 hover:bg-white hover:shadow-sm"
                                >
                                    <span
                                        className="text-lg font-medium text-stone-900"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        Your Orders
                                    </span>
                                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#8E6F4E]">
                                        View Status
                                        <ArrowRight
                                            size={12}
                                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                                        />
                                    </span>
                                </Link>

                                <Link
                                    href="/refund-policy"
                                    className="group flex min-h-12 flex-col items-center justify-center rounded-2xl border border-stone-200/85 bg-[#FCFBF9] px-6 py-5 transition-all duration-300 hover:border-[#C5A880]/70 hover:bg-white hover:shadow-sm"
                                >
                                    <span
                                        className="text-lg font-medium text-stone-900"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        Refund Policy
                                    </span>
                                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#8E6F4E]">
                                        Read Details
                                        <ArrowRight
                                            size={12}
                                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                                        />
                                    </span>
                                </Link>

                                <Link
                                    href="/shop"
                                    className="group flex min-h-12 flex-col items-center justify-center rounded-2xl border border-stone-200/85 bg-[#FCFBF9] px-6 py-5 transition-all duration-300 hover:border-[#C5A880]/70 hover:bg-white hover:shadow-sm"
                                >
                                    <span
                                        className="text-lg font-medium text-stone-900"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        Visit Shop
                                    </span>
                                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#8E6F4E]">
                                        Browse All
                                        <ArrowRight
                                            size={12}
                                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                                        />
                                    </span>
                                </Link>
                            </div>
                        </ScrollReveal>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION E: CLOSING CTA                                    */}
                {/* ========================================================= */}
                <section className="border-t border-stone-200/75 bg-[#FCFBF9] py-20 sm:py-24 lg:py-28">
                    <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
                        <ScrollReveal>
                            <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#8E6F4E] sm:text-xs">
                                Discover Pearlvera
                            </p>

                            <h2
                                className="mt-4 text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl lg:text-5xl lg:leading-[1.15]"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Explore Pearlvera&apos;s Collections
                            </h2>

                            <div
                                aria-hidden="true"
                                className="mx-auto mt-6 h-px w-14 bg-[#C5A880]/80"
                            />

                            <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-stone-600 sm:text-lg sm:leading-9">
                                Discover handcrafted pearl and beaded purses designed to make
                                every occasion feel special.
                            </p>

                            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                                <Link
                                    href="/collections"
                                    className="btn-squeeze group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-stone-900 px-9 py-4 text-sm font-medium tracking-[0.06em] text-white transition-all duration-300 hover:bg-black hover:shadow-xl hover:shadow-stone-900/15 sm:w-auto"
                                >
                                    <span>Explore Collections</span>
                                    <ArrowRight
                                        size={16}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </Link>

                                <Link
                                    href="/shop"
                                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-stone-300/90 bg-white px-8 py-4 text-sm font-medium tracking-[0.06em] text-stone-800 transition-colors duration-200 hover:border-[#C5A880] hover:bg-[#FAF8F5] sm:w-auto"
                                >
                                    Shop All Pieces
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
