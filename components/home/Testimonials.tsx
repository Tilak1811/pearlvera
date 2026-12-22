import { Star } from 'lucide-react';
import ScrollReveal from '@/components/ui/ScrollReveal';

const testimonials = [
    {
        name: 'Ananya Sharma',
        city: 'Mumbai',
        review:
            'The craftsmanship is exceptional. The purse looks even more beautiful in person and feels truly luxurious.',
    },
    {
        name: 'Priya Mehta',
        city: 'Delhi',
        review:
            'Elegant packaging, premium quality, and so many compliments every time I carry it.',
    },
    {
        name: 'Riya Kapoor',
        city: 'Bengaluru',
        review:
            'I was looking for something unique, and Pearlvera exceeded my expectations. Highly recommended!',
    },
];

export default function Testimonials() {
    return (
        <section className="bg-[#FAF8F5] py-14 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">

                <div className="mb-8 text-center sm:mb-16">
                    <p className="text-xs uppercase tracking-[0.35em] text-stone-500 sm:text-sm">
                        Customer Love
                    </p>

                    <h2
                        className="mt-2 text-3xl text-stone-900 sm:mt-3 sm:text-4xl lg:text-5xl"
                        style={{ fontFamily: 'var(--font-playfair)' }}
                    >
                        Loved by Our Customers
                    </h2>
                </div>

                <div className="grid gap-5 sm:gap-8 lg:grid-cols-3">

                    {testimonials.map((item, index) => (
                        <ScrollReveal
                            key={item.name}
                            delay={index * 0.07}
                            className="h-full"
                        >
                            <div className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:p-8">
                                <div className="mb-4 flex sm:mb-5">
                                    {[...Array(5)].map((_, starIdx) => (
                                        <Star
                                            key={starIdx}
                                            size={18}
                                            className="fill-yellow-400 text-yellow-400"
                                        />
                                    ))}
                                </div>

                                <p className="text-sm leading-7 text-stone-600 italic sm:text-base sm:leading-8">
                                    &ldquo;{item.review}&rdquo;
                                </p>

                                <div className="mt-auto pt-5 sm:pt-8">
                                    <h3 className="text-lg font-semibold text-stone-900">
                                        {item.name}
                                    </h3>

                                    <p className="text-stone-500">
                                        {item.city}
                                    </p>
                                </div>
                            </div>
                        </ScrollReveal>
                    ))}

                </div>
            </div>
        </section>
    );
}