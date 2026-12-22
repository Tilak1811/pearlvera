import {
    Gem,
    ShieldCheck,
    Truck,
    Sparkles,
} from 'lucide-react';
import ScrollReveal from '@/components/ui/ScrollReveal';

const features = [
    {
        icon: Gem,
        title: 'Premium Beads',
        description:
            'Every purse is handcrafted using carefully selected premium-quality beads.',
    },
    {
        icon: Sparkles,
        title: 'Handmade Luxury',
        description:
            'Each design is individually crafted with exceptional attention to detail.',
    },
    {
        icon: Truck,
        title: 'Free Shipping',
        description:
            'Complimentary shipping across India with secure premium packaging.',
    },
    {
        icon: ShieldCheck,
        title: 'Quality Assured',
        description:
            'Every Pearlvera bag passes a quality inspection before delivery.',
    },
];

export default function WhyChoose() {
    return (
        <section className="bg-white py-14 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">

                <div className="mb-8 text-center sm:mb-16">

                    <p className="text-xs uppercase tracking-[0.35em] text-stone-500 sm:text-sm">
                        Why Pearlvera
                    </p>

                    <h2
                        className="mt-2 text-3xl text-stone-900 sm:mt-3 sm:text-4xl lg:text-5xl"
                        style={{
                            fontFamily: 'var(--font-playfair)',
                        }}
                    >
                        Crafted for Timeless Elegance
                    </h2>

                </div>

                <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">

                    {features.map((feature, index) => {

                        const Icon = feature.icon;

                        return (
                            <ScrollReveal
                                key={feature.title}
                                delay={index * 0.06}
                                className="h-full"
                            >
                                <div className="h-full rounded-3xl border border-stone-200 bg-[#FAF8F5] p-6 transition hover:-translate-y-1.5 hover:shadow-xl sm:p-8">

                                    <Icon
                                        size={32}
                                        className="text-stone-900 sm:h-9 sm:w-9"
                                    />

                                    <h3 className="mt-4 text-xl font-semibold text-stone-900 sm:mt-6 sm:text-2xl">
                                        {feature.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-stone-600 sm:mt-4 sm:text-base sm:leading-7">
                                        {feature.description}
                                    </p>

                                </div>
                            </ScrollReveal>
                        );
                    })}

                </div>

            </div>
        </section>
    );
}