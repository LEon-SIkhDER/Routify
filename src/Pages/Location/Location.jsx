import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AddMap from "./AddLocation";
import { ChevronLeft, ChevronRight, MapPin, Plus, Trash2, X } from "lucide-react";
import LocationCard from "./LocationCard";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router";
import toast from "react-hot-toast";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import useOwners from "../../Hooks/useOwners";
import LocationSearch from "./LocationSearch";
import NoResultFound from "../../Components/NoResultFound/NoResultFound";
import NoDataAdded from "../../Components/NoDataAdded/NoDataAdded";
import { AnimatePresence, motion as Motion } from "motion/react";
import LocationFilter from "./LocationFilter";
import LocationBulkDeleteModal from "./LocationBulkDeleteModal";

const FloatingAddButton = ({ onClick }) => {
    const [showAddButton, setShowAddButton] = useState(false);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY < 100) {
                setShowAddButton(false);
                lastScrollY = currentScrollY;
                return;
            }

            const diff = currentScrollY - lastScrollY;

            if (diff > 0) {
                setShowAddButton(false);
                lastScrollY = currentScrollY;
            } else if (diff < -2) {
                setShowAddButton(true);
                lastScrollY = currentScrollY;
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <AnimatePresence>
            {showAddButton && (
                <Motion.button
                    key="floating-add-location"
                    type="button"
                    onClick={onClick}
                    initial={{ y: -24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -24, opacity: 0 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    whileTap={{ scale: 0.96 }}
                    className="fixed top-3 right-3 z-40 inline-flex items-center gap-2 rounded-xl bg-linear-to-b from-[#34D399] to-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#0b1220] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_16px_-4px_rgba(52,211,153,0.5)] cursor-pointer"
                >
                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                    Add Location
                </Motion.button>
            )}
        </AnimatePresence>
    );
};



const Location = () => {
    const { user, userLoading, settings, paginationLimit: limit = 20 } = useContext(AuthContext)

    const [search, setSearch] = useState("")
    const [owner, setOwner] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [favoriteFirst, setFavoriteFirst] = useState(Boolean(settings?.isFavorite) || false)
    const [selectionMode, setSelectionMode] = useState(false)
    const [selectedIds, setSelectedIds] = useState([])
    const { setHideNavbar } = useOutletContext() || {}
    const queryClient = useQueryClient()
    const bulkDeleteModalRef = useRef(null)

    useEffect(() => {
        if (typeof settings?.isFavorite === "boolean") {
            setFavoriteFirst(settings.isFavorite);
        }
    }, [settings?.isFavorite]);
    // 
    const skip = (currentPage * limit) - limit

    const { owners, ownersLoading } = useOwners()
    console.log(owners)


    const { data: locationData = {}, isLoading, isError, refetch } = useQuery({
        queryKey: ["locations", user?.email, search, owner, currentPage, favoriteFirst, limit],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/locations?email=${user.email}&locationName=${search || ""}&owner=${owner || ""}&skip=${skip}&limit=${limit}&favoriteFirst=${favoriteFirst}`)
            return result
        },
        enabled: !!user?.email && !userLoading,
        retry: 1,
    })

    const locations = isLoading ? [...Array(10)] : (locationData.result || [])
    // const locations = [...Array(10)]
    const totalPages = Math.ceil((locationData?.totalCount || 0) / limit);

    useEffect(() => {
        setCurrentPage(1);
    }, [limit]);

    useEffect(() => {
        if (!isLoading && totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [isLoading, totalPages, currentPage]);

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    console.log(locations)
    const timeOutId = useRef()
    useEffect(() => () => clearTimeout(timeOutId.current), []);

    const handleSearch = (e) => {
        const value = e.target.value;
        clearTimeout(timeOutId.current)
        timeOutId.current = setTimeout(() => {
            setSearch(value)
            setCurrentPage(1)
        }, 300);
    }

    const handleClearSearch = () => {
        clearTimeout(timeOutId.current);
        setSearch("");
        setCurrentPage(1);
    };

    const addModalRef = useRef()
    // * filter related code
    const filterModalRef = useRef()

    useEffect(() => {
        setHideNavbar?.(selectionMode);
        return () => setHideNavbar?.(false);
    }, [selectionMode, setHideNavbar]);

    useEffect(() => {
        setSelectedIds([]);
    }, [currentPage, search, owner, favoriteFirst, limit]);

    const loadedLocations = useMemo(
        () => (isLoading ? [] : locationData.result || []),
        [isLoading, locationData.result]
    );

    const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

    const selectedLocations = useMemo(
        () => loadedLocations.filter((loc) => loc && selectedSet.has(loc._id)),
        [loadedLocations, selectedSet]
    );

    const handleStartSelect = useCallback((id) => {
        setSelectionMode(true);
        setSelectedIds([id]);
    }, []);

    const handleToggleSelect = useCallback((id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }, []);

    const handleSelectAllPage = useCallback(() => {
        setSelectedIds(loadedLocations.map((loc) => loc._id).filter(Boolean));
    }, [loadedLocations]);

    const handleClearSelection = useCallback(() => {
        setSelectedIds([]);
    }, []);

    const handleExitSelectionMode = useCallback(() => {
        setSelectionMode(false);
        setSelectedIds([]);
    }, []);

    const bulkDeleteMutation = useMutation({
        mutationFn: async (idsToDelete) => {
            const { data } = await axiosInstance.delete("/locations", {
                data: {
                    ids: idsToDelete,
                    email: user.email,
                },
            });
            return data;
        },
        onSuccess: (result) => {
            const count = result?.deletedCount || selectedIds.length;
            toast.success(`Deleted ${count} ${count === 1 ? "location" : "locations"}`);
            bulkDeleteModalRef.current?.close();
            setSelectedIds([]);
            setSelectionMode(false);
            queryClient.invalidateQueries({ queryKey: ["locations"] });
            queryClient.invalidateQueries({ queryKey: ["coordinates"] });
            queryClient.invalidateQueries({ queryKey: ["owners"] });
            queryClient.invalidateQueries({ queryKey: ["profile-info"] });
            queryClient.invalidateQueries({ queryKey: ["history"] });
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || err.message || "Failed to delete locations");
        },
    });

    return (
        <div className="relative isolate mx-auto w-full max-w-7xl px-2 sm:px-6 pt-5 pb-28">
            {/* Soft emerald glow behind the header */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_65%)]"
            />

            {!selectionMode && <FloatingAddButton onClick={() => addModalRef.current?.showModal()} />}

            {/* Page header */}
            <header className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="hidden sm:inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399]"
                    >
                        <MapPin className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h1 className="truncate text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                                My Locations
                            </h1>
                            {locationData?.totalCount > 0 && (
                                <span className="inline-flex shrink-0 items-center rounded-full border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 px-2 py-0.5 text-xs font-semibold tabular-nums text-[#047857] dark:text-[#34D399]">
                                    {locationData.totalCount}
                                </span>
                            )}
                        </div>
                        <p className="mt-0.5 hidden sm:block text-sm text-[#64748B] dark:text-[#94A3B8]">
                            Your saved places, photos and routes in one spot.
                        </p>
                    </div>
                </div>

                <AddMap refetch={refetch} modalRef={addModalRef} className={selectionMode ? "hidden" : "shrink-0"}></AddMap>
                {selectionMode && (
                    <button
                        type="button"
                        onClick={handleExitSelectionMode}
                        className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#FDA4AF] bg-[#FFF1F2] px-3 text-xs font-semibold text-[#E11D48] transition-colors active:scale-[0.98] dark:border-[#9F1239]/60 dark:bg-[#881337]/30 dark:text-[#FB7185] sm:px-3.5"
                    >
                        <X size={14} strokeWidth={2.2} />
                        <span>Cancel</span>
                    </button>
                )}
            </header>

            {/* Search & owner filter */}
            <div className="flex items-end gap-2">
                <LocationSearch handleSearch={handleSearch} onClear={handleClearSearch} search={search}></LocationSearch>
                {
                    !ownersLoading && owners.length > 0 &&
                    <LocationFilter modalRef={filterModalRef} setCurrentPage={setCurrentPage} setOwner={setOwner} owners={owners} setFavoriteFirst={setFavoriteFirst} favoriteFirst={favoriteFirst} owner={owner}></LocationFilter>
                }
            </div>

            <div>
                {
                    locations.length > 0 &&
                    <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                        {locations.map((location, index) => (
                            <LocationCard
                                key={location?._id || index}
                                location={location}
                                loading={isLoading}
                                selectionMode={selectionMode}
                                isSelected={Boolean(location?._id && selectedSet.has(location._id))}
                                onToggleSelect={handleToggleSelect}
                                onStartSelect={handleStartSelect}
                            />
                        ))}
                    </div>
                }
                {!isLoading && totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-2 flex-wrap">
                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            aria-label="Previous page"
                            className="inline-flex items-center justify-center w-12.5 h-11 rounded-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#10B981] hover:text-[#047857] dark:hover:text-[#34D399] disabled:opacity-40 disabled:pointer-events-none transition-all active:scale-95 cursor-pointer"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        {[...Array(totalPages)].map((_, index) => {
                            const page = index + 1;
                            const isActive = currentPage === page;
                            return (
                                <button
                                    key={page}
                                    type="button"
                                    onClick={() => handlePageChange(page)}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`inline-flex items-center justify-center min-w-11 h-11 px-3 rounded-full text-sm transition-all active:scale-95 cursor-pointer ${isActive
                                        ? "bg-linear-to-b from-[#34D399] to-[#10B981] text-[#0b1220] font-semibold shadow-sm"
                                        : "border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#64748B] dark:text-[#CBD5E1] hover:border-[#10B981] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] font-medium"
                                        }`}
                                >
                                    {page}
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            aria-label="Next page"
                            className="inline-flex items-center justify-center w-12.5 h-11 rounded-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#10B981] hover:text-[#047857] dark:hover:text-[#34D399] disabled:opacity-40 disabled:pointer-events-none transition-all active:scale-95 cursor-pointer"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>
            {
                !isError && locations.length === 0 && (search || owner) &&
                <NoResultFound></NoResultFound>
            }
            {
                !isError && locations.length === 0 && (!search && !owner) &&
                <NoDataAdded onAdd={() => addModalRef.current?.showModal()}></NoDataAdded>
            }

            {selectionMode && loadedLocations.length > 0 && (
                <div className="fixed select-none inset-x-0 bottom-4 z-50 px-4 pb-[env(safe-area-inset-bottom)]">
                    <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md dark:border-[#334155] dark:bg-[#111C2E]/95">
                        <div className="flex items-center gap-3 text-xs">
                            <span className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                                {selectedIds.length} selected
                            </span>
                            <button
                                type="button"
                                onClick={
                                    selectedIds.length === loadedLocations.length
                                        ? handleClearSelection
                                        : handleSelectAllPage
                                }
                                className="cursor-pointer font-semibold text-[#047857] hover:underline dark:text-[#34D399]"
                            >
                                {selectedIds.length === loadedLocations.length ? "Clear" : "Select all"}
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleExitSelectionMode}
                                className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={selectedIds.length === 0 || bulkDeleteMutation.isPending}
                                onClick={() => bulkDeleteModalRef.current?.showModal()}
                                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E11D48] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#FB7185] dark:text-[#0B1220] dark:hover:bg-[#FDA4AF]"
                            >
                                <Trash2 size={14} />
                                <span>Delete ({selectedIds.length})</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <LocationBulkDeleteModal
                modalRef={bulkDeleteModalRef}
                selectedLocations={selectedLocations}
                onClose={() => {
                    if (!selectionMode) {
                        setSelectedIds([]);
                    }
                }}
                onConfirmDelete={() => bulkDeleteMutation.mutate(selectedIds)}
                isDeleting={bulkDeleteMutation.isPending}
            />

        </div>
    );
};

export default Location;
