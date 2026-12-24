'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';

type Props = {
    images: string[];
    name: string;
};

export default function ProductGallery({
    images,
    name,
}: Props) {
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
    const [zoomOpen, setZoomOpen] = useState(false);
    const isClient = useSyncExternalStore(
        () => () => {},
        () => true,
        () => false
    );

    const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
    const closeButtonRef = useRef<HTMLButtonElement | null>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const displayImages = useMemo(() => {
        const uniqueImages = Array.from(new Set(images.filter(Boolean)));
        const validImages = uniqueImages.filter((img) => !failedImages[img]);
        return validImages.length > 0 ? validImages : ['/placeholder.jpg.jpg'];
    }, [images, failedImages]);

    const [selectedImage, setSelectedImage] = useState(displayImages[0]);

    const activeIndex = Math.max(0, displayImages.indexOf(selectedImage));
    const activeImage = displayImages[activeIndex] ?? displayImages[0];
    const hasMultipleImages = displayImages.length > 1;

    function handleImageError(src: string) {
        if (!src || src === '/placeholder.jpg.jpg') return;
        setFailedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
    }

    const goNext = useCallback(() => {
        if (displayImages.length <= 1) return;
        setSelectedImage(displayImages[(activeIndex + 1) % displayImages.length]);
    }, [activeIndex, displayImages]);

    const goPrev = useCallback(() => {
        if (displayImages.length <= 1) return;
        setSelectedImage(
            displayImages[(activeIndex - 1 + displayImages.length) % displayImages.length]
        );
    }, [activeIndex, displayImages]);

    const closeZoom = useCallback(() => {
        setZoomOpen(false);
    }, []);

    function handleOpenZoom() {
        previousFocusRef.current = document.activeElement as HTMLElement | null;
        setZoomOpen(true);
    }

    useEffect(() => {
        if (!zoomOpen) return;

        const scrollY = window.scrollY;
        const { style: bodyStyle } = document.body;
        const { style: htmlStyle } = document.documentElement;

        const prevBodyOverflow = bodyStyle.overflow;
        const prevBodyPosition = bodyStyle.position;
        const prevBodyTop = bodyStyle.top;
        const prevBodyLeft = bodyStyle.left;
        const prevBodyRight = bodyStyle.right;
        const prevBodyWidth = bodyStyle.width;
        const prevHtmlOverflow = htmlStyle.overflow;
        const prevHtmlOverscroll = htmlStyle.overscrollBehavior;

        htmlStyle.overflow = 'hidden';
        htmlStyle.overscrollBehavior = 'none';
        bodyStyle.overflow = 'hidden';
        bodyStyle.position = 'fixed';
        bodyStyle.top = `-${scrollY}px`;
        bodyStyle.left = '0';
        bodyStyle.right = '0';
        bodyStyle.width = '100%';

        const triggerEl = triggerButtonRef.current;

        const focusTimer = window.setTimeout(() => {
            closeButtonRef.current?.focus();
        }, 0);

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeZoom();
                return;
            }
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                goNext();
                return;
            }
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goPrev();
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.clearTimeout(focusTimer);
            window.removeEventListener('keydown', handleKeyDown);

            htmlStyle.overflow = prevHtmlOverflow;
            htmlStyle.overscrollBehavior = prevHtmlOverscroll;
            bodyStyle.overflow = prevBodyOverflow;
            bodyStyle.position = prevBodyPosition;
            bodyStyle.top = prevBodyTop;
            bodyStyle.left = prevBodyLeft;
            bodyStyle.right = prevBodyRight;
            bodyStyle.width = prevBodyWidth;

            window.scrollTo(0, scrollY);

            const returnTarget = previousFocusRef.current ?? triggerEl;
            returnTarget?.focus({ preventScroll: true });
        };
    }, [zoomOpen, closeZoom, goNext, goPrev]);

    function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
        if (!hasMultipleImages) return;
        const touch = event.touches[0];
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }

    function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
        if (!hasMultipleImages || !touchStartRef.current) return;
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStartRef.current.x;
        const deltaY = touch.clientY - touchStartRef.current.y;
        touchStartRef.current = null;

        if (Math.abs(deltaX) >= 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX < 0) {
                goNext();
            } else {
                goPrev();
            }
        }
    }

    const zoomModal = (
        <AnimatePresence>
            {zoomOpen && (
                <motion.div
                    key="product-zoom-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${name} image zoom view`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    onClick={closeZoom}
                    className="fixed inset-0 z-[70] flex flex-col justify-between bg-stone-950/75 p-4 backdrop-blur-md sm:p-6"
                    style={{
                        paddingTop: 'calc(1rem + env(safe-area-inset-top))',
                        paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))',
                    }}
                >
                    {/* Header Bar */}
                    <div
                        onClick={(event) => event.stopPropagation()}
                        className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4"
                    >
                        <div className="min-w-0">
                            <p
                                className="truncate text-base font-medium text-white sm:text-xl"
                                style={{ fontFamily: 'var(--font-playfair)' }}
                            >
                                {name}
                            </p>
                            {hasMultipleImages && (
                                <p className="mt-0.5 text-xs tracking-[0.2em] text-stone-300">
                                    {activeIndex + 1} / {displayImages.length}
                                </p>
                            )}
                        </div>

                        <button
                            ref={closeButtonRef}
                            type="button"
                            onClick={closeZoom}
                            aria-label="Close zoomed image view"
                            className="btn-squeeze flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/95 text-stone-900 shadow-lg transition hover:border-[#C5A880] hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Main Zoom Stage */}
                    <div
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                        className="relative mx-auto my-4 flex w-full max-w-5xl flex-1 items-center justify-center min-h-0"
                    >
                        {hasMultipleImages && (
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    goPrev();
                                }}
                                aria-label="Previous product image"
                                className="btn-squeeze absolute left-1 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6DACB]/80 bg-white/95 text-stone-900 shadow-lg transition hover:border-[#C5A880] hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] sm:left-3 sm:h-12 sm:w-12"
                            >
                                <ChevronLeft size={22} />
                            </button>
                        )}

                        <motion.div
                            onClick={(event) => event.stopPropagation()}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{
                                duration: 0.24,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="relative h-full max-h-[72dvh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[#E6DACB]/50 bg-[#FAF8F5] shadow-2xl sm:rounded-3xl"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                    key={activeImage}
                                    initial={{ opacity: 0, scale: 0.985 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.99 }}
                                    transition={{
                                        duration: 0.22,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="relative h-full w-full"
                                >
                                    <Image
                                        src={activeImage}
                                        alt={`${name} — enlarged view ${activeIndex + 1}`}
                                        fill
                                        sizes="(max-width: 768px) 94vw, 768px"
                                        onError={() => handleImageError(activeImage)}
                                        className="object-contain p-4 sm:p-8"
                                    />
                                </motion.div>
                            </AnimatePresence>
                        </motion.div>

                        {hasMultipleImages && (
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    goNext();
                                }}
                                aria-label="Next product image"
                                className="btn-squeeze absolute right-1 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6DACB]/80 bg-white/95 text-stone-900 shadow-lg transition hover:border-[#C5A880] hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] sm:right-3 sm:h-12 sm:w-12"
                            >
                                <ChevronRight size={22} />
                            </button>
                        )}
                    </div>

                    {/* Modal Thumbnail Strip */}
                    {hasMultipleImages ? (
                        <div
                            onClick={(event) => event.stopPropagation()}
                            className="mx-auto flex max-w-full items-center justify-center gap-2.5 overflow-x-auto pb-1"
                        >
                            {displayImages.map((image, index) => {
                                const isSelected = activeImage === image;

                                return (
                                    <button
                                        key={`zoom-thumb-${image}`}
                                        type="button"
                                        onClick={() => setSelectedImage(image)}
                                        aria-label={`Zoom view image ${index + 1} of ${name}`}
                                        aria-pressed={isSelected}
                                        className={`btn-squeeze relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-[#FAF8F5] transition-all sm:h-16 sm:w-16 ${
                                            isSelected
                                                ? 'border-[#C5A880] ring-2 ring-[#C5A880]/40 shadow-md'
                                                : 'border-white/25 opacity-75 hover:border-[#C5A880]/70 hover:opacity-100'
                                        }`}
                                    >
                                        <Image
                                            src={image}
                                            alt=""
                                            fill
                                            sizes="64px"
                                            onError={() => handleImageError(image)}
                                            className="object-contain p-1"
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="h-2" />
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );

    return (
        <>
            <div className="flex w-full min-w-0 flex-col-reverse gap-4 md:flex-row md:gap-6 lg:sticky lg:top-24">
                {/* Thumbnails */}
                {hasMultipleImages && (
                    <div className="flex min-w-0 max-w-full flex-row gap-3 overflow-x-auto pb-1 md:flex-col md:gap-4 md:overflow-visible md:pb-0">
                        {displayImages.map((image, index) => {
                            const isSelected = activeImage === image;

                            return (
                                <button
                                    key={image}
                                    type="button"
                                    onClick={() => setSelectedImage(image)}
                                    aria-label={`View ${name} image ${index + 1}`}
                                    aria-pressed={isSelected}
                                    className={`btn-squeeze relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 bg-[#FCFBF9] transition-all duration-300 md:h-24 md:w-24 ${
                                        isSelected
                                            ? 'border-[#C5A880] ring-2 ring-[#C5A880]/30 shadow-md'
                                            : 'border-stone-200/90 hover:border-[#C5A880]/60'
                                    }`}
                                >
                                    <Image
                                        src={image}
                                        alt={`${name} thumbnail ${index + 1}`}
                                        fill
                                        sizes="(max-width: 767px) 64px, 96px"
                                        onError={() => handleImageError(image)}
                                        className="object-contain p-1.5"
                                    />
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Main Image */}
                <div
                    data-product-main-image="true"
                    className="group relative aspect-square w-full min-w-0 overflow-hidden rounded-[32px] border border-stone-200/70 bg-[#FCFBF9] shadow-[0_14px_40px_rgba(28,25,23,0.06)] md:flex-1"
                >
                    <button
                        ref={triggerButtonRef}
                        type="button"
                        onClick={handleOpenZoom}
                        aria-label={`Open larger view of ${name}`}
                        className="relative block h-full w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A880]"
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={activeImage}
                                initial={{ opacity: 0, scale: 0.985 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.99 }}
                                transition={{
                                    duration: 0.28,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="absolute inset-0"
                            >
                                <Image
                                    src={activeImage}
                                    alt={name}
                                    fill
                                    priority
                                    sizes="(max-width: 767px) 100vw, 50vw"
                                    onError={() => handleImageError(activeImage)}
                                    className="object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-[1.04] md:p-8"
                                />
                            </motion.div>
                        </AnimatePresence>

                        {/* Subtle Zoom Hint Pill */}
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-[#E6DACB]/90 bg-white/90 px-3 py-1.5 text-[11px] font-medium tracking-wider text-stone-700 shadow-sm backdrop-blur-sm transition duration-300 group-hover:border-[#C5A880] group-hover:bg-white sm:bottom-5 sm:right-5"
                        >
                            <ZoomIn size={14} className="text-[#A68A68]" />
                            <span className="hidden sm:inline">Zoom</span>
                        </span>
                    </button>
                </div>
            </div>

            {isClient && createPortal(zoomModal, document.body)}
        </>
    );
}
