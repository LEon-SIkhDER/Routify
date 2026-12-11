import React from "react";
import { MapPinOff } from "lucide-react";

const NoDataFound = ({
    title = "No locations found",
    description = "You haven't saved any locations yet. Start adding your favorite places to keep them organized.",
    actionLabel,
    onAction
}) => {
    return (
        <div className="w-full flex flex-col items-center justify-center text-center py-14 px-5 sm:py-20">

            {/* Icon */}
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center
                bg-[#ECFDF5] dark:bg-[#064E3B]/40
                border border-[#A7F3D0] dark:border-[#065F46]
                shadow-sm"
            >
                <MapPinOff
                    size={36}
                    strokeWidth={1.6}
                    className="text-[#047857] dark:text-[#34D399]"
                />
            </div>

            {/* Content */}
            <div className="mt-5 max-w-sm">
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#64748B] dark:text-[#94A3B8]">
                    {description}
                </p>
            </div>

            {/* Optional Action */}
            {actionLabel && onAction && (
                <button
                    type="button"
                    onClick={onAction}
                    className="mt-6 inline-flex items-center justify-center rounded-xl
                    bg-[#047857] hover:bg-[#065F46]
                    dark:bg-[#34D399] dark:hover:bg-[#6EE7B7]
                    px-5 py-2.5 text-sm font-semibold
                    text-white dark:text-[#0B1220]
                    transition-all active:scale-[0.98] cursor-pointer"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

export default NoDataFound;