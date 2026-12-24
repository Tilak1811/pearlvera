'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

type ProductAccordionProps = {
    description?: string;
};

type TabId = 'description' | 'details' | 'shipping';

type TabDefinition = {
    id: TabId;
    label: string;
};

const TABS: TabDefinition[] = [
    { id: 'description', label: 'Description' },
    { id: 'details', label: 'Details & Care' },
    { id: 'shipping', label: 'Shipping & Returns' },
];

export default function ProductAccordion({
    description,
}: ProductAccordionProps) {
    const [activeTab, setActiveTab] = useState<TabId>('description');

    function handleKeyDown(
        event: React.KeyboardEvent<HTMLButtonElement>,
        index: number
    ) {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % TABS.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + TABS.length) % TABS.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = TABS.length - 1;
        }

        if (nextIndex === null) return;

        event.preventDefault();
        const nextTab = TABS[nextIndex];
        setActiveTab(nextTab.id);

        const nextButton = document.getElementById(`product-tab-${nextTab.id}`);
        nextButton?.focus();
    }

    return (
        <div className="mt-10">
            {/* Sliding Tab Bar */}
            <div
                role="tablist"
                aria-label="Product information"
                className="flex items-stretch justify-between gap-1 border-b border-stone-200 sm:justify-start sm:gap-2"
            >
                {TABS.map((tab, index) => {
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            id={`product-tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-controls={`product-panel-${tab.id}`}
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => setActiveTab(tab.id)}
                            onKeyDown={(event) => handleKeyDown(event, index)}
                            className={`btn-squeeze relative min-h-11 shrink-0 whitespace-nowrap px-1.5 py-3 text-[11px] font-medium tracking-normal transition-colors sm:px-5 sm:text-sm sm:tracking-wide ${
                                isActive
                                    ? 'text-stone-950'
                                    : 'text-stone-500 hover:text-stone-800'
                            }`}
                        >
                            {tab.label}

                            {isActive && (
                                <motion.span
                                    layoutId="product-tab-indicator"
                                    transition={{
                                        type: 'spring',
                                        stiffness: 420,
                                        damping: 36,
                                    }}
                                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#C5A880]"
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Tab Panels (kept mounted with hidden attribute for SEO content visibility) */}
            <div className="pt-6 text-sm leading-7 text-stone-600 sm:text-base sm:leading-8">
                <div
                    id="product-panel-description"
                    role="tabpanel"
                    aria-labelledby="product-tab-description"
                    hidden={activeTab !== 'description'}
                    className={activeTab === 'description' ? 'pv-sticky-enter' : ''}
                >
                    <p>
                        {description ||
                            'Handcrafted by Pearlvera artisans with hand-sorted pearls and luminous beads for timeless elegance.'}
                    </p>
                </div>

                <div
                    id="product-panel-details"
                    role="tabpanel"
                    aria-labelledby="product-tab-details"
                    hidden={activeTab !== 'details'}
                    className={`space-y-4 ${activeTab === 'details' ? 'pv-sticky-enter' : ''}`}
                >
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-stone-900">
                            Materials &amp; Craftsmanship
                        </h3>
                        <p className="mt-1.5">
                            Each Pearlvera purse is handcrafted using premium-quality beads and carefully assembled to ensure exceptional durability and elegance.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-stone-900">
                            Care Instructions
                        </h3>
                        <p className="mt-1.5">
                            Store your purse in a dust bag, avoid prolonged exposure to water, and gently clean with a soft dry cloth.
                        </p>
                    </div>
                </div>

                <div
                    id="product-panel-shipping"
                    role="tabpanel"
                    aria-labelledby="product-tab-shipping"
                    hidden={activeTab !== 'shipping'}
                    className={`space-y-8 ${activeTab === 'shipping' ? 'pv-sticky-enter' : ''}`}
                >
                    <section className="space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-900 sm:text-sm">
                            Shipping &amp; Delivery
                        </h3>
                        <p className="font-semibold text-stone-900">
                            Free shipping across India.
                        </p>
                        <p>
                            Each piece is carefully prepared especially for you once your order is confirmed.
                        </p>
                        <ul className="space-y-2.5 pt-1">
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    <strong className="font-semibold text-stone-900">Preparation:</strong> 3–4 business days
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    <strong className="font-semibold text-stone-900">Packaging &amp; Dispatch:</strong> Once ready, your order is carefully packed and dispatched through our courier partner.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    <strong className="font-semibold text-stone-900">Delivery after dispatch:</strong> 4–7 working days
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    <strong className="font-semibold text-stone-900">Estimated total:</strong> 7–11 working days
                                </span>
                            </li>
                        </ul>
                        <p className="pt-1 text-xs leading-6 text-stone-500 sm:text-sm">
                            Delivery times are estimates and may vary depending on your location or unforeseen delays.
                        </p>
                    </section>

                    <div className="border-t border-stone-200/80" />

                    <section className="space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-900 sm:text-sm">
                            Returns &amp; Refunds
                        </h3>
                        <p className="font-semibold text-stone-900">
                            Easy returns within 7 days of delivery.
                        </p>
                        <ul className="space-y-2.5 pt-1">
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    Items must meet our return eligibility conditions, be unused and in their original packaging.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    Returns must be sent back through courier or parcel service.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    Return shipping charges are the customer&apos;s responsibility.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                                />
                                <span>
                                    We don&apos;t offer direct exchanges. To exchange a product, return the original item for a refund and place a new order.
                                </span>
                            </li>
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    );
}
