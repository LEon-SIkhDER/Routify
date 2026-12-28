import { useState } from "react";
import { format, isValid, subDays } from "date-fns";
import { ArrowDownUp, Calendar, Heart, SlidersHorizontal, UserRound, X } from "lucide-react";

const DEFAULT_FILTERS = {
    fromDate: "",
    toDate: "",
    owner: "",
    favoritesOnly: false,
    sort: "newest",
};

const formatDisplayDate = (dateStr) => {
    if (!dateStr) return "";
    const parsed = new Date(`${dateStr}T00:00:00`);
    return isValid(parsed) ? format(parsed, "MMM d, yyyy") : dateStr;
};

const RouteHistoryFilter = ({ modalRef, filters, owners, onApply, onReset, activeFilterCount }) => {
    const [draft, setDraft] = useState(filters);

    const now = new Date();
    const todayStr = format(now, "yyyy-MM-dd");
    const yesterdayStr = format(subDays(now, 1), "yyyy-MM-dd");
    const last7Str = format(subDays(now, 6), "yyyy-MM-dd");
    const last30Str = format(subDays(now, 29), "yyyy-MM-dd");

    const quickPresets = [
        { id: "all", label: "All time", fromDate: "", toDate: "" },
        { id: "today", label: "Today", fromDate: todayStr, toDate: "" },
        { id: "yesterday", label: "Yesterday", fromDate: yesterdayStr, toDate: "" },
        { id: "7d", label: "Last 7 days", fromDate: last7Str, toDate: todayStr },
        { id: "30d", label: "Last 30 days", fromDate: last30Str, toDate: todayStr },
    ];

    const handleOpen = () => {
        setDraft(filters);
        modalRef?.current?.showModal();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const next = { ...draft };
        if (next.fromDate && next.toDate) {
            if (next.fromDate > next.toDate) {
                const swappedFrom = next.toDate;
                next.toDate = next.fromDate;
                next.fromDate = swappedFrom;
            }
            if (next.fromDate === next.toDate) {
                next.toDate = "";
            }
        }
        onApply(next);
        modalRef?.current?.close();
    };

    const handleReset = () => {
        setDraft(DEFAULT_FILTERS);
        onReset();
        modalRef?.current?.close();
    };

    const effectiveFrom =
        draft.fromDate && draft.toDate && draft.fromDate > draft.toDate ? draft.toDate : draft.fromDate;
    const effectiveTo =
        draft.fromDate && draft.toDate && draft.fromDate > draft.toDate ? draft.fromDate : draft.toDate;

    const dateHint = (() => {
        if (effectiveFrom && (!effectiveTo || effectiveFrom === effectiveTo)) {
            return `Showing routes on ${formatDisplayDate(effectiveFrom)} only.`;
        }
        if (effectiveFrom && effectiveTo) {
            return `Showing routes from ${formatDisplayDate(effectiveFrom)} to ${formatDisplayDate(effectiveTo)}.`;
        }
        if (!effectiveFrom && effectiveTo) {
            return `Showing routes up to ${formatDisplayDate(effectiveTo)}.`;
        }
        return "Pick From only for a single day, or both From and To for a range.";
    })();

    return (
        <>
            <dialog ref={modalRef} className="modal modal-bottom sm:modal-middle">
                <div className="modal-box w-full rounded-t-2xl border border-[#E2E8F0] bg-white p-5 shadow-xl dark:border-[#334155] dark:bg-[#111C2E] sm:rounded-2xl sm:p-6">
                    <form method="dialog">
                        <button
                            aria-label="Close modal"
                            className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-[#64748B] hover:bg-[#F1F5F9] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
                        >
                            <X size={16} />
                        </button>
                    </form>

                    {/* Header */}
                    <div className="flex items-center gap-3 pr-8">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]">
                            <SlidersHorizontal size={18} />
                        </span>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                Filter &amp; Sort History
                            </h3>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                Narrow routes by date, owner, favorites, or order
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        {/* Date filter */}
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    <Calendar className="h-4 w-4 text-[#047857] dark:text-[#34D399]" />
                                    Date
                                </span>
                                {(draft.fromDate || draft.toDate) && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDraft((prev) => ({
                                                ...prev,
                                                fromDate: "",
                                                toDate: "",
                                            }))
                                        }
                                        className="cursor-pointer text-xs font-semibold text-[#047857] hover:underline dark:text-[#34D399]"
                                    >
                                        Clear dates
                                    </button>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {quickPresets.map(({ id, label, fromDate, toDate }) => {
                                    const active =
                                        draft.fromDate === fromDate &&
                                        (draft.toDate === toDate ||
                                            (toDate === "" && draft.toDate === fromDate && fromDate !== ""));
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() =>
                                                setDraft((prev) => ({
                                                    ...prev,
                                                    fromDate,
                                                    toDate,
                                                }))
                                            }
                                            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                                                active
                                                    ? "border-[#10B981] bg-[#ECFDF5] font-semibold text-[#047857] dark:border-[#34D399]/60 dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                                                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#CBD5E1]"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label
                                        htmlFor="history-filter-from"
                                        className="mb-1 block text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]"
                                    >
                                        From
                                    </label>
                                    <input
                                        id="history-filter-from"
                                        type="date"
                                        max={todayStr}
                                        value={draft.fromDate}
                                        onChange={(e) =>
                                            setDraft((prev) => ({
                                                ...prev,
                                                fromDate: e.target.value,
                                            }))
                                        }
                                        className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F1F5F9]"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="history-filter-to"
                                        className="mb-1 block text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]"
                                    >
                                        To <span className="text-[#94A3B8] dark:text-[#64748B]">(optional)</span>
                                    </label>
                                    <input
                                        id="history-filter-to"
                                        type="date"
                                        max={todayStr}
                                        value={draft.toDate}
                                        onChange={(e) =>
                                            setDraft((prev) => ({
                                                ...prev,
                                                toDate: e.target.value,
                                            }))
                                        }
                                        className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F1F5F9]"
                                    />
                                </div>
                            </div>

                            <p className="text-[11px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                                {dateHint}
                            </p>
                        </div>

                        {/* Owner filter */}
                        {owners.length > 0 && (
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="history-filter-owner"
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                                >
                                    <UserRound className="h-4 w-4 text-[#047857] dark:text-[#34D399]" />
                                    Owner
                                </label>
                                <select
                                    id="history-filter-owner"
                                    value={draft.owner}
                                    onChange={(e) =>
                                        setDraft((prev) => ({
                                            ...prev,
                                            owner: e.target.value,
                                        }))
                                    }
                                    className="select h-11 min-h-11 w-full rounded-xl border-[#E2E8F0] bg-white text-sm text-[#0F172A] cursor-pointer focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/15 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F1F5F9]"
                                >
                                    <option value="">All Owners</option>
                                    {owners.map((ownerName) => (
                                        <option key={ownerName} value={ownerName}>
                                            {ownerName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Favorites only */}
                        <label className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-all hover:border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1220] dark:hover:border-[#475569]">
                            <div className="flex min-w-0 items-center gap-3">
                                <Heart
                                    size={18}
                                    className="shrink-0 text-[#64748B] dark:text-[#94A3B8]"
                                />
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                        Favorites only
                                    </p>
                                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                        Show routes to favorite places
                                    </p>
                                </div>
                            </div>

                            <div className="relative shrink-0">
                                <input
                                    type="checkbox"
                                    checked={draft.favoritesOnly}
                                    onChange={(e) =>
                                        setDraft((prev) => ({
                                            ...prev,
                                            favoritesOnly: e.target.checked,
                                        }))
                                    }
                                    className="sr-only peer"
                                />
                                <div className="relative h-6 w-11 rounded-full bg-[#CBD5E1] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:content-[''] peer-checked:bg-[#10B981] peer-checked:after:translate-x-5 dark:bg-[#334155]" />
                            </div>
                        </label>

                        {/* Sort order */}
                        <div className="space-y-1.5">
                            <span className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                <ArrowDownUp className="h-4 w-4 text-[#047857] dark:text-[#34D399]" />
                                Sort by time
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { id: "newest", label: "Newest first" },
                                    { id: "oldest", label: "Oldest first" },
                                ].map(({ id, label }) => {
                                    const active = draft.sort === id;
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() =>
                                                setDraft((prev) => ({
                                                    ...prev,
                                                    sort: id,
                                                }))
                                            }
                                            className={`h-10 cursor-pointer rounded-xl border text-xs font-medium transition-colors ${
                                                active
                                                    ? "border-[#10B981] bg-[#ECFDF5] font-semibold text-[#047857] dark:border-[#34D399]/60 dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                                                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#CBD5E1]"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-6 grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="h-11 cursor-pointer rounded-xl border border-[#E2E8F0] bg-white text-sm font-medium text-[#0F172A] transition-all hover:bg-[#F8FAFC] active:scale-[0.98] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F1F5F9] dark:hover:bg-[#1E293B]"
                            >
                                Reset
                            </button>
                            <button
                                type="submit"
                                className="h-11 cursor-pointer rounded-xl bg-[#047857] text-sm font-semibold text-white transition-all hover:bg-[#065F46] active:scale-[0.98] dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7]"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </form>
                </div>

                <form method="dialog" className="modal-backdrop bg-[#0B1220]/35 backdrop-blur-[1px]">
                    <button>close</button>
                </form>
            </dialog>

            <button
                onClick={handleOpen}
                type="button"
                className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-all active:scale-[0.98] sm:px-4 ${
                    activeFilterCount > 0
                        ? "border-[#10B981] bg-[#ECFDF5] text-[#047857] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                        : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#10B981] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9]"
                }`}
            >
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#047857] px-1.5 text-xs font-semibold tabular-nums text-white dark:bg-[#34D399] dark:text-[#0B1220]">
                        {activeFilterCount}
                    </span>
                )}
            </button>
        </>
    );
};

export default RouteHistoryFilter;
