import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { endOfDay, format, isToday, isValid, isYesterday, startOfDay } from "date-fns";
import {
    AlertCircle,
    ArrowLeft,
    Check,
    CheckSquare,
    ChevronLeft,
    ChevronRight,
    Clock,
    History,
    Navigation,
    RefreshCw,
    Search,
    Trash2,
    X,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import Skeleton from "react-loading-skeleton";
import toast from "react-hot-toast";

import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import useOwners from "../../Hooks/useOwners";
import PlaceThumbnail from "../../Components/PlaceThumbnail/PlaceThumbnail";
import NoResultFound from "../../Components/NoResultFound/NoResultFound";
import RouteHistoryFilter from "./RouteHistoryFilter";
import RouteHistoryDeleteModal from "./RouteHistoryDeleteModal";

const DEFAULT_FILTERS = {
    fromDate: "",
    toDate: "",
    owner: "",
    favoritesOnly: false,
    sort: "newest",
};

const formatDateFilterLabel = (fromDate, toDate) => {
    const start = fromDate ? new Date(`${fromDate}T00:00:00`) : null;
    const end = toDate ? new Date(`${toDate}T00:00:00`) : null;
    const validStart = start && isValid(start) ? start : null;
    const validEnd = end && isValid(end) ? end : null;

    if (validStart && (!validEnd || fromDate === toDate)) {
        if (isToday(validStart)) return "Today";
        if (isYesterday(validStart)) return "Yesterday";
        return format(validStart, "MMM d, yyyy");
    }

    if (validStart && validEnd) {
        return `${format(validStart, "MMM d, yyyy")} – ${format(validEnd, "MMM d, yyyy")}`;
    }

    if (validEnd) {
        return `Up to ${format(validEnd, "MMM d, yyyy")}`;
    }

    return "";
};

const formatRouteTime = (value) => {
    if (!value) return { time: "—", day: "", full: "" };
    const date = new Date(value);
    if (!isValid(date)) return { time: "—", day: "", full: "" };

    const currentYear = new Date().getFullYear();
    const day = isToday(date)
        ? "Today"
        : isYesterday(date)
            ? "Yesterday"
            : date.getFullYear() === currentYear
                ? format(date, "MMM d")
                : format(date, "MMM d, yyyy");

    return {
        time: format(date, "h:mm a"),
        day,
        full: format(date, "MMM d, yyyy 'at' h:mm a"),
    };
};

const getDateRangeBounds = ({ fromDate, toDate }) => {
    let start = fromDate ? new Date(`${fromDate}T00:00:00`) : null;
    let end = toDate ? new Date(`${toDate}T23:59:59.999`) : null;

    if (start && !isValid(start)) start = null;
    if (end && !isValid(end)) end = null;

    // If only From is selected, filter exclusively for that single day
    if (start && !end) {
        return {
            from: startOfDay(start).toISOString(),
            to: endOfDay(start).toISOString(),
        };
    }

    if (start && end && start > end) {
        const temp = start;
        start = startOfDay(end);
        end = endOfDay(temp);
    }

    return {
        from: start ? startOfDay(start).toISOString() : "",
        to: end ? endOfDay(end).toISOString() : "",
    };
};

const getPageItems = (currentPage, totalPages) => {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) pages.push("ellipsis-start");
    for (let p = start; p <= end; p += 1) pages.push(p);
    if (end < totalPages - 1) pages.push("ellipsis-end");
    pages.push(totalPages);

    return pages;
};

const RouteHistory = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { user, userLoading, settings, paginationLimit: limit = 20 } = useContext(AuthContext);
    const { owners } = useOwners();

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState(DEFAULT_FILTERS);
    const [currentPage, setCurrentPage] = useState(1);

    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);

    const searchTimerRef = useRef(null);
    const filterModalRef = useRef(null);
    const deleteModalRef = useRef(null);
    const pressTimerRef = useRef(null);
    const pressOriginRef = useRef({ x: 0, y: 0 });
    const suppressRowClickRef = useRef(false);

    useEffect(() => {
        return () => {
            clearTimeout(searchTimerRef.current);
            clearTimeout(pressTimerRef.current);
        };
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [limit]);

    const { from, to } = useMemo(() => getDateRangeBounds(filters), [filters]);
    const skip = (currentPage - 1) * limit;

    const {
        data,
        isLoading,
        isError,
        error,
        isFetching,
        refetch,
    } = useQuery({
        queryKey: [
            "history",
            "list",
            user?.email,
            currentPage,
            limit,
            search,
            filters.fromDate,
            filters.toDate,
            filters.owner,
            filters.favoritesOnly,
            filters.sort,
        ],
        enabled: !userLoading && Boolean(user?.email),
        retry: 1,
        queryFn: async () => {
            const params = {
                email: user.email,
                skip,
                limit,
                sort: filters.sort,
            };
            if (search.trim()) params.search = search.trim();
            if (filters.owner) params.owner = filters.owner;
            if (filters.favoritesOnly) params.favoritesOnly = "true";
            if (from) params.from = from;
            if (to) params.to = to;

            const { data: response } = await axiosInstance.get("/history", { params });
            return response;
        },
    });

    const entries = useMemo(
        () =>
            (Array.isArray(data?.result) ? data.result : []).filter(
                (entry) => entry?._id && entry?.location
            ),
        [data]
    );

    const totalCount = data?.totalCount || 0;
    const totalPages = Math.ceil(totalCount / limit);

    useEffect(() => {
        if (!isLoading && totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [isLoading, totalPages, currentPage]);

    // Drop any selected IDs that are no longer on the current page
    useEffect(() => {
        const currentIds = new Set(entries.map((entry) => entry._id));
        setSelectedIds((prev) => {
            const filtered = prev.filter((id) => currentIds.has(id));
            return filtered.length === prev.length ? prev : filtered;
        });
    }, [entries]);

    const hasDateFilter = Boolean(filters.fromDate || filters.toDate);
    const activeFilterCount =
        (hasDateFilter ? 1 : 0) +
        (filters.owner ? 1 : 0) +
        (filters.favoritesOnly ? 1 : 0) +
        (filters.sort !== "newest" ? 1 : 0);

    const hasActiveQuery = Boolean(search.trim()) || activeFilterCount > 0;

    const deleteMutation = useMutation({
        mutationFn: async (idsToDelete) => {
            const { data: result } = await axiosInstance.delete("/history", {
                data: {
                    ids: idsToDelete,
                    email: user.email,
                },
            });
            return result;
        },
        onSuccess: (result) => {
            const count = result?.deletedCount || selectedIds.length;
            toast.success(`Deleted ${count} route ${count === 1 ? "entry" : "entries"}`);
            deleteModalRef.current?.close();
            setSelectedIds([]);
            setSelectionMode(false);
            queryClient.invalidateQueries({ queryKey: ["history"] });
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || err.message || "Failed to delete history");
        },
    });

    const handleBack = () => {
        if (window.history.state?.idx > 0) {
            navigate(-1);
        } else {
            navigate("/");
        }
    };

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchInput(value);
        clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
            setSearch(value);
            setCurrentPage(1);
        }, 300);
    };

    const handleClearSearch = () => {
        clearTimeout(searchTimerRef.current);
        setSearchInput("");
        setSearch("");
        setCurrentPage(1);
    };

    const handleApplyFilters = (nextFilters) => {
        setFilters(nextFilters);
        setCurrentPage(1);
        setSelectedIds([]);
    };

    const handleResetFilters = () => {
        setFilters(DEFAULT_FILTERS);
        setCurrentPage(1);
        setSelectedIds([]);
    };

    const handleClearAll = () => {
        clearTimeout(searchTimerRef.current);
        setSearchInput("");
        setSearch("");
        setFilters(DEFAULT_FILTERS);
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        setCurrentPage(page);
        setSelectedIds([]);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const toggleSelectId = useCallback((id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }, []);

    const handleSelectAllPage = useCallback(() => {
        setSelectedIds(entries.map((entry) => entry._id));
    }, [entries]);

    const handleClearSelection = useCallback(() => {
        setSelectedIds([]);
    }, []);

    const handleToggleSelectionMode = () => {
        if (selectionMode) {
            setSelectionMode(false);
            setSelectedIds([]);
        } else {
            setSelectionMode(true);
        }
    };

    const handleRowPointerDown = (e, entryId) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target.closest("a, button, input, label")) return;

        clearTimeout(pressTimerRef.current);
        pressOriginRef.current = { x: e.clientX, y: e.clientY };

        pressTimerRef.current = setTimeout(() => {
            suppressRowClickRef.current = true;
            setSelectedIds((prev) =>
                selectionMode
                    ? prev.includes(entryId)
                        ? prev
                        : [...prev, entryId]
                    : [entryId]
            );
            deleteModalRef.current?.showModal();
        }, 450);
    };

    const handleRowPointerMove = (e) => {
        if (!pressTimerRef.current) return;
        const dx = Math.abs(e.clientX - pressOriginRef.current.x);
        const dy = Math.abs(e.clientY - pressOriginRef.current.y);
        if (dx > 8 || dy > 8) {
            clearTimeout(pressTimerRef.current);
            pressTimerRef.current = null;
        }
    };

    const cancelLongPress = () => {
        clearTimeout(pressTimerRef.current);
        pressTimerRef.current = null;
    };

    const handleRowClick = (e, entryId) => {
        if (suppressRowClickRef.current) {
            suppressRowClickRef.current = false;
            return;
        }
        if (!selectionMode) return;
        if (e.target.closest("a, button, input, label")) return;
        toggleSelectId(entryId);
    };

    const handleRouteAgain = (locationId) => {
        if (!settings?.trackHistory || !user?.email || !locationId) return;
        const baseApi = import.meta.env.VITE_BASE_API;
        if (!baseApi) return;

        fetch(`${baseApi.replace(/\/$/, "")}/history`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            keepalive: true,
            body: JSON.stringify({
                email: user.email,
                locationId,
            }),
        })
            .then((res) => {
                if (res.ok) {
                    queryClient.invalidateQueries({ queryKey: ["history"] });
                }
            })
            .catch(() => {});
    };

    const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
    const selectedEntries = useMemo(
        () => entries.filter((entry) => selectedSet.has(entry._id)),
        [entries, selectedSet]
    );
    const pageItems = useMemo(() => getPageItems(currentPage, totalPages), [currentPage, totalPages]);

    const rangeStart = totalCount === 0 ? 0 : skip + 1;
    const rangeEnd = Math.min(skip + entries.length, totalCount);

    return (
        <div className="relative isolate min-h-dvh bg-[#F8FAFC] text-[#0F172A] transition-colors dark:bg-[#0B1220] dark:text-[#F1F5F9]">
            <main className="mx-auto w-full max-w-7xl px-2 pb-28 pt-5 sm:px-6">
                {/* Soft emerald glow */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_65%)]"
                />

                {/* Top Header with Back Button */}
                <header className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <button
                            type="button"
                            onClick={handleBack}
                            aria-label="Go back"
                            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-xs transition-colors hover:border-[#10B981] hover:text-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] active:scale-[0.97] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] dark:hover:border-[#34D399] dark:hover:text-[#34D399] sm:h-11 sm:w-11"
                        >
                            <ArrowLeft size={18} strokeWidth={2.2} />
                        </button>

                        <span
                            aria-hidden="true"
                            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399] sm:inline-flex"
                        >
                            <History className="h-5 w-5" strokeWidth={2} />
                        </span>

                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h1 className="truncate text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] sm:text-2xl">
                                    Route History
                                </h1>
                                {!isLoading && totalCount > 0 && (
                                    <span className="inline-flex shrink-0 items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]">
                                        {totalCount}
                                    </span>
                                )}
                            </div>
                            <p className="mt-0.5 hidden text-sm text-[#64748B] dark:text-[#94A3B8] sm:block">
                                Tap and hold any entry to delete one or multiple routes.
                            </p>
                        </div>
                    </div>

                    {!isLoading && entries.length > 0 && (
                        <button
                            type="button"
                            onClick={handleToggleSelectionMode}
                            className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors active:scale-[0.98] sm:px-3.5 ${
                                selectionMode
                                    ? "border-[#FDA4AF] bg-[#FFF1F2] text-[#E11D48] dark:border-[#9F1239]/60 dark:bg-[#881337]/30 dark:text-[#FB7185]"
                                    : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#10B981] hover:text-[#047857] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] dark:hover:border-[#34D399] dark:hover:text-[#34D399]"
                            }`}
                        >
                            {selectionMode ? (
                                <>
                                    <X size={14} strokeWidth={2.2} />
                                    <span>Cancel</span>
                                </>
                            ) : (
                                <>
                                    <CheckSquare size={14} strokeWidth={2.1} />
                                    <span>Select</span>
                                </>
                            )}
                        </button>
                    )}
                </header>

                {/* Search & Filter bar */}
                <div className="mt-5 flex items-center gap-2">
                    <div className="relative w-full">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8]"
                        />
                        <input
                            value={searchInput}
                            onChange={handleSearchChange}
                            type="text"
                            placeholder="Search by place name..."
                            aria-label="Search route history by place name"
                            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-10 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15 dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] dark:placeholder:text-[#64748B]"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <RouteHistoryFilter
                        modalRef={filterModalRef}
                        filters={filters}
                        owners={owners}
                        onApply={handleApplyFilters}
                        onReset={handleResetFilters}
                        activeFilterCount={activeFilterCount}
                    />
                </div>

                {/* Active filter chips */}
                {activeFilterCount > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {hasDateFilter && (
                            <button
                                type="button"
                                onClick={() =>
                                    handleApplyFilters({
                                        ...filters,
                                        fromDate: "",
                                        toDate: "",
                                    })
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/40 dark:text-[#34D399]"
                            >
                                <span>{formatDateFilterLabel(filters.fromDate, filters.toDate)}</span>
                                <X size={12} />
                            </button>
                        )}
                        {filters.owner && (
                            <button
                                type="button"
                                onClick={() => handleApplyFilters({ ...filters, owner: "" })}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/40 dark:text-[#34D399]"
                            >
                                <span>Owner: {filters.owner}</span>
                                <X size={12} />
                            </button>
                        )}
                        {filters.favoritesOnly && (
                            <button
                                type="button"
                                onClick={() => handleApplyFilters({ ...filters, favoritesOnly: false })}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/40 dark:text-[#34D399]"
                            >
                                <span>Favorites only</span>
                                <X size={12} />
                            </button>
                        )}
                        {filters.sort !== "newest" && (
                            <button
                                type="button"
                                onClick={() => handleApplyFilters({ ...filters, sort: "newest" })}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/40 dark:text-[#34D399]"
                            >
                                <span>Oldest first</span>
                                <X size={12} />
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="cursor-pointer px-2 py-1 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
                        >
                            Clear all
                        </button>
                    </div>
                )}

                {/* History Table Card */}
                <section
                    aria-label="All route history"
                    className="mt-5 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-[#1E293B] dark:bg-[#111C2E]"
                >
                    {isError ? (
                        <div role="alert" className="flex flex-col items-center justify-center px-6 py-12 text-center">
                            <span
                                aria-hidden="true"
                                className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] dark:border-[#9F1239]/50 dark:bg-[#881337]/25 dark:text-[#FB7185]"
                            >
                                <AlertCircle size={22} />
                            </span>
                            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                Could not load route history
                            </p>
                            {error?.message && (
                                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                                    {error.message}
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={() => refetch()}
                                disabled={isFetching}
                                className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#047857] px-4 text-xs font-semibold text-white transition-[transform,colors] duration-150 hover:bg-[#065F46] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7]"
                            >
                                <RefreshCw
                                    aria-hidden="true"
                                    size={14}
                                    className={isFetching ? "animate-spin motion-reduce:animate-none" : ""}
                                />
                                {isFetching ? "Retrying..." : "Try Again"}
                            </button>
                        </div>
                    ) : isLoading ? (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]/80 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1220]/50 dark:text-[#94A3B8]">
                                        <th scope="col" className="py-2.5 pl-4 pr-2 sm:pl-5">Place</th>
                                        <th scope="col" className="hidden px-3 py-2.5 sm:table-cell">Owner</th>
                                        <th scope="col" className="px-3 py-2.5">Time</th>
                                        <th scope="col" className="py-2.5 pl-2 pr-4 text-right sm:pr-5">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E8F0]/80 dark:divide-[#1E293B]">
                                    {[0, 1, 2, 3, 4].map((index) => (
                                        <tr key={index}>
                                            <td className="py-3 pl-4 pr-2 sm:pl-5">
                                                <div className="flex items-center gap-2.5">
                                                    <Skeleton width={36} height={36} borderRadius={12} />
                                                    <div className="space-y-1">
                                                        <Skeleton width={130} height={14} borderRadius={6} />
                                                        <Skeleton width={92} height={11} borderRadius={5} />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="hidden px-3 py-3 sm:table-cell">
                                                <Skeleton width={70} height={22} borderRadius={999} />
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="space-y-1">
                                                    <Skeleton width={56} height={13} borderRadius={5} />
                                                    <Skeleton width={46} height={11} borderRadius={5} />
                                                </div>
                                            </td>
                                            <td className="py-3 pl-2 pr-4 text-right sm:pr-5">
                                                <div className="inline-block">
                                                    <Skeleton width={68} height={32} borderRadius={12} />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : entries.length === 0 ? (
                        hasActiveQuery ? (
                            <div className="pb-6">
                                <NoResultFound
                                    title="No matching routes"
                                    description="We couldn't find any route history matching your search or filters."
                                />
                                <div className="flex justify-center">
                                    <button
                                        type="button"
                                        onClick={handleClearAll}
                                        className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#10B981] hover:text-[#047857] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F1F5F9] dark:hover:border-[#34D399] dark:hover:text-[#34D399]"
                                    >
                                        Clear search &amp; filters
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <span
                                    aria-hidden="true"
                                    className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/40 dark:text-[#34D399]"
                                >
                                    <Navigation size={20} />
                                </span>
                                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                    No route history yet
                                </p>
                                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                                    {settings?.trackHistory
                                        ? "Tap Route on any saved place in Places to keep track of your routes."
                                        : "Route history tracking is currently turned off in your Profile preferences."}
                                </p>
                                <Link
                                    to={settings?.trackHistory ? "/location" : "/profile"}
                                    className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#047857] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#065F46] dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7]"
                                >
                                    {settings?.trackHistory ? "Browse Places" : "Open Profile Preferences"}
                                </Link>
                            </div>
                        )
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left">
                                    <thead>
                                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]/80 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1220]/50 dark:text-[#94A3B8]">
                                            {selectionMode && (
                                                <th scope="col" className="w-10 py-2.5 pl-4 pr-1 sm:pl-5">
                                                    <span className="sr-only">Select</span>
                                                </th>
                                            )}
                                            <th
                                                scope="col"
                                                className={`py-2.5 pr-2 ${selectionMode ? "pl-2" : "pl-4 sm:pl-5"}`}
                                            >
                                                Place
                                            </th>
                                            <th scope="col" className="hidden px-3 py-2.5 sm:table-cell">Owner</th>
                                            <th scope="col" className="px-3 py-2.5">Time</th>
                                            <th scope="col" className="py-2.5 pl-2 pr-4 text-right sm:pr-5">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E2E8F0]/80 dark:divide-[#1E293B]">
                                        {entries.map((entry) => {
                                            const { location } = entry;
                                            const { time, day, full } = formatRouteTime(entry.createdAt);
                                            const routeHref = location.destinationUrl || location.mapUrl;
                                            const secondaryInfo = location.description || location.coordinates;
                                            const isSelected = selectedSet.has(entry._id);

                                            return (
                                                <tr
                                                    key={entry._id}
                                                    onPointerDown={(e) => handleRowPointerDown(e, entry._id)}
                                                    onPointerMove={handleRowPointerMove}
                                                    onPointerUp={cancelLongPress}
                                                    onPointerCancel={cancelLongPress}
                                                    onContextMenu={(e) => e.preventDefault()}
                                                    onClick={(e) => handleRowClick(e, entry._id)}
                                                    className={`select-none transition-colors ${
                                                        selectionMode ? "cursor-pointer" : ""
                                                    } ${
                                                        isSelected
                                                            ? "bg-[#FFF1F2]/60 dark:bg-[#881337]/15"
                                                            : "hover:bg-[#F8FAFC]/80 dark:hover:bg-[#162338]/60"
                                                    }`}
                                                >
                                                    {selectionMode && (
                                                        <td className="py-3 pl-4 pr-1 sm:pl-5">
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleSelectId(entry._id)}
                                                                aria-label={`Select ${location.locationName || "entry"}`}
                                                                aria-pressed={isSelected}
                                                                className={`inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                                                                    isSelected
                                                                        ? "border-[#E11D48] bg-[#E11D48] text-white dark:border-[#FB7185] dark:bg-[#FB7185] dark:text-[#0B1220]"
                                                                        : "border-[#CBD5E1] bg-white dark:border-[#475569] dark:bg-[#0B1220]"
                                                                }`}
                                                            >
                                                                {isSelected && <Check size={13} strokeWidth={3} />}
                                                            </button>
                                                        </td>
                                                    )}

                                                    <td
                                                        className={`max-w-[180px] py-3 pr-2 sm:max-w-[280px] ${
                                                            selectionMode ? "pl-2" : "pl-4 sm:pl-5"
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            <PlaceThumbnail location={location} />
                                                            <div className="min-w-0">
                                                                <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] sm:text-sm">
                                                                    {location.locationName || "Unnamed place"}
                                                                </p>
                                                                {(location.owner || secondaryInfo) && (
                                                                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                                                                        {location.owner && (
                                                                            <span className="inline-flex shrink-0 items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-px text-[10px] font-medium text-[#475569] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#CBD5E1] sm:hidden">
                                                                                {location.owner}
                                                                            </span>
                                                                        )}
                                                                        {secondaryInfo && (
                                                                            <span className="truncate">
                                                                                {secondaryInfo}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="hidden whitespace-nowrap px-3 py-3 sm:table-cell">
                                                        {location.owner ? (
                                                            <span className="inline-flex max-w-[140px] items-center truncate rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#334155] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#CBD5E1]">
                                                                {location.owner}
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs text-[#94A3B8] dark:text-[#64748B]">—</span>
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-3 py-3 tabular-nums" title={full}>
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <Clock
                                                                aria-hidden="true"
                                                                size={13}
                                                                className="hidden shrink-0 text-[#94A3B8] dark:text-[#64748B] sm:inline"
                                                            />
                                                            <div>
                                                                <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                                                    {time}
                                                                </p>
                                                                {day && (
                                                                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                                                                        {day}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="whitespace-nowrap py-3 pl-2 pr-4 text-right sm:pr-5">
                                                        {routeHref ? (
                                                            <a
                                                                href={routeHref}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                onClick={() => handleRouteAgain(location._id)}
                                                                className="inline-flex h-8 items-center justify-center gap-1 rounded-xl bg-linear-to-b from-[#10B981] to-[#047857] px-2.5 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_-4px_rgba(16,185,129,0.45)] transition-colors hover:from-[#059669] hover:to-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] active:scale-[0.98] dark:from-[#34D399] dark:to-[#10B981] dark:text-[#0B1220] dark:hover:from-[#6EE7B7] dark:hover:to-[#34D399]"
                                                            >
                                                                <Navigation aria-hidden="true" size={12} strokeWidth={2.25} />
                                                                <span>Route</span>
                                                            </a>
                                                        ) : (
                                                            <span className="text-xs text-[#94A3B8] dark:text-[#64748B]">—</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Table footer info */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-4 py-2.5 text-[11px] text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1220]/40 dark:text-[#94A3B8] sm:px-5">
                                <span className="tabular-nums">
                                    Showing {rangeStart}–{rangeEnd} of {totalCount} ({limit} per page)
                                </span>
                                <span className="sm:hidden">Tap &amp; hold a row to delete</span>
                            </div>
                        </>
                    )}
                </section>

                {/* Pagination */}
                {!isLoading && totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            aria-label="Previous page"
                            className="inline-flex h-11 w-12.5 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] transition-all hover:border-[#10B981] hover:text-[#047857] active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] dark:hover:text-[#34D399]"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>

                        {pageItems.map((item) => {
                            if (typeof item === "string") {
                                return (
                                    <span
                                        key={item}
                                        className="inline-flex h-11 min-w-8 items-center justify-center text-sm text-[#64748B] dark:text-[#94A3B8]"
                                    >
                                        …
                                    </span>
                                );
                            }
                            const isActive = currentPage === item;
                            return (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => handlePageChange(item)}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm transition-all active:scale-95 ${
                                        isActive
                                            ? "bg-linear-to-b from-[#34D399] to-[#10B981] font-semibold text-[#0b1220] shadow-sm"
                                            : "border border-[#E2E8F0] bg-white font-medium text-[#64748B] hover:border-[#10B981] hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#CBD5E1] dark:hover:text-[#F1F5F9]"
                                    }`}
                                >
                                    {item}
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            aria-label="Next page"
                            className="inline-flex h-11 w-12.5 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] transition-all hover:border-[#10B981] hover:text-[#047857] active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] dark:hover:text-[#34D399]"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                )}
            </main>

            {/* Selection floating action bar */}
            {selectionMode && entries.length > 0 && (
                <div className="fixed select-none inset-x-0 bottom-4 z-40 px-4 pb-[env(safe-area-inset-bottom)]">
                    <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md dark:border-[#334155] dark:bg-[#111C2E]/95">
                        <div className="flex items-center gap-3 text-xs">
                            <span className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                                {selectedIds.length} selected
                            </span>
                            <button
                                type="button"
                                onClick={
                                    selectedIds.length === entries.length
                                        ? handleClearSelection
                                        : handleSelectAllPage
                                }
                                className="cursor-pointer font-semibold text-[#047857] hover:underline dark:text-[#34D399]"
                            >
                                {selectedIds.length === entries.length ? "Clear" : "Select all"}
                            </button>
                        </div>

                        <button
                            type="button"
                            disabled={selectedIds.length === 0}
                            onClick={() => deleteModalRef.current?.showModal()}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E11D48] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#FB7185] dark:text-[#0B1220] dark:hover:bg-[#FDA4AF]"
                        >
                            <Trash2 size={14} />
                            <span>Delete ({selectedIds.length})</span>
                        </button>
                    </div>
                </div>
            )}

            <RouteHistoryDeleteModal
                modalRef={deleteModalRef}
                selectedEntries={selectedEntries}
                onClose={() => {
                    if (!selectionMode) {
                        setSelectedIds([]);
                    }
                }}
                onConfirmDelete={() => deleteMutation.mutate(selectedIds)}
                isDeleting={deleteMutation.isPending}
                formatRouteTime={formatRouteTime}
            />
        </div>
    );
};

export default RouteHistory;
