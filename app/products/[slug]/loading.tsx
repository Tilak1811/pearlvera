export default function ProductDetailLoading() {
    return (
        <div
            aria-label="Loading product details"
            role="status"
            className="min-h-screen bg-[#FAF8F5] pb-24 md:pb-12"
        >
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:py-14">
                {/* Breadcrumb skeleton */}
                <div className="pv-shimmer mb-6 h-4 w-52 rounded-full sm:mb-8" />

                <div className="grid items-start gap-8 sm:gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
                    {/* Gallery skeleton */}
                    <div className="flex flex-col-reverse gap-4 md:flex-row md:gap-6">
                        <div className="flex flex-row gap-3 md:flex-col md:gap-4">
                            {[1, 2, 3].map((idx) => (
                                <div
                                    key={idx}
                                    className="pv-shimmer h-16 w-16 shrink-0 rounded-xl sm:h-20 sm:w-20"
                                />
                            ))}
                        </div>
                        <div className="pv-shimmer aspect-square w-full rounded-[28px] border border-stone-200/70" />
                    </div>

                    {/* Product Info skeleton */}
                    <div className="flex flex-col gap-4">
                        <div className="pv-shimmer h-3.5 w-24 rounded-full" />
                        <div className="pv-shimmer h-9 w-4/5 rounded-full sm:h-12" />
                        <div className="pv-shimmer h-4 w-36 rounded-full" />
                        <div className="pv-shimmer mt-2 h-9 w-32 rounded-full sm:h-10" />
                        <div className="space-y-2 pt-2">
                            <div className="pv-shimmer h-3.5 w-full rounded-full" />
                            <div className="pv-shimmer h-3.5 w-5/6 rounded-full" />
                        </div>
                        <div className="pv-shimmer mt-1 h-7 w-28 rounded-full" />
                        <div className="pv-shimmer mt-3 h-12 w-36 rounded-full" />
                        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                            <div className="pv-shimmer h-12 flex-1 rounded-full" />
                            <div className="pv-shimmer h-12 flex-1 rounded-full" />
                        </div>
                        <div className="pv-shimmer h-11 w-full rounded-full" />
                    </div>
                </div>
            </div>
        </div>
    );
}
