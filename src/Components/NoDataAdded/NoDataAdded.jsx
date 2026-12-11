
import { MapPinPlus, Plus } from "lucide-react";

const NoDataAdded = ({
    onAdd,
    title = "No locations added yet",
    description = "Your saved places will appear here. Start building your personal location collection!",
}) => {
    return (
        <div className="w-full flex flex-col items-center justify-center text-center py-16 px-5">

            {/* Icon */}
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6
                bg-emerald-50 dark:bg-emerald-500/10
                border border-emerald-100 dark:border-emerald-500/20">

                <MapPinPlus
                    size={38}
                    strokeWidth={1.5}
                    className="text-emerald-600 dark:text-emerald-400"
                />
            </div>

            {/* Content */}
            <h3 className="text-xl font-bold tracking-tight
                text-slate-800 dark:text-slate-100">
                {title}
            </h3>

            <p className="max-w-sm mt-2 text-sm leading-6
                text-slate-500 dark:text-slate-400">
                {description}
            </p>

            {/* Add Button */}
            <button
                type="button"
                onClick={onAdd}
                className="mt-6 inline-flex items-center gap-2 rounded-xl
                    px-5 py-3 text-sm font-semibold
                    text-white bg-gradient-to-b from-[#10B981] to-[#047857]
                    hover:from-[#059669] hover:to-[#065F46]
                    shadow-sm hover:shadow-md
                    active:scale-[0.97] transition-all duration-200
                    cursor-pointer"
            >
                <Plus size={18} />
                Add Location
            </button>

        </div>
    );
};

export default NoDataAdded;
