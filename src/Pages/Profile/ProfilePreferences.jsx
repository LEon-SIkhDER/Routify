import { SlidersHorizontal } from 'lucide-react';
import React, { useContext, useRef } from 'react';
import AuthContext from '../../Context/AuthContext';
import axiosInstance from '../../utils/axiosInstance';
import toast from 'react-hot-toast';
import RouteHistoryModal from './RouteHistoryModal';

const ALLOWED_PAGINATION_LIMITS = [20, 30, 50, 100];

const ProfilePreferences = () => {
    const { user, selectedTheme, setTheme, settings, setSettings, paginationLimit, setPaginationLimit } = useContext(AuthContext)


    const timerRef = useRef(null);
    const favoriteTimerRef = useRef(null);
    const paginationTimerRef = useRef(null);
    const trackHistoryTimerRef = useRef(null);
    const routeHistoryModalRef = useRef(null);

    const handleThemeChange = (e) => {
        const nextTheme = e.target.value
        setTheme(nextTheme); // 1. Instant UI + localStorage update
        // 2. Wait 600ms so rapid clicks (Dark -> Light -> System) only send 1 request
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            if (!user?.email) return;
            axiosInstance.patch(`/user/settings?email=${user.email}`, { theme: nextTheme })
        }, 600);
    };

    const handleFavoriteChange = (e) => {
        const nextFavorite = e.target.checked;
        const prevFavorite = Boolean(settings?.isFavorite);
        setSettings((prev) => ({ ...prev, isFavorite: nextFavorite }));

        clearTimeout(favoriteTimerRef.current);
        favoriteTimerRef.current = setTimeout(async () => {
            if (!user?.email) return;
            try {
                await axiosInstance.patch(`/user/settings?email=${user.email}`, { isFavorite: nextFavorite });
            } catch (error) {
                setSettings((prev) => ({ ...prev, isFavorite: prevFavorite }));
                toast.error(error?.response?.data?.message || error.message || "Failed to update preference");
            }
        }, 600);
    };

    const handlePaginationLimitChange = (e) => {
        const nextLimit = Number(e.target.value);
        if (!ALLOWED_PAGINATION_LIMITS.includes(nextLimit)) return;
        const prevLimit = paginationLimit;
        setPaginationLimit(nextLimit);
        setSettings((prev) => ({ ...prev, paginationLimit: nextLimit }));

        clearTimeout(paginationTimerRef.current);
        paginationTimerRef.current = setTimeout(async () => {
            if (!user?.email) return;
            try {
                await axiosInstance.patch(`/user/settings?email=${user.email}`, { paginationLimit: nextLimit });
            } catch (error) {
                setPaginationLimit(prevLimit);
                setSettings((prev) => ({ ...prev, paginationLimit: prevLimit }));
                toast.error(error?.response?.data?.message || error.message || "Failed to update pagination limit");
            }
        }, 600);
    };

    const updateTrackHistory = (nextTrackHistory) => {
        const prevTrackHistory = Boolean(settings?.trackHistory);
        setSettings((prev) => ({ ...prev, trackHistory: nextTrackHistory }));

        clearTimeout(trackHistoryTimerRef.current);
        trackHistoryTimerRef.current = setTimeout(async () => {
            if (!user?.email) return;
            try {
                await axiosInstance.patch(`/user/settings?email=${encodeURIComponent(user.email)}`, {
                    trackHistory: nextTrackHistory,
                });
            } catch (error) {
                setSettings((prev) => ({ ...prev, trackHistory: prevTrackHistory }));
                toast.error(error?.response?.data?.message || error.message || "Failed to update preference");
            }
        }, 600);
    };

    const handleTrackHistoryChange = (e) => {
        const nextTrackHistory = e.target.checked;
        if (nextTrackHistory) {
            routeHistoryModalRef.current?.showModal();
            return;
        }
        updateTrackHistory(false);
    };



    return (
        <section className="mt-6">
            <div className="mb-2 px-1 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" strokeWidth={2.25} />
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Preferences
                </h2>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111C2E]/90 px-5 py-1.5 shadow-sm">
                <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                {/* Theme */}
                <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        Theme
                    </span>
                    <div
                        role="radiogroup"
                        aria-label="Theme preference"
                        className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] p-0.5 text-xs"
                    >
                        <label className="cursor-pointer">
                            <input
                                onChange={handleThemeChange}
                                type="radio"
                                name="profile-theme"
                                value="dark"

                                checked={selectedTheme === "dark"}
                                className="sr-only peer"
                            />
                            <span className="block rounded-md px-2.5 py-1 text-[#64748B] dark:text-[#94A3B8] peer-checked:bg-[#34D399] peer-checked:text-[#0B1220] peer-checked:font-semibold transition-colors">
                                Dark
                            </span>
                        </label>
                        <label className="cursor-pointer">
                            <input
                                onChange={handleThemeChange}
                                type="radio"
                                name="profile-theme"
                                value="light"
                                checked={selectedTheme === "light"}
                                className="sr-only peer"
                            />
                            <span className="block rounded-md px-2.5 py-1 text-[#64748B] dark:text-[#94A3B8] peer-checked:bg-[#34D399] peer-checked:text-[#0B1220] peer-checked:font-semibold transition-colors">
                                Light
                            </span>
                        </label>
                        <label className="cursor-pointer">
                            <input
                                onChange={handleThemeChange}
                                type="radio"
                                name="profile-theme"
                                value="system"
                                checked={selectedTheme === "system"}
                                className="sr-only peer"
                            />
                            <span className="block rounded-md px-2.5 py-1 text-[#64748B] dark:text-[#94A3B8] peer-checked:bg-[#34D399] peer-checked:text-[#0B1220] peer-checked:font-semibold transition-colors">
                                System
                            </span>
                        </label>
                    </div>
                </div>

                {/* Favorites First */}
                <label className="flex items-center justify-between gap-3 py-3 cursor-pointer">
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                            Favorites First
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            Pin favorites to top
                        </p>
                    </div>
                    <div className="relative shrink-0">
                        <input
                            type="checkbox"
                            name="favoritesFirst"
                            checked={Boolean(settings?.isFavorite)}
                            onChange={handleFavoriteChange}
                            className="sr-only peer"
                        />
                        <div className="relative w-11 h-6 rounded-full bg-[#CBD5E1] dark:bg-[#334155] peer-checked:bg-[#10B981] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                    </div>
                </label>

                {/* Default Maps */}
                {/* <div className="flex items-center justify-between gap-3 py-3">
                    <label
                        htmlFor="profile-default-maps"
                        className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                    >
                        Default Maps
                    </label>
                    <select
                        id="profile-default-maps"
                        name="defaultMaps"
                        defaultValue="Google Maps"
                        className="select select-sm h-9 min-h-9 w-36 rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] text-xs text-[#0F172A] dark:text-[#F1F5F9] cursor-pointer focus:outline-none focus:border-[#10B981]"
                    >
                        <option value="Google Maps">Google Maps</option>
                        <option value="Apple Maps">Apple Maps</option>
                        <option value="Waze">Waze</option>
                    </select>
                </div> */}

                {/* Pagination Limit */}
                <div className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                        <label
                            htmlFor="profile-pagination-limit"
                            className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                        >
                            Pagination Limit
                        </label>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            Higher limits may affect performance
                        </p>
                    </div>
                    <select
                        id="profile-pagination-limit"
                        name="paginationLimit"
                        value={paginationLimit}
                        onChange={handlePaginationLimitChange}
                        className={`select select-sm h-9 min-h-9 w-36 shrink-0 rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] text-xs cursor-pointer focus:outline-none focus:border-[#10B981] ${
                            paginationLimit === 100
                                ? "text-red-600 dark:text-red-400 font-semibold"
                                : "text-[#0F172A] dark:text-[#F1F5F9]"
                        }`}
                    >
                        <option value="20" className="text-[#0F172A] dark:text-[#F1F5F9] font-normal">20</option>
                        <option value="30" className="text-[#0F172A] dark:text-[#F1F5F9] font-normal">30</option>
                        <option value="50" className="text-[#0F172A] dark:text-[#F1F5F9] font-normal">50</option>
                        <option value="100" className="text-red-600 dark:text-red-400 font-semibold">
                            100
                        </option>
                    </select>
                </div>

                {/* Track Route History */}
                <label className="flex items-center justify-between gap-3 py-3 cursor-pointer">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                Track Route History
                            </p>
                            <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#B45309] dark:border-[#92400E]/60 dark:bg-[#78350F]/30 dark:text-[#FCD34D]">
                                Beta
                            </span>
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            Save places when you tap Route
                        </p>
                    </div>
                    <div className="relative shrink-0">
                        <input
                            type="checkbox"
                            name="trackHistory"
                            checked={Boolean(settings?.trackHistory)}
                            onChange={handleTrackHistoryChange}
                            className="sr-only peer"
                        />
                        <div className="relative w-11 h-6 rounded-full bg-[#CBD5E1] dark:bg-[#334155] peer-checked:bg-[#10B981] peer-focus-visible:ring-2 peer-focus-visible:ring-[#10B981] peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-[#111C2E] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                    </div>
                </label>

                {/* Notifications */}
                {/* <label className="flex items-center justify-between gap-3 pt-3 cursor-pointer">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                Notifications
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                Saved place alerts
                            </p>
                        </div>
                        <div className="relative shrink-0">
                            <input
                                type="checkbox"
                                name="notifications"
                                defaultChecked
                                className="sr-only peer"
                            />
                            <div className="relative w-11 h-6 rounded-full bg-[#CBD5E1] dark:bg-[#334155] peer-checked:bg-[#10B981] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
                        </div>
                    </label> */}
                </div>
            </div>

            <RouteHistoryModal
                dialogRef={routeHistoryModalRef}
                onConfirm={() => updateTrackHistory(true)}
            />
        </section>
    );
};

export default ProfilePreferences;