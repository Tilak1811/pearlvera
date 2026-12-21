const categories = [
    'All',
    'Bridal',
    'Evening',
    'Luxury',
];

type Props = {
    active: string;
    onSelect: (category: string) => void;
};

export default function CategoryFilter({
    active,
    onSelect,
}: Props) {
    return (
        <div className="mb-12 flex flex-wrap justify-center gap-3 sm:gap-4">
            {categories.map((category) => (
                <button
                    key={category}
                    type="button"
                    onClick={() => onSelect(category)}
                    className={`min-h-11 rounded-full px-6 py-2.5 text-sm font-medium transition ${active === category
                        ? 'bg-stone-900 text-white shadow-sm'
                        : 'border border-stone-300 bg-white text-stone-800 hover:border-stone-400 hover:text-stone-950'
                        }`}
                >
                    {category}
                </button>
            ))}
        </div>
    );
}