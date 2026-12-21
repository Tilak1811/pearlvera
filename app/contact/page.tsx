import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ContactForm from '@/components/contact/ContactForm';
import TrackedContactLink from '@/components/analytics/TrackedContactLink';

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased">
            <Navbar />

            <main>
                <section className="mx-auto max-w-6xl px-6 py-20 md:px-10">
                    <div className="mx-auto max-w-3xl text-center">
                        <p className="mb-4 text-xs uppercase tracking-[0.35em] text-[#A68A68]">
                            Pearlvera Concierge
                        </p>

                        <h1
                            className="text-4xl font-medium tracking-tight text-stone-950 md:text-5xl"
                            style={{ fontFamily: 'var(--font-playfair)' }}
                        >
                            Contact Us
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-stone-600">
                            We&apos;d love to hear from you. Whether you have a question about an order,
                            a product, or bespoke bridal styling, our team is here to help.
                        </p>
                    </div>

                    <div className="mx-auto mt-16 grid max-w-5xl gap-8 md:grid-cols-3">
                        <div className="rounded-3xl border border-stone-200/80 bg-white p-8 text-center">
                            <h2
                                className="text-xl text-stone-900"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Customer Care
                            </h2>

                            <p className="mt-4 text-sm leading-6 text-stone-600">
                                Have a question about your order or product? Get in touch with us.
                            </p>

                            <TrackedContactLink
                                href="mailto:hello@pearlvera.com"
                                method="email"
                                className="mt-5 inline-block text-sm text-stone-900 underline underline-offset-4 hover:text-[#A68A68]"
                            >
                                hello@pearlvera.com
                            </TrackedContactLink>
                        </div>

                        <div className="rounded-3xl border border-stone-200/80 bg-white p-8 text-center">
                            <h2
                                className="text-xl text-stone-900"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Orders &amp; Shipping
                            </h2>

                            <p className="mt-4 text-sm leading-6 text-stone-600">
                                For questions about delivery, returns, cancellations, or existing orders.
                            </p>

                            <TrackedContactLink
                                href="mailto:orders@pearlvera.com"
                                method="email"
                                className="mt-5 inline-block text-sm text-stone-900 underline underline-offset-4 hover:text-[#A68A68]"
                            >
                                orders@pearlvera.com
                            </TrackedContactLink>
                        </div>

                        <div className="rounded-3xl border border-stone-200/80 bg-white p-8 text-center">
                            <h2
                                className="text-xl text-stone-900"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                Follow Pearlvera
                            </h2>

                            <p className="mt-4 text-sm leading-6 text-stone-600">
                                Stay connected with Pearlvera and discover our latest handcrafted collections.
                            </p>

                            <TrackedContactLink
                                href="https://instagram.com/pearlvera.in"
                                method="instagram"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-5 inline-block text-sm text-stone-900 underline underline-offset-4 hover:text-[#A68A68]"
                            >
                                @pearlvera
                            </TrackedContactLink>
                        </div>
                    </div>

                    <div className="mx-auto mt-14 max-w-3xl">
                        <ContactForm />
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
