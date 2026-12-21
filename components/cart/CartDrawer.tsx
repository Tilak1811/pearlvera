'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Trash2, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useCart } from '@/hooks/useCart';

type Props = {
    open: boolean;
    onClose: () => void;
};

export default function CartDrawer({
    open,
    onClose,
}: Props) {
    const {
        cart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
    } = useCart();

    const drawerRef = useRef<HTMLElement | null>(null);
    const closeButtonRef = useRef<HTMLButtonElement | null>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    const subtotal = cart.reduce(
        (total, item) =>
            total + item.price * item.quantity,
        0
    );

    useEffect(() => {
        if (!open) return;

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

        previousFocusRef.current = document.activeElement as HTMLElement | null;

        const focusTimer = window.setTimeout(() => {
            closeButtonRef.current?.focus();
        }, 0);

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onClose();
                return;
            }

            if (event.key === 'Tab' && drawerRef.current) {
                const focusable = Array.from(
                    drawerRef.current.querySelectorAll<HTMLElement>(
                        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
                    )
                );

                if (focusable.length === 0) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (event.shiftKey) {
                    if (
                        document.activeElement === first ||
                        !drawerRef.current.contains(document.activeElement)
                    ) {
                        event.preventDefault();
                        last.focus();
                    }
                } else if (
                    document.activeElement === last ||
                    !drawerRef.current.contains(document.activeElement)
                ) {
                    event.preventDefault();
                    first.focus();
                }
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
            previousFocusRef.current?.focus();
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}

                    <motion.div
                        onClick={onClose}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
                    />

                    {/* Drawer */}

                    <motion.aside
                        ref={drawerRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Shopping bag"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{
                            type: 'spring',
                            stiffness: 280,
                            damping: 30,
                        }}
                        className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col bg-[#FCFBF9] shadow-2xl"
                    >

                        {/* Header */}

                        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-4 sm:px-6 sm:py-5">

                            <div>
                                <p className="text-[10px] uppercase tracking-[0.3em] text-stone-400">
                                    Pearlvera
                                </p>

                                <h2
                                    className="mt-1 text-2xl text-stone-900 sm:text-3xl"
                                    style={{
                                        fontFamily:
                                            'var(--font-playfair)',
                                    }}
                                >
                                    Shopping Bag
                                </h2>
                            </div>

                            <button
                                ref={closeButtonRef}
                                type="button"
                                onClick={onClose}
                                aria-label="Close shopping bag"
                                className="flex h-11 w-11 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100 hover:text-black"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        {/* Cart Items */}

                        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6">

                            {cart.length === 0 ? (

                                <div className="mt-16 text-center sm:mt-24">

                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
                                        <span className="text-2xl">♡</span>
                                    </div>

                                    <h3 className="mt-6 text-xl font-semibold text-stone-900">
                                        Your bag is empty
                                    </h3>

                                    <p className="mt-3 text-sm leading-6 text-stone-500">
                                        Discover handcrafted luxury
                                        pieces created by Pearlvera.
                                    </p>

                                    <Link
                                        href="/shop"
                                        onClick={onClose}
                                        className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-stone-900 px-7 py-3 text-sm font-medium text-white transition hover:bg-black"
                                    >
                                        Explore Collection
                                    </Link>

                                </div>

                            ) : (

                                <div className="space-y-5">

                                    {cart.map((item) => (

                                        <div
                                            key={item.id}
                                            className="flex gap-4 border-b border-stone-200 pb-5"
                                        >

                                            {/* Product Image */}

                                            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-stone-100">

                                                <Image
                                                    src={item.image}
                                                    alt={item.name}
                                                    fill
                                                    sizes="96px"
                                                    className="object-cover"
                                                />

                                            </div>

                                            {/* Product Info */}

                                            <div className="flex min-w-0 flex-1 flex-col">

                                                <div className="flex items-start justify-between gap-2">

                                                    <div className="min-w-0">
                                                        <h3 className="text-base font-semibold text-stone-900">
                                                            {item.name}
                                                        </h3>

                                                        <p className="mt-1 text-xs uppercase tracking-wider text-stone-500">
                                                            {item.category}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeFromCart(item.id)
                                                        }
                                                        aria-label={`Remove ${item.name}`}
                                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-red-500"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>

                                                </div>

                                                <p className="mt-2 text-base font-semibold text-stone-900 sm:mt-3">
                                                    ₹ {item.price.toLocaleString()}
                                                </p>

                                                {/* Quantity */}

                                                <div className="mt-3 flex items-center">

                                                    <div className="flex items-center rounded-full border border-stone-300 bg-white">

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                decreaseQuantity(
                                                                    item.id
                                                                )
                                                            }
                                                            aria-label={`Decrease quantity of ${item.name}`}
                                                            className="flex h-11 w-11 items-center justify-center text-stone-600 transition hover:text-black"
                                                        >
                                                            <Minus size={14} />
                                                        </button>

                                                        <span className="w-8 text-center text-sm font-medium text-stone-900">
                                                            {item.quantity}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                increaseQuantity(
                                                                    item.id
                                                                )
                                                            }
                                                            aria-label={`Increase quantity of ${item.name}`}
                                                            className="flex h-11 w-11 items-center justify-center text-stone-600 transition hover:text-black"
                                                        >
                                                            <Plus size={14} />
                                                        </button>

                                                    </div>

                                                </div>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                        {/* Footer */}

                        {cart.length > 0 && (

                            <div className="border-t border-stone-200 bg-[#FCFBF9] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-[calc(1.5rem+env(safe-area-inset-bottom))]">

                                {/* Shipping */}

                                <div className="mb-3 flex items-center justify-between text-sm text-stone-600">

                                    <span>
                                        Free Shipping
                                    </span>

                                    <span className="text-stone-500">
                                        Included ✓
                                    </span>

                                </div>

                                {/* Subtotal */}

                                <div className="mb-6 flex items-center justify-between">

                                    <span className="text-base font-medium text-stone-700">
                                        Subtotal
                                    </span>

                                    <span className="text-xl font-semibold text-stone-900">
                                        ₹ {subtotal.toLocaleString()}
                                    </span>

                                </div>

                                {/* Checkout */}

                                <Link
                                    href="/checkout"
                                    onClick={onClose}
                                    className="mb-3 flex w-full items-center justify-center rounded-full bg-stone-900 py-4 text-base font-medium text-white transition duration-300 hover:bg-black"
                                >
                                    Checkout
                                </Link>

                                {/* View Cart */}

                                <Link
                                    href="/cart"
                                    onClick={onClose}
                                    className="flex w-full items-center justify-center rounded-full border border-stone-900 bg-white py-4 text-base font-medium text-stone-900 transition duration-300 hover:bg-stone-900 hover:text-white"
                                >
                                    View Cart
                                </Link>

                                <p className="mt-4 text-center text-[11px] tracking-wide text-stone-400">
                                    Secure checkout · Crafted with care
                                </p>

                            </div>

                        )}

                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}