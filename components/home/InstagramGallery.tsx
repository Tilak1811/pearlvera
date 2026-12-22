import Image from 'next/image';
import ScrollReveal from '@/components/ui/ScrollReveal';

const images = [
    '/gallery/gallery-1.jpg',
    '/gallery/gallery-2.jpg',
    '/gallery/gallery-3.jpg',
    '/gallery/gallery-4.jpg',
    '/gallery/gallery-5.jpg',
    '/gallery/gallery-6.jpg',
];

export default function InstagramGallery() {
    return (
        <section className="bg-white py-14 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">

                <div className="mb-8 text-center sm:mb-16">

                    <p className="text-xs uppercase tracking-[0.35em] text-stone-500 sm:text-sm">
                        Follow Our Journey
                    </p>

                    <h2
                        className="mt-2 text-3xl text-stone-900 sm:mt-3 sm:text-4xl lg:text-5xl"
                        style={{ fontFamily: 'var(--font-playfair)' }}
                    >
                        @Pearlvera
                    </h2>

                    <p className="mx-auto mt-3 max-w-2xl text-sm text-stone-600 sm:mt-5 sm:text-lg">
                        Discover how our handcrafted luxury bead purses become part of everyday elegance.
                    </p>

                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">

                    {images.map((image, index) => (

                        <ScrollReveal
                            key={image}
                            delay={index * 0.05}
                        >
                            <div className="group relative aspect-square overflow-hidden rounded-2xl sm:rounded-3xl">

                                <Image
                                    src={image}
                                    alt="Pearlvera"
                                    fill
                                    sizes="(max-width: 1023px) 50vw, 33vw"
                                    className="object-cover transition duration-500 group-hover:scale-110"
                                />

                                <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/20" />

                            </div>
                        </ScrollReveal>

                    ))}

                </div>

            </div>
        </section>
    );
}