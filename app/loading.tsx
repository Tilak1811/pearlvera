export default function Loading() {
    return (
        <div
            className="min-h-screen bg-[#FAF8F5] flex items-center justify-center"
            aria-label="Loading Pearlvera"
            role="status"
        >
            <div className="flex flex-col items-center gap-5">
                {/* Animated pearl orb */}
                <div className="relative flex h-16 w-16 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C5A880] opacity-20" />
                    <span className="relative inline-flex h-10 w-10 rounded-full bg-[#C5A880]/30 border border-[#C5A880]/50" />
                </div>

                {/* Brand name */}
                <p
                    className="text-xs uppercase tracking-[0.4em] text-stone-500"
                    style={{ fontFamily: 'var(--font-playfair)' }}
                >
                    Pearlvera
                </p>
            </div>
        </div>
    );
}
