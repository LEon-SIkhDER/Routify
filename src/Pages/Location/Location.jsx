import { useQuery } from "@tanstack/react-query";
import AddMap from "./AddLocation";
import { ChevronLeft, ChevronRight, MapPin, Plus, Search, X } from "lucide-react";
import LocationCard from "./LocationCard";
import { useContext, useEffect, useRef, useState } from "react";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import useOwners from "../../Hooks/useOwners";
import LocationSearch from "./LocationSearch";
import NoResultFound from "../../Components/NoResultFound/NoResultFound";
import NoDataAdded from "../../Components/NoDataAdded/NoDataAdded";
import { AnimatePresence, motion as Motion } from "motion/react";
import LocationFilter from "./LocationFilter";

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
            const { data: result } = await axiosInstance.get(`/locations?email=foisalisafs@gmail.com&locationName=${search || ""}&owner=${owner || ""}&skip=${skip}&limit=${limit}&favoriteFirst=${favoriteFirst}`)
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

    return (
        <div className="relative isolate mx-auto w-full max-w-7xl px-2 sm:px-6 pt-5 pb-28">
            {/* Soft emerald glow behind the header */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_65%)]"
            />

            <FloatingAddButton onClick={() => addModalRef.current?.showModal()} />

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

                <AddMap refetch={refetch} modalRef={addModalRef} className="shrink-0"></AddMap>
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
                            <LocationCard key={location?._id || index} location={location} loading={isLoading} />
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



        </div>
    );
};

export default Location;
