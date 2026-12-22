type SuccessCheckmarkProps = {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
};

const sizeMap = {
    sm: {
        wrap: 'h-5 w-5',
        svg: 'h-3 w-3',
        stroke: 2.5,
    },
    md: {
        wrap: 'h-14 w-14',
        svg: 'h-7 w-7',
        stroke: 2,
    },
    lg: {
        wrap: 'h-20 w-20',
        svg: 'h-9 w-9',
        stroke: 1.9,
    },
};

export default function SuccessCheckmark({
    size = 'md',
    className = '',
}: SuccessCheckmarkProps) {
    const config = sizeMap[size];

    return (
        <span
            aria-hidden="true"
            className={`pv-success-pop inline-flex shrink-0 items-center justify-center rounded-full border border-[#C5A880]/50 bg-[#F4ECE3] text-[#8E6F4E] ${config.wrap} ${className}`}
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={config.stroke}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={config.svg}
            >
                <path
                    d="M5 12.5l4.2 4.2L19 7"
                    className="pv-check-draw"
                />
            </svg>
        </span>
    );
}
