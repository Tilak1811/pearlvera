'use client';

import Link from 'next/link';
import { Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import CartDrawer from '@/components/cart/CartDrawer';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { CART_BUMP_EVENT } from '@/lib/flyToCart';

const NAV_LINKS = [
    ['Home', '/'],
    ['Shop', '/shop'],
    ['Collections', '/collections'],
    ['About', '/about'],
] as const;

export default function Navbar() {
    const [cartOpen, setCartOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [cartBumping, setCartBumping] = useState(false);
    const hamburgerRef = useRef<HTMLButtonElement | null>(null);
    const scrollYRef = useRef(0);
    const bumpTimerRef = useRef<number | null>(null);

    const { cart } = useCart();
    const { wishlist } = useWishlist();

    useEffect(() => {
        function handleCartBump() {
            setCartBumping(false);
            window.requestAnimationFrame(() => {
                setCartBumping(true);
                if (bumpTimerRef.current !== null) {
                    window.clearTimeout(bumpTimerRef.current);
                }
                bumpTimerRef.current = window.setTimeout(() => {
                    setCartBumping(false);
                    bumpTimerRef.current = null;
                }, 360);
            });
        }

        window.addEventListener(CART_BUMP_EVENT, handleCartBump);
        return () => {
            window.removeEventListener(CART_BUMP_EVENT, handleCartBump);
            if (bumpTimerRef.current !== null) {
                window.clearTimeout(bumpTimerRef.current);
            }
        };
    }, []);

    const cartCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    useEffect(() => {
        if (!mobileMenuOpen) return;

        const scrollY = scrollYRef.current;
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

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
                hamburgerRef.current?.focus();
            }
        }

        function handleResize() {
            if (window.innerWidth >= 768) {
                setMobileMenuOpen(false);
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('resize', handleResize);

            htmlStyle.overflow = prevHtmlOverflow;
            htmlStyle.overscrollBehavior = prevHtmlOverscroll;
            bodyStyle.overflow = prevBodyOverflow;
            bodyStyle.position = prevBodyPosition;
            bodyStyle.top = prevBodyTop;
            bodyStyle.left = prevBodyLeft;
            bodyStyle.right = prevBodyRight;
            bodyStyle.width = prevBodyWidth;

            window.scrollTo(0, scrollY);
        };
    }, [mobileMenuOpen]);

    return (
        <>
            <header
                className={`${mobileMenuOpen ? 'fixed inset-x-0 top-0 bg-white' : 'sticky top-0 bg-white/80 backdrop-blur-xl'} z-50 border-b border-stone-200/60`}
            >

                <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">

                    {/* Mobile Menu Toggle + Logo */}
                    <div className="flex items-center gap-1 sm:gap-2">
                        <button
                            ref={hamburgerRef}
                            type="button"
                            onClick={() => {
                                if (!mobileMenuOpen) {
                                    scrollYRef.current = window.scrollY;
                                }
                                setMobileMenuOpen((prev) => !prev);
                            }}
                            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-nav-menu"
                            className="btn-squeeze inline-flex h-11 w-11 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100 hover:text-stone-950 md:hidden"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={mobileMenuOpen ? 'close' : 'menu'}
                                    initial={{ opacity: 0, rotate: mobileMenuOpen ? -90 : 90, scale: 0.85 }}
                                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                    exit={{ opacity: 0, rotate: mobileMenuOpen ? 90 : -90, scale: 0.85 }}
                                    transition={{ duration: 0.16, ease: 'easeOut' }}
                                    className="inline-flex items-center justify-center"
                                >
                                    {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                                </motion.span>
                            </AnimatePresence>
                        </button>

                        <Link
                            href="/"
                            className="text-base tracking-[0.16em] text-stone-900 sm:text-xl sm:tracking-[0.25em] lg:text-3xl lg:tracking-[0.35em]"
                            style={{
                                fontFamily: 'var(--font-playfair)',
                            }}
                        >
                            PEARLVERA
                        </Link>
                    </div>

                    {/* Desktop Navigation */}

                    <div className="hidden items-center gap-5 md:flex lg:gap-10">

                        {NAV_LINKS.map(([name, href]) => (

                            <Link
                                key={name}
                                href={href}
                                className="group relative text-[15px] tracking-wide text-stone-700 transition"
                            >
                                {name}

                                <span className="absolute -bottom-1 left-0 h-[1px] w-0 bg-stone-900 transition-all duration-300 group-hover:w-full" />

                            </Link>

                        ))}

                    </div>

                    {/* Icons */}

                    <div className="flex items-center gap-0 sm:gap-1 lg:gap-3">

                        {/* Wishlist */}

                        <Link
                            href="/wishlist"
                            aria-label="Wishlist"
                            className="btn-squeeze relative inline-flex h-11 w-11 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100 hover:text-stone-950"
                        >

                            <Heart
                                size={22}
                                className="text-stone-700"
                            />

                            {wishlist.length > 0 && (

                                <span className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 text-[10px] font-semibold text-white">

                                    {wishlist.length}

                                </span>

                            )}

                        </Link>

                        {/* Cart */}

                        <button
                            type="button"
                            data-cart-target="true"
                            onClick={() => setCartOpen(true)}
                            aria-label="Shopping cart"
                            className={`btn-squeeze relative inline-flex h-11 w-11 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100 hover:text-stone-950 ${cartBumping ? 'pv-cart-bump' : ''}`}
                        >

                            <ShoppingBag
                                size={22}
                                className="text-stone-700"
                            />

                            <AnimatePresence mode="popLayout" initial={false}>
                                {cartCount > 0 && (
                                    <motion.span
                                        key={cartCount}
                                        initial={{ opacity: 0, scale: 0.65 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.65 }}
                                        transition={{
                                            duration: 0.2,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                        aria-live="polite"
                                        className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-stone-900 px-1 text-[10px] font-semibold text-white ring-1 ring-[#C5A880]/50"
                                    >
                                        {cartCount}
                                    </motion.span>
                                )}
                            </AnimatePresence>

                        </button>

                        {/* User */}

                        <Link
                            href="/account"
                            aria-label="My account"
                            className="btn-squeeze inline-flex h-11 w-11 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100 hover:text-stone-950"
                        >
                            <User size={22} />
                        </Link>

                    </div>

                </nav>

            </header>

            {/* Mobile Navigation Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            key="mobile-nav-backdrop"
                            aria-hidden="true"
                            onClick={() => setMobileMenuOpen(false)}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="fixed inset-x-0 top-20 bottom-0 z-40 bg-black/30 backdrop-blur-sm md:hidden"
                        />

                        {/* Slide-in Drawer */}
                        <motion.div
                            key="mobile-nav-panel"
                            id="mobile-nav-menu"
                            role="dialog"
                            aria-modal="true"
                            aria-label="Navigation menu"
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{
                                type: 'spring',
                                stiffness: 280,
                                damping: 30,
                            }}
                            className="fixed left-0 top-20 z-50 h-[calc(100dvh-5rem)] w-[min(85vw,22rem)] overflow-y-auto overscroll-contain border-r border-t border-stone-200/70 bg-white px-4 py-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl md:hidden"
                        >
                            <div className="flex flex-col gap-1">
                                {NAV_LINKS.map(([name, href]) => (
                                    <Link
                                        key={name}
                                        href={href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-3 text-base font-medium text-stone-800 transition hover:bg-stone-100"
                                    >
                                        {name}
                                    </Link>
                                ))}

                                <div className="mt-2 flex flex-col gap-1 border-t border-stone-200/70 pt-2">
                                    <Link
                                        href="/wishlist"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium text-stone-800 transition hover:bg-stone-100"
                                    >
                                        <span>Wishlist</span>
                                        {wishlist.length > 0 && (
                                            <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                                                {wishlist.length}
                                            </span>
                                        )}
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            setCartOpen(true);
                                        }}
                                        className="flex items-center justify-between rounded-xl px-3 py-3 text-left text-base font-medium text-stone-800 transition hover:bg-stone-100"
                                    >
                                        <span>Shopping Cart</span>
                                        {cartCount > 0 && (
                                            <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                                                {cartCount}
                                            </span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <CartDrawer
                open={cartOpen}
                onClose={() => setCartOpen(false)}
            />
        </>
    );
}