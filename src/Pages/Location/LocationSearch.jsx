import { Search, X } from 'lucide-react';
import React, { useRef } from 'react';

const LocationSearch = ({ handleSearch, onClear, search }) => {
    const inputRef = useRef(null);
    return (

        <div className={`relative w-full  mt-5`}>
            <Search
                size={18}
                className="absolute left-3.5  top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8] pointer-events-none"
            />

            <input
                ref={inputRef}
                onChange={handleSearch}
                type="text"
                placeholder="search"
                className="w-full h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] pl-10 pr-10 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15"
            />

            {search && (
                <button
                    type="button"
                    onClick={() => {
                        if (inputRef.current) {
                            inputRef.current.value = "";
                            inputRef.current.focus();
                        }
                        onClear();
                    }}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8] cursor-pointer"
                >
                    <X size={16} />
                </button>
            )}
        </div>
    );
};

export default LocationSearch;