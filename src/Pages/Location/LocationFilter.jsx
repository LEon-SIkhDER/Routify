import { useContext } from "react";
import { Heart, SlidersHorizontal, UserRound, X } from "lucide-react";
import AuthContext from "../../Context/AuthContext";

const LocationFilter = ({ modalRef, setCurrentPage, setOwner, owners, setFavoriteFirst, owner, favoriteFirst }) => {
    const { settings } = useContext(AuthContext);
    const defaultFavoriteFirst = Boolean(settings?.isFavorite);
    const activeFilterCount = (owner ? 1 : 0) + (favoriteFirst !== defaultFavoriteFirst ? 1 : 0);
    const handleFilter = (e) => {
        e.preventDefault()
        setCurrentPage(1)
        setOwner(e.target.owner?.value || "")
        setFavoriteFirst(e.target.favoriteFirst.checked);
        modalRef?.current.close()

    }
    const handleReset = () => {
        setOwner("");
        setCurrentPage(1);
        setFavoriteFirst(defaultFavoriteFirst);
        modalRef?.current?.close();
    };
    return (
        <>
            <dialog ref={modalRef} className="modal modal-bottom sm:modal-middle">
                <div className="modal-box rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-5 sm:p-6 w-full shadow-xl">
                    <form method="dialog">
                        <button
                            aria-label="Close modal"
                            className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-[#64748B] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                        >
                            <X size={16} />
                        </button>
                    </form>

                    {/* Header */}
                    <div className="flex items-center gap-3 pr-8">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399]">
                            <SlidersHorizontal size={18} />
                        </span>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                Filter &amp; Sort
                            </h3>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                Refine and sort your saved locations
                            </p>
                        </div>
                    </div>

                    {/* Filter Controls */}
                    <form onSubmit={handleFilter} onReset={handleReset} className="mt-5 space-y-4">
                        {/* Show favorites first */}
                        <label className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] hover:border-[#CBD5E1] dark:hover:border-[#475569] p-3.5 transition-all cursor-pointer">
                            <div className="flex items-center gap-3 min-w-0">
                                <Heart
                                    size={18}
                                    className="shrink-0 text-[#64748B] dark:text-[#94A3B8]"
                                />
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                        Show favorites first
                                    </p>
                                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                        Pin your favorite locations to the top
                                    </p>
                                </div>
                            </div>

                            <div className="relative shrink-0">
                                <input key={String(favoriteFirst)} type="checkbox" name="favoriteFirst" defaultChecked={favoriteFirst} className="sr-only peer"
                                />
                                <div className="relative w-11 h-6 rounded-full bg-[#CBD5E1] dark:bg-[#334155] peer-checked:bg-[#10B981] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                            </div>
                        </label>

                        {/* Owner filter */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="filter-owner"
                                className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                            >
                                <UserRound className="w-4 h-4 text-[#047857] dark:text-[#34D399]" />
                                Owner
                            </label>
                            <select
                                // onChange={(e) => {
                                //     setOwner(e.target.value);
                                //     setCurrentPage(1);
                                // }}
                                name="owner"
                                defaultValue=""
                                className="select h-11 min-h-11 w-full shrink-0 rounded-xl border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-sm text-[#0F172A] dark:text-[#F1F5F9] cursor-pointer focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15"
                            >
                                <option value="">All Owners</option>

                                {owners.map((owner) => (
                                    <option key={owner} value={owner}>
                                        {owner}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Footer actions */}
                        <div className="mt-6 grid grid-cols-2 gap-2.5">
                            <button
                                type="reset"
                                className="h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] transition-all active:scale-[0.98] cursor-pointer"
                            >
                                Reset
                            </button>
                            <button
                                className="h-11 rounded-xl bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] text-sm font-semibold text-white dark:text-[#0B1220] transition-all active:scale-[0.98] cursor-pointer"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </form>
                </div>

                <form method="dialog" className="modal-backdrop bg-[#0B1220]/5 backdrop-blur-[0.5px]">
                    <button>close</button>
                </form>
            </dialog>

            <button
                onClick={() => modalRef?.current?.showModal()}
                type="button"
                className={`h-11 shrink-0 inline-flex items-center gap-2 rounded-xl border px-3.5 sm:px-4 text-sm font-medium transition-all active:scale-[0.98] cursor-pointer ${activeFilterCount > 0
                    ? "border-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399]"
                    : "border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#10B981]"
                    }`}
            >
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#047857] dark:bg-[#34D399] px-1.5 text-xs font-semibold tabular-nums text-white dark:text-[#0B1220]">
                        {activeFilterCount}
                    </span>
                )}
            </button>
        </>
    );
};

export default LocationFilter;
