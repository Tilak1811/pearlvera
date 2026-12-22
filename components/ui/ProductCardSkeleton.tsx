export default function ProductCardSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/70 bg-white sm:rounded-[32px]"
        >
            {/* Square image placeholder matching ProductCard */}
            <div className="pv-shimmer relative aspect-square w-full" />

            {/* Card details matching ProductCard padding & rhythm */}
            <div className="flex flex-1 flex-col p-3.5 sm:p-6">
                {/* Rating row */}
                <div className="pv-shimmer mb-2.5 h-3 w-20 rounded-full sm:mb-3.5 sm:h-3.5 sm:w-24" />

                {/* Product title */}
                <div className="pv-shimmer h-4 w-4/5 rounded-full sm:h-6" />
                <div className="pv-shimmer mt-1.5 h-4 w-1/2 rounded-full sm:hidden" />

                {/* Price */}
                <div className="pv-shimmer mt-3 h-5 w-24 rounded-full sm:mt-4 sm:h-7 sm:w-28" />

                {/* Spacer */}
                <div className="mb-3 sm:mb-6" />

                {/* Add to Cart button */}
                <div className="pv-shimmer mt-auto h-11 w-full rounded-full sm:h-14" />
            </div>
        </div>
    );
}
