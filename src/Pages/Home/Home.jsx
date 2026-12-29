import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import L from "leaflet";
import { createRoot } from "react-dom/client";
import {
    AlertCircle,
    ArrowUpRight,
    Heart,
    Map as MapIcon,
    MapPin,
    Minus,
    Plus,
    RefreshCw,
    RotateCcw,
    Users,
} from "lucide-react";
import { Link } from "react-router";
import Skeleton from "react-loading-skeleton";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";

import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import AddMap from "../Location/AddLocation";
import LocationCard from "../Location/LocationCard";
import Logo from "../../Components/Logo/Logo";
import LocationIcon from "../../Components/LocationIcon/LocationIcon";
import RouteHistory from "./RouteHistory";

const createPinIcon = (extraClass = "") =>
    L.divIcon({
        className: `routify-map-pin ${extraClass}`.trim(),
        html: `<div class="routify-map-pin-inner">
        <svg viewBox="0 0 32 42" width="32" height="42" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M16 40C16 40 2 25.1 2 15.5C2 7.77 8.27 1.5 16 1.5C23.73 1.5 30 7.77 30 15.5C30 25.1 16 40 16 40Z" fill="var(--pin-body)" stroke="var(--pin-stroke)" stroke-width="2"/>
            <circle cx="16" cy="15.5" r="9.5" fill="var(--pin-icon-bg)" stroke="var(--pin-icon-ring)" stroke-width="1"/>
        </svg>
        <span class="routify-map-pin-symbol" aria-hidden="true"></span>
    </div>`,
        iconSize: [32, 42],
        iconAnchor: [16, 40],
        popupAnchor: [0, -38],
    });

const markerIcon = createPinIcon();
const homeMarkerIcon = createPinIcon("routify-map-pin-home");

const readHomeCache = (key) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : undefined;
    } catch {
        return undefined;
    }
};

const writeHomeCache = (key, data) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch {
        // ignore storage/quota errors
    }
};

const createPopupContent = (location) => {
    const wrapper = document.createElement("div");
    wrapper.className = "min-w-36 space-y-1.5";

    const title = document.createElement("p");
    title.className = "text-sm font-semibold text-[#0F172A] m-0";
    title.textContent = location.locationName || location.coordinates;
    wrapper.appendChild(title);

    if (location.isHome) {
        const homeSubtitle = document.createElement("p");
        homeSubtitle.className = "text-xs text-[#64748B] m-0";
        homeSubtitle.textContent = "Your Home Address";
        wrapper.appendChild(homeSubtitle);
    } else if (location.owner) {
        const owner = document.createElement("p");
        owner.className = "text-xs text-[#64748B] m-0";
        owner.textContent = location.owner;
        wrapper.appendChild(owner);
    }

    if (location.mapUrl) {
        const link = document.createElement("a");
        link.href = location.mapUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[#047857] hover:underline";
        link.textContent = "Open in Maps ↗";
        wrapper.appendChild(link);
    }

    return wrapper;
};

const focusMapView = (map, locations, { animate = false } = {}) => {
    const homeLocation = locations.find((location) => location.isHome);

    if (locations.length > 0) {
        const bounds = L.latLngBounds(locations.map(({ lat, lng }) => [lat, lng]));

        if (homeLocation) {
            const boundsZoom = map.getBoundsZoom(bounds, false, L.point(72, 72));
            const clampedZoom = Math.min(15, boundsZoom);
            const targetZoom = Number.isFinite(clampedZoom) ? clampedZoom : map.getZoom();
            map.setView([homeLocation.lat, homeLocation.lng], targetZoom, { animate });
            return;
        }

        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15, animate });
        return;
    }

    map.setView([23.8103, 90.4125], 13, { animate });
};

const LeafletMap = ({ locations }) => {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const markersLayerRef = useRef(null);
    const iconRootsRef = useRef([]);
    const [zoomLimits, setZoomLimits] = useState({ canZoomIn: true, canZoomOut: true });
    const initialHomeRef = useRef(locations.find((location) => location.isHome) || null);

    useEffect(() => {
        if (!containerRef.current) return;

        const initialCenter = initialHomeRef.current
            ? [initialHomeRef.current.lat, initialHomeRef.current.lng]
            : [23.8103, 90.4125];

        const map = L.map(containerRef.current, {
            center: initialCenter,
            zoom: 13,
            zoomSnap: 0,
            scrollWheelZoom: true,
            zoomControl: false,
        });
        map.attributionControl.setPrefix(false);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            // attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);

        const markersLayer = L.layerGroup().addTo(map);

        const syncZoomLimits = () => {
            const zoom = map.getZoom();
            const minZoom = map.getMinZoom();
            const maxZoom = map.getMaxZoom();
            setZoomLimits({
                canZoomIn: zoom < maxZoom,
                canZoomOut: zoom > minZoom,
            });
        };

        map.on("zoomend", syncZoomLimits);
        syncZoomLimits();

        mapRef.current = map;
        markersLayerRef.current = markersLayer;

        return () => {
            iconRootsRef.current.forEach((root) => root.unmount());
            iconRootsRef.current = [];
            map.off("zoomend", syncZoomLimits);
            map.remove();
            mapRef.current = null;
            markersLayerRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const markersLayer = markersLayerRef.current;
        if (!map || !markersLayer) return;

        iconRootsRef.current.forEach((root) => root.unmount());
        iconRootsRef.current = [];
        markersLayer.clearLayers();
        const nextRoots = [];

        locations.forEach((location) => {
            const marker = L.marker([location.lat, location.lng], {
                icon: location.isHome ? homeMarkerIcon : markerIcon,
                zIndexOffset: location.isHome ? 500 : 0,
            });
            if (location.locationName) {
                marker.bindTooltip(location.locationName, {
                    direction: "top",
                    offset: [0, -38],
                });
            }
            marker.bindPopup(createPopupContent(location));
            marker.addTo(markersLayer);
            const iconContainer = marker.getElement()?.querySelector(".routify-map-pin-symbol");
            if (iconContainer) {
                const iconRoot = createRoot(iconContainer);
                iconRoot.render(<LocationIcon location={location} size={13} />);
                nextRoots.push(iconRoot);
            }
        });

        iconRootsRef.current = nextRoots;
        focusMapView(map, locations);
    }, [locations]);

    const handleResetZoom = useCallback(() => {
        const map = mapRef.current;
        if (!map) return;
        focusMapView(map, locations, { animate: true });
    }, [locations]);

    return (
        <div className="relative">
            <div
                ref={containerRef}
                role="region"
                aria-label="Interactive map of saved places"
                className="routify-leaflet-map h-[60vh] min-h-72 w-full sm:h-[44vh] sm:min-h-88"
            />

            <div
                onDoubleClick={(e) => e.stopPropagation()}
                className="absolute bottom-3.5 right-3.5 z-[450] flex flex-col items-end gap-2"
            >
                <button
                    type="button"
                    onClick={handleResetZoom}
                    aria-label="Reset map zoom"
                    title="Reset zoom"
                    className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-[#0F172A]/15  text-[#0F172A] shadow-[0_4px_16px_-4px_rgba(15,23,42,0.14)]  transition-colors duration-150 hover:border-[#047857]/30 hover:bg-white/75 hover:text-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] active:bg-white/85 motion-reduce:transition-none dark:border-white/15 dark:bg-[#0B1220]/40 dark:text-white dark:shadow-[0_6px_20px_-4px_rgba(0,0,0,0.45)] dark:hover:border-[#34D399]/40 dark:hover:bg-[#0B1220]/65 dark:hover:text-[#34D399] dark:active:bg-[#0B1220]/80 sm:h-10 sm:w-10"
                >
                    <RotateCcw aria-hidden="true" size={17} strokeWidth={2.2} />
                </button>

                <div
                    role="group"
                    aria-label="Map zoom controls"
                    className="flex flex-col divide-y divide-[#0F172A]/10 overflow-hidden rounded-xl border border-[#0F172A]/15  shadow-[0_4px_16px_-4px_rgba(15,23,42,0.14)]  dark:divide-white/15 dark:border-white/15 dark:bg-[#0B1220]/40 dark:shadow-[0_6px_20px_-4px_rgba(0,0,0,0.45)]"
                >
                    <button
                        type="button"
                        onClick={() => mapRef.current?.zoomIn()}
                        disabled={!zoomLimits.canZoomIn}
                        aria-label="Zoom in"
                        title="Zoom in"
                        className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center bg-transparent text-[#0F172A] transition-colors duration-150 hover:bg-white/40 hover:text-[#047857] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#10B981] active:bg-white/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#0F172A] motion-reduce:transition-none dark:text-white dark:hover:bg-white/10 dark:hover:text-[#34D399] dark:active:bg-white/15 dark:disabled:hover:bg-transparent dark:disabled:hover:text-white sm:h-10 sm:w-10"
                    >
                        <Plus aria-hidden="true" size={17} strokeWidth={2.25} />
                    </button>
                    <button
                        type="button"
                        onClick={() => mapRef.current?.zoomOut()}
                        disabled={!zoomLimits.canZoomOut}
                        aria-label="Zoom out"
                        title="Zoom out"
                        className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center bg-transparent text-[#0F172A] transition-colors duration-150 hover:bg-white/40 hover:text-[#047857] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#10B981] active:bg-white/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#0F172A] motion-reduce:transition-none dark:text-white dark:hover:bg-white/10 dark:hover:text-[#34D399] dark:active:bg-white/15 dark:disabled:hover:bg-transparent dark:disabled:hover:text-white sm:h-10 sm:w-10"
                    >
                        <Minus aria-hidden="true" size={17} strokeWidth={2.25} />
                    </button>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, loading, iconBg, accent, to }) => {
    const Icon = icon;
    return (
        <Link
            to={to}
            className="group relative flex min-h-[76px] min-w-0 flex-1 flex-col justify-between gap-2 px-3 py-3.5 transition-colors duration-150 hover:bg-[#F8FAFC] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#10B981] active:bg-[#F1F5F9] motion-reduce:transition-none dark:hover:bg-[#162338] dark:active:bg-[#1E293B] sm:min-h-[88px] sm:px-5 sm:py-4"
        >
            <div className="flex items-center justify-between gap-1.5">
                <div className="flex min-w-0 items-center gap-2">
                    <span
                        aria-hidden="true"
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:h-7 sm:w-7 ${iconBg} ${accent}`}
                    >
                        <Icon size={13} strokeWidth={2.15} className="sm:h-[14px] sm:w-[14px]" />
                    </span>
                    <span className="truncate text-xs font-medium text-[#475569] dark:text-[#94A3B8] sm:text-[13px]">
                        {label}
                    </span>
                </div>
                <ArrowUpRight
                    aria-hidden="true"
                    size={14}
                    strokeWidth={2}
                    className="hidden shrink-0 text-[#94A3B8] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none dark:text-[#64748B] sm:block"
                />
            </div>
            <p className="pl-0.5 text-xl font-bold tabular-nums leading-none tracking-tight text-[#0F172A] dark:text-[#F1F5F9] sm:text-[26px]">
                {loading ? <Skeleton width={40} height={24} borderRadius={6} /> : value}
            </p>
        </Link>
    );
};

const Home = () => {
    const { user, userLoading, settings } = useContext(AuthContext);
    const addModalRef = useRef(null);

    const handleFavoriteBlocked = useCallback(() => {
        toast("Open the Places page to manage your favorites.", {
            id: "home-favorite-notice",
            icon: <Heart size={16} className="shrink-0 fill-[#E11D48] text-[#E11D48]" aria-hidden="true" />,
        });
    }, []);

    const coordsCacheKey = user?.email ? `routify_home_coords_v2_${user.email}` : null;
    const statsCacheKey = user?.email ? `routify_home_stats_${user.email}` : null;
    const favsCacheKey = user?.email ? `routify_home_favs_${user.email}` : null;

    const {
        data: coordinatesData,
        isLoading: locationsLoading,
        isError: locationsError,
        error: locationsErrorDetails,
        isFetching: locationsFetching,
        refetch,
    } = useQuery({
        queryKey: ["coordinates", user?.email],
        enabled: !userLoading && Boolean(user?.email),
        retry: 1,
        initialData: () => (coordsCacheKey ? readHomeCache(coordsCacheKey) : undefined),
        initialDataUpdatedAt: 0,
        queryFn: async () => {
            const { data } = await axiosInstance.get(`/coordinates?email=${encodeURIComponent(user.email)}`);
            if (coordsCacheKey && Array.isArray(data)) {
                writeHomeCache(coordsCacheKey, data);
            }
            return data;
        },
    });

    const { data: profileInfo = {}, isLoading: profileLoading } = useQuery({
        queryKey: ["profile-info", user?.email],
        enabled: !userLoading && Boolean(user?.email),
        initialData: () => (statsCacheKey ? readHomeCache(statsCacheKey) : undefined),
        initialDataUpdatedAt: 0,
        queryFn: async () => {
            const { data } = await axiosInstance.get(`/profile/info?email=${encodeURIComponent(user.email)}`);
            if (statsCacheKey && data && typeof data === "object") {
                writeHomeCache(statsCacheKey, data);
            }
            return data;
        },
    });

    const { data: topFavoritesData = {}, isLoading: favoritesLoading } = useQuery({
        queryKey: ["locations", "top-favorites", user?.email],
        enabled: !userLoading && Boolean(user?.email),
        retry: 1,
        initialData: () => (favsCacheKey ? readHomeCache(favsCacheKey) : undefined),
        initialDataUpdatedAt: 0,
        queryFn: async () => {
            const { data } = await axiosInstance.get(
                `/locations?email=${encodeURIComponent(user.email)}&locationName=&owner=&skip=0&limit=6&favoriteFirst=true`
            );
            if (favsCacheKey && data && typeof data === "object") {
                writeHomeCache(favsCacheKey, data);
            }
            return data;
        },
    });

    const locations = useMemo(
        () =>
            (Array.isArray(coordinatesData) ? coordinatesData : [])
                .map((item) => {
                    const [lat, lng] = (item.coordinates || "").split(",").map(Number);
                    return { ...item, lat, lng, mapUrl: item.url || item.destinationUrl };
                })
                .filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng) && item.lat >= -90 && item.lat <= 90 && item.lng >= -180 && item.lng <= 180),
        [coordinatesData]
    );

    const topFavorites = useMemo(
        () =>
            (Array.isArray(topFavoritesData?.result) ? topFavoritesData.result : [])
                .filter((item) => item?.isFavorite)
                .slice(0, 6),
        [topFavoritesData]
    );

    if (userLoading) {
        return (
            <main
                aria-busy="true"
                aria-label="Loading home page"
                className="mx-auto w-full max-w-7xl px-2 pb-28 pt-5 sm:px-6 sm:pt-7"
            >
                <div className="mb-5 flex items-start justify-between gap-3 sm:mb-7 sm:items-center">
                    <div className="space-y-2">
                        <Skeleton height={24} width={96} borderRadius={8} />
                        <Skeleton height={34} width={210} borderRadius={10} />
                        <Skeleton height={16} width={250} borderRadius={6} />
                    </div>
                    <Skeleton height={44} width={116} borderRadius={12} />
                </div>
                <div className="mb-5 grid grid-cols-3 gap-2 sm:mb-7 sm:gap-3">
                    <Skeleton height={84} borderRadius={16} />
                    <Skeleton height={84} borderRadius={16} />
                    <Skeleton height={84} borderRadius={16} />
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#E2E8F0]/90 bg-white dark:border-[#1E293B] dark:bg-[#111C2E]">
                    <div className="border-b border-[#E2E8F0] px-4 py-3.5 dark:border-[#1E293B] sm:px-5">
                        <Skeleton height={38} width="55%" borderRadius={10} />
                    </div>
                    <div className="h-[60vh] min-h-72 sm:h-[44vh] sm:min-h-88">
                        <Skeleton height="100%" borderRadius={0} containerClassName="block h-full leading-none" />
                    </div>
                </div>
            </main>
        );
    }

    if (!user?.email) {
        return (
            <main className="mx-auto flex min-h-[60dvh] w-full max-w-7xl items-center justify-center px-4 pb-28 pt-8">
                <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-[#E2E8F0]/90 bg-white px-6 py-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-[#1E293B] dark:bg-[#111C2E]">
                    <Logo className="mb-4" />
                    <h1 className="text-lg font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                        Sign in to view your places
                    </h1>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                        Your saved locations, favorites, and interactive map will appear here once you sign in.
                    </p>
                </div>
            </main>
        );
    }

    const firstName = user.displayName?.trim().split(" ")[0];

    return (
        <main className="mx-auto w-full max-w-7xl px-2 pb-28 pt-5 sm:px-6 sm:pt-7">
            <AddMap modalRef={addModalRef} refetch={refetch} className="hidden" />

            {/* Top brand + primary action header */}
            <header className="mb-5 flex items-start justify-between gap-3 sm:mb-7 sm:items-center">
                <div className="min-w-0">
                    <Logo className="mb-2.5" />
                    <h1 className="text-balance text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] sm:text-3xl">
                        Welcome{firstName ? `, ${firstName}` : " back"}
                    </h1>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-sm">
                        Your saved places, favorites, and map in one view.
                    </p>
                </div>

                <div className="flex shrink-0 items-center pt-0.5 sm:pt-0">
                    <button
                        type="button"
                        onClick={() => addModalRef.current?.showModal()}
                        className="inline-flex items-center gap-2 rounded-xl bg-linear-to-b from-[#34D399] to-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#0b1220] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_16px_-4px_rgba(52,211,153,0.5)] transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34D399] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1220]"
                    >
                        <Plus aria-hidden="true" className="w-4 h-4" strokeWidth={2.5} />
                        <span>Add Location</span>
                    </button>
                </div>
            </header>

            {/* Top 6 favorite places */}
            {/* <section aria-labelledby="top-favorites-heading" className="mt-7 sm:mt-9">
                <div className="mb-3.5 flex items-center justify-between gap-3 px-0.5">
                    <div className="flex items-center gap-2">
                        <Heart
                            aria-hidden="true"
                            size={16}
                            strokeWidth={2.2}
                            className="shrink-0 text-[#E11D48] dark:text-[#FB7185]"
                        />
                        <h2
                            id="top-favorites-heading"
                            className="text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] sm:text-lg"
                        >
                            Top Favorites
                        </h2>
                        {!favoritesLoading && topFavorites.length > 0 && (
                            <span className="inline-flex shrink-0 items-center rounded-full border border-[#FECDD3] bg-[#FFF1F2] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#BE123C] dark:border-[#9F1239]/50 dark:bg-[#881337]/30 dark:text-[#FB7185]">
                                {topFavorites.length}
                                <span className="sr-only"> favorite places shown</span>
                            </span>
                        )}
                    </div>
                    <Link
                        to="/location"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#047857] transition-colors duration-150 hover:bg-[#ECFDF5] hover:text-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] motion-reduce:transition-none dark:text-[#34D399] dark:hover:bg-[#064E3B]/30 dark:hover:text-[#6EE7B7] sm:text-sm"
                    >
                        <span>View all</span>
                        <ArrowUpRight aria-hidden="true" size={14} />
                    </Link>
                </div>

                {favoritesLoading ? (
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:gap-5">
                        {[0, 1, 2, 3, 4, 5].map((index) => (
                            <LocationCard key={index} loading={true} />
                        ))}
                    </div>
                ) : topFavorites.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:gap-5">
                        {topFavorites.map((place) => (
                            <LocationCard
                                key={place._id}
                                location={place}
                                loading={false}
                                onFavoriteBlocked={handleFavoriteBlocked}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-11 text-center dark:border-[#334155] dark:bg-[#111C2E]">
                        <span
                            aria-hidden="true"
                            className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] dark:border-[#9F1239]/50 dark:bg-[#881337]/25 dark:text-[#FB7185]"
                        >
                            <Heart size={20} />
                        </span>
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                            No favorite places yet
                        </p>
                        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                            Tap the heart icon on any saved place to pin your top 6 favorites here.
                        </p>
                        <Link
                            to="/location"
                            className="mt-5 inline-flex h-11 min-h-[44px] items-center gap-1.5 rounded-xl bg-[#047857] px-5 text-sm font-semibold text-white transition-[transform,colors] duration-150 hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7]"
                        >
                            <span>Browse Places</span>
                            <ArrowUpRight aria-hidden="true" size={15} />
                        </Link>
                    </div>
                )}
            </section> */}

            {/* Map showcase card */}
            <section
                aria-label="Explore map"
                className="overflow-hidden mt-7 rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-[#1E293B] dark:bg-[#111C2E]"
            >
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3.5 dark:border-[#1E293B] sm:px-5 sm:py-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <span
                            aria-hidden="true"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                        >
                            <MapIcon size={18} strokeWidth={2} />
                        </span>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] sm:text-base">
                                    Explore Map
                                </h2>
                                {!locationsLoading && !locationsError && locations.length > 0 && (
                                    <span className="inline-flex shrink-0 items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]">
                                        {locations.length} pinned
                                    </span>
                                )}
                            </div>
                            <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                                Tap any pin to open directions.
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <Link
                            to="/location"
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#047857] transition-colors duration-150 hover:border-[#A7F3D0] hover:bg-[#ECFDF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] active:scale-[0.98] motion-reduce:transition-none dark:border-[#263449] dark:bg-[#0B1220] dark:text-[#34D399] dark:hover:border-[#065F46] dark:hover:bg-[#064E3B]/30"
                        >
                            <span>Browse</span>
                            <ArrowUpRight aria-hidden="true" size={14} />
                        </Link>
                    </div>
                </div>

                <div className="relative isolate z-0">
                    {locationsError ? (
                        <div
                            role="alert"
                            className="flex h-[38vh] min-h-72 flex-col items-center justify-center px-6 text-center sm:h-[44vh] sm:min-h-88"
                        >
                            <span
                                aria-hidden="true"
                                className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] dark:border-[#9F1239]/50 dark:bg-[#881337]/25 dark:text-[#FB7185]"
                            >
                                <AlertCircle size={22} />
                            </span>
                            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                Could not load map pins
                            </p>
                            {locationsErrorDetails?.message && (
                                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                                    {locationsErrorDetails.message}
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={() => refetch()}
                                disabled={locationsFetching}
                                className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#047857] px-4 text-xs font-semibold text-white transition-[transform,colors] duration-150 hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7]"
                            >
                                <RefreshCw
                                    aria-hidden="true"
                                    size={14}
                                    className={locationsFetching ? "animate-spin motion-reduce:animate-none" : ""}
                                />
                                {locationsFetching ? "Retrying..." : "Try Again"}
                            </button>
                        </div>
                    ) : locationsLoading ? (
                        <div className="h-[60vh] min-h-72 sm:h-[44vh] sm:min-h-88">
                            <Skeleton
                                height="100%"
                                borderRadius={0}
                                containerClassName="block h-full leading-none"
                            />
                        </div>
                    ) : (
                        <>
                            {locations.length === 0 && (
                                <div
                                    role="status"
                                    className="pointer-events-none absolute left-1/2 top-4 z-[450] -translate-x-1/2 rounded-full border border-[#E2E8F0] bg-white/95 px-4 py-1.5 text-center text-xs font-medium text-[#475569] shadow-sm dark:border-[#334155] dark:bg-[#111C2E]/95 dark:text-[#CBD5E1]"
                                >
                                    No saved places with map coordinates yet.
                                </div>
                            )}
                            <LeafletMap locations={locations} />
                        </>
                    )}
                </div>
            </section>

            {settings?.trackHistory && <RouteHistory />}

        </main>
    );
};

export default Home;
