
import { SearchX, MapPin } from "lucide-react";

const NoResultFound = ({
    title = "No results found",
    description = "We couldn't find any locations matching your search. Try changing your search keywords.",
}) => {
    return (
        <div className="w-full flex flex-col items-center justify-center text-center py-16 px-5">
            {/* Icon */}
            <div className="relative mb-6">
                <div className="w-20 h-20 rounded-3xl flex items-center justify-center
                    bg-emerald-50 dark:bg-emerald-500/10
                    border border-emerald-100 dark:border-emerald-500/20">
                    <SearchX
                        size={38}
                        strokeWidth={1.5}
                        className="text-emerald-600 dark:text-emerald-400"
                    />
                </div>

                <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full
                    flex items-center justify-center
                    bg-white dark:bg-[#111C2E]
                    border border-slate-200 dark:border-slate-700">
                    <MapPin
                        size={17}
                        className="text-slate-500 dark:text-slate-400"
                    />
                </div>
            </div>

            {/* Text */}
            <h3 className="text-xl font-bold tracking-tight
                text-slate-800 dark:text-slate-100">
                {title}
            </h3>

            <p className="max-w-sm mt-2 text-sm leading-6
                text-slate-500 dark:text-slate-400">
                {description}
            </p>
        </div>
    );
};

export default NoResultFound;
