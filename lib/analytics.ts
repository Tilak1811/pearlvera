import { sendGAEvent } from '@next/third-parties/google';

export type GAItem = {
    item_id: string;
    item_name: string;
    price: number;
    quantity: number;
    item_category?: string;
};

export type ViewItemProduct = {
    id: string;
    name: string;
    price: number;
    category?: string;
};

export type ContactMethod = 'whatsapp' | 'email' | 'instagram' | 'phone' | (string & {});

/**
 * Centralised gate for all GA4 tracking.
 * Consent checks can be added here in one place later.
 */
function canTrack(): boolean {
    if (typeof window === 'undefined') return false;
    if (!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return false;
    const win = window as Window & { gtag?: unknown };
    return typeof win.gtag === 'function';
}

function dispatchGAEvent(eventName: string, params: Record<string, unknown>) {
    if (!canTrack()) return;
    sendGAEvent('event', eventName, params);
}

/**
 * Safely dispatches a GA4 e-commerce event only when GA is configured on the client.
 */
export function trackAddToCart(item: GAItem) {
    dispatchGAEvent('add_to_cart', {
        currency: 'INR',
        value: item.price * item.quantity,
        items: [item],
    });
}

export function trackBeginCheckout(items: GAItem[], totalValue: number) {
    dispatchGAEvent('begin_checkout', {
        currency: 'INR',
        value: totalValue,
        items,
    });
}

export function trackPurchase(transactionId: string, items: GAItem[], totalValue: number) {
    dispatchGAEvent('purchase', {
        transaction_id: transactionId,
        currency: 'INR',
        value: totalValue,
        items,
    });
}

export function trackViewItem(product: ViewItemProduct) {
    dispatchGAEvent('view_item', {
        currency: 'INR',
        value: product.price,
        items: [
            {
                item_id: product.id,
                item_name: product.name,
                price: product.price,
                quantity: 1,
                ...(product.category ? { item_category: product.category } : {}),
            },
        ],
    });
}

export function trackFormSubmit(formName: string) {
    dispatchGAEvent('form_submit', {
        form_name: formName,
    });
}

export function trackContactClick(method: ContactMethod) {
    dispatchGAEvent('contact_click', {
        contact_method: method,
    });
}
