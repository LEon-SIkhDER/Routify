import { useContext, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format, isToday, isValid, isYesterday } from "date-fns";
import { AlertCircle, ArrowUpRight, Clock, History, Navigation, RefreshCw } from "lucide-react";
import { Link } from "react-router";
import Skeleton from "react-loading-skeleton";

import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import PlaceThumbnail from "../../Components/PlaceThumbnail/PlaceThumbnail";

const formatRouteTime = (value) => {
    if (!value) return { time: "—", day: "", full: "" };
    const date = new Date(value);
    if (!isValid(date)) return { time: "—", day: "", full: "" };

    const day = isToday(date)
        ? "Today"
        : isYesterday(date)
            ? "Yesterday"
            : format(date, "MMM d");

    return {
        time: format(date, "h:mm a"),
        day,
        full: format(date, "MMM d, yyyy 'at' h:mm a"),
    };
};

const RouteHistory = () => {
    const { user, userLoading, settings } = useContext(AuthContext);
    const queryClient = useQueryClient();

    const {
        data,
        isLoading,
        isError,
        error,
        isFetching,
        refetch,
    } = useQuery({
        queryKey: ["history", "home", user?.email],
        enabled: !userLoading && Boolean(user?.email) && Boolean(settings?.trackHistory),
        retry: 1,
        queryFn: async () => {
            const { data: response } = await axiosInstance.get(
                `/history?email=${encodeURIComponent(user.email)}&skip=0&limit=5`
            );
            return response;
        },
    });

    const { visibleRoutes, hasTodaysRoutes } = useMemo(() => {
        const entries = (Array.isArray(data?.result) ? data.result : []).filter(
            (entry) => entry?._id && entry?.location
        );

        const todays = entries.filter((entry) => {
            const date = new Date(entry.createdAt);
            return isValid(date) && isToday(date);
        });

        if (todays.length > 0) {
            return {
                visibleRoutes: todays.slice(0, 5),
                hasTodaysRoutes: true,
            };
        }

        return {
            visibleRoutes: entries.slice(0, 3),
            hasTodaysRoutes: false,
        };
    }, [data]);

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

    const subtitleText = isLoading
        ? "Loading recent routes..."
        : isError
            ? "Could not load route history."
            : visibleRoutes.length === 0
                ? "Places you route to will appear here."
                : hasTodaysRoutes
                    ? "Your latest routes from today."
                    : `No routes today — showing your last ${visibleRoutes.length === 1 ? "route" : `${visibleRoutes.length} routes`}.`;

    return (
        <section
            aria-labelledby="route-history-heading"
            className="mt-7 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-[#1E293B] dark:bg-[#111C2E]"
        >
            <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3.5 dark:border-[#1E293B] sm:px-5 sm:py-4">
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                    >
                        <History size={18} strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <h2
                                id="route-history-heading"
                                className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] sm:text-base"
                            >
                                Route History
                            </h2>
                            {!isLoading && !isError && visibleRoutes.length > 0 && (
                                <span
                                    className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                                        hasTodaysRoutes
                                            ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#94A3B8]"
                                    }`}
                                >
                                    {hasTodaysRoutes ? `Today · ${visibleRoutes.length}` : `Last ${visibleRoutes.length}`}
                                </span>
                            )}
                        </div>
                        <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                            {subtitleText}
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <Link
                        to="/history"
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#047857] transition-colors duration-150 hover:border-[#A7F3D0] hover:bg-[#ECFDF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] active:scale-[0.98] motion-reduce:transition-none dark:border-[#263449] dark:bg-[#0B1220] dark:text-[#34D399] dark:hover:border-[#065F46] dark:hover:bg-[#064E3B]/30"
                    >
                        <span>View all</span>
                        <ArrowUpRight aria-hidden="true" size={14} />
                    </Link>
                </div>
            </div>

            {isError ? (
                <div role="alert" className="flex flex-col items-center justify-center px-6 py-10 text-center">
                    <span
                        aria-hidden="true"
                        className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] dark:border-[#9F1239]/50 dark:bg-[#881337]/25 dark:text-[#FB7185]"
                    >
                        <AlertCircle size={20} />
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
                        className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#047857] px-4 text-xs font-semibold text-white transition-[transform,colors] duration-150 hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7]"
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
                            {[0, 1, 2].map((index) => (
                                <tr key={index}>
                                    <td className="py-3 pl-4 pr-2 sm:pl-5">
                                        <div className="flex items-center gap-2.5">
                                            <Skeleton width={36} height={36} borderRadius={12} />
                                            <div className="space-y-1">
                                                <Skeleton width={120} height={14} borderRadius={6} />
                                                <Skeleton width={84} height={11} borderRadius={5} />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden px-3 py-3 sm:table-cell">
                                        <Skeleton width={68} height={22} borderRadius={999} />
                                    </td>
                                    <td className="px-3 py-3">
                                        <div className="space-y-1">
                                            <Skeleton width={56} height={13} borderRadius={5} />
                                            <Skeleton width={40} height={11} borderRadius={5} />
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
            ) : visibleRoutes.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                    <span
                        aria-hidden="true"
                        className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/40 dark:text-[#34D399]"
                    >
                        <Navigation size={19} />
                    </span>
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        No route history yet
                    </p>
                    <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                        Tap Route on any saved place in Places to keep track of where you navigate.
                    </p>
                    <Link
                        to="/location"
                        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#047857] px-4 text-xs font-semibold text-white transition-[transform,colors] duration-150 hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7]"
                    >
                        Browse Places
                    </Link>
                </div>
            ) : (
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
                            {visibleRoutes.map((entry) => {
                                const { location } = entry;
                                const { time, day, full } = formatRouteTime(entry.createdAt);
                                const routeHref = location.destinationUrl || location.mapUrl;
                                const secondaryInfo = location.description || location.coordinates;

                                return (
                                    <tr
                                        key={entry._id}
                                        className="transition-colors hover:bg-[#F8FAFC]/80 dark:hover:bg-[#162338]/60"
                                    >
                                        <td className="max-w-[180px] py-3 pl-4 pr-2 sm:max-w-[280px] sm:pl-5">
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
            )}
        </section>
    );
};

export default RouteHistory;
