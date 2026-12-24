export default function Loading() {
    return (
        <div
            className="flex min-h-screen items-center justify-center bg-[#FAF8F5]"
            aria-label="Loading Pearlvera"
            role="status"
        >
            <div className="flex flex-col items-center gap-5">
                {/* Refined pearl-and-champagne loading indicator */}
                <div className="relative flex h-14 w-14 items-center justify-center">
                    <span className="pv-shimmer absolute inset-0 rounded-full border border-[#C5A880]/40 motion-reduce:animate-none" />
                    <span className="relative h-6 w-6 rounded-full border border-[#C5A880]/60 bg-[#FAF4EC]" />
                </div>

                {/* Brand name */}
                <p
                    className="text-xs uppercase tracking-[0.4em] text-stone-500"
                    style={{ fontFamily: 'var(--font-playfair)' }}
                >
                    Pearlvera
                </p>

                {/* Subtle champagne shimmer line */}
                <div className="pv-shimmer h-[2px] w-24 rounded-full motion-reduce:animate-none" />
            </div>
        </div>
    );
}
