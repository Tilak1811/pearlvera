export default function ProductCardSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white sm:rounded-[28px]"
        >
            {/* Square image placeholder matching ProductCard */}
            <div className="pv-shimmer relative aspect-square w-full border-b border-stone-100" />

            {/* Card details matching ProductCard padding & rhythm */}
            <div className="flex flex-1 flex-col p-3.5 sm:p-5 lg:p-6">
                {/* Rating row */}
                <div className="pv-shimmer mb-2 h-3 w-20 rounded-full sm:mb-2.5 sm:h-3.5 sm:w-24" />

                {/* Product title */}
                <div className="pv-shimmer h-4 w-4/5 rounded-full sm:h-5" />
                <div className="pv-shimmer mt-1.5 h-4 w-1/2 rounded-full sm:hidden" />

                {/* Price */}
                <div className="pv-shimmer mt-2.5 h-4 w-20 rounded-full sm:mt-3 sm:h-5 sm:w-24" />

                {/* Spacer */}
                <div className="mb-3 sm:mb-5" />

                {/* Add to Cart button */}
                <div className="pv-shimmer mt-auto h-11 w-full rounded-full sm:h-12" />
            </div>
        </div>
    );
}
