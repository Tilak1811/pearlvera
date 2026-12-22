/**
 * Pure DOM Web Animations API helper that flies a temporary product thumbnail
 * clone toward the Navbar shopping bag icon when adding an item to the cart.
 *
 * - Gracefully no-ops under prefers-reduced-motion or when elements are missing.
 * - Never touches cart state or blocks click/navigation handling.
 * - Always cleans up its temporary DOM element.
 */

export const CART_BUMP_EVENT = 'pearlvera:cart-bump';

type FlyToCartOptions = {
    sourceElement?: HTMLElement | null;
    imageUrl?: string | null;
};

export function triggerCartBump() {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(CART_BUMP_EVENT));
}

export function flyToCart({ sourceElement, imageUrl }: FlyToCartOptions = {}) {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }

    const prefersReducedMotion = window.matchMedia?.(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
        return;
    }

    const cartTarget = document.querySelector<HTMLElement>(
        '[data-cart-target="true"]'
    );

    if (!cartTarget) {
        return;
    }

    const targetRect = cartTarget.getBoundingClientRect();
    if (targetRect.width === 0 && targetRect.height === 0) {
        return;
    }

    const sourceImg =
        sourceElement?.tagName === 'IMG'
            ? (sourceElement as HTMLImageElement)
            : sourceElement?.querySelector<HTMLImageElement>('img') ?? null;

    const originEl = sourceImg ?? sourceElement ?? null;
    if (!originEl) {
        triggerCartBump();
        return;
    }

    const originRect = originEl.getBoundingClientRect();
    if (originRect.width === 0 && originRect.height === 0) {
        triggerCartBump();
        return;
    }

    const resolvedSrc =
        (sourceImg?.currentSrc || sourceImg?.src || imageUrl || '').trim();

    const startSize = Math.min(Math.max(originRect.width * 0.6, 52), 92);
    const startX = originRect.left + originRect.width / 2 - startSize / 2;
    const startY = originRect.top + originRect.height / 2 - startSize / 2;
    const endX = targetRect.left + targetRect.width / 2 - startSize / 2;
    const endY = targetRect.top + targetRect.height / 2 - startSize / 2;

    const clone = document.createElement('div');
    clone.setAttribute('aria-hidden', 'true');
    clone.style.position = 'fixed';
    clone.style.left = `${startX}px`;
    clone.style.top = `${startY}px`;
    clone.style.width = `${startSize}px`;
    clone.style.height = `${startSize}px`;
    clone.style.borderRadius = '9999px';
    clone.style.overflow = 'hidden';
    clone.style.pointerEvents = 'none';
    clone.style.zIndex = '9999';
    clone.style.background = '#F7F3EE';
    clone.style.border = '1.5px solid rgba(197, 168, 128, 0.85)';
    clone.style.boxShadow = '0 14px 30px rgba(28, 25, 23, 0.18)';
    clone.style.willChange = 'transform, opacity';

    if (resolvedSrc) {
        const img = document.createElement('img');
        img.src = resolvedSrc;
        img.alt = '';
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.onerror = () => {
            img.remove();
        };
        clone.appendChild(img);
    } else {
        clone.style.background =
            'radial-gradient(circle at 35% 35%, #FDFBF8, #C5A880)';
    }

    document.body.appendChild(clone);

    let cleaned = false;
    const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        clone.remove();
        triggerCartBump();
    };

    if (typeof clone.animate !== 'function') {
        cleanup();
        return;
    }

    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const arcLift = Math.min(Math.max(Math.abs(deltaY) * 0.25, 36), 88);

    const animation = clone.animate(
        [
            {
                transform: 'translate3d(0, 0, 0) scale(1)',
                opacity: 0.96,
            },
            {
                transform: `translate3d(${deltaX * 0.45}px, ${deltaY * 0.45 - arcLift}px, 0) scale(0.76)`,
                opacity: 0.9,
                offset: 0.45,
            },
            {
                transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(0.22)`,
                opacity: 0.15,
            },
        ],
        {
            duration: 560,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
        }
    );

    const fallbackTimer = window.setTimeout(cleanup, 720);
    animation.onfinish = () => {
        window.clearTimeout(fallbackTimer);
        cleanup();
    };
    animation.oncancel = () => {
        window.clearTimeout(fallbackTimer);
        cleanup();
    };
}
