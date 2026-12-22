'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';

type Props = {
    images: string[];
    name: string;
};

export default function ProductGallery({
    images,
    name,
}: Props) {
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

    const uniqueImages = Array.from(new Set(images.filter(Boolean)));
    const validImages = uniqueImages.filter((img) => !failedImages[img]);
    const displayImages =
        validImages.length > 0 ? validImages : ['/placeholder.jpg.jpg'];

    const [selectedImage, setSelectedImage] = useState(displayImages[0]);

    const activeImage = displayImages.includes(selectedImage)
        ? selectedImage
        : displayImages[0];

    function handleImageError(src: string) {
        if (!src || src === '/placeholder.jpg.jpg') return;
        setFailedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
    }

    return (
        <div className="flex w-full min-w-0 flex-col-reverse gap-4 md:flex-row md:gap-6">

            {/* Thumbnails */}

            {displayImages.length > 1 && (
                <div className="flex min-w-0 max-w-full flex-row gap-3 overflow-x-auto pb-1 md:flex-col md:gap-4 md:overflow-visible md:pb-0">

                    {displayImages.map((image, index) => {
                        const isSelected = activeImage === image;

                        return (
                            <button
                                key={image}
                                type="button"
                                onClick={() => setSelectedImage(image)}
                                aria-label={`View ${name} image ${index + 1}`}
                                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 transition-all duration-300 md:h-24 md:w-24 ${isSelected
                                        ? 'border-stone-900 ring-2 ring-stone-900/20 shadow-lg'
                                        : 'border-stone-200 hover:border-stone-400'
                                    }`}
                            >

                                <Image
                                    src={image}
                                    alt={name}
                                    fill
                                    sizes="(max-width: 767px) 64px, 96px"
                                    onError={() => handleImageError(image)}
                                    className="object-cover"
                                />

                            </button>
                        );
                    })}

                </div>
            )}

            {/* Main Image */}

            <div
                data-product-main-image="true"
                className="group relative aspect-square w-full min-w-0 overflow-hidden rounded-[32px] bg-white shadow-lg md:flex-1"
            >

                <AnimatePresence mode="wait">

                    <motion.div
                        key={activeImage}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="absolute inset-0"
                    >

                        <Image
                            src={activeImage}
                            alt={name}
                            fill
                            priority
                            sizes="(max-width: 767px) 100vw, 50vw"
                            onError={() => handleImageError(activeImage)}
                            className="object-contain p-6 transition-transform duration-300 group-hover:scale-105 md:p-8"
                        />

                    </motion.div>

                </AnimatePresence>

            </div>

        </div>
    );
}