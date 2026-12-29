import { Check, ExternalLink, Heart, Images, Navigation, UserRound } from 'lucide-react';
import { memo, useContext, useEffect, useRef, useState } from 'react';
import LocationActionModal from './LocationActionModal';
import LocationImageModal from './LocationImageModal';
import noImageLight from "/noImageLight.png"
import noImageDark from "/noImageDark.png"
import Skeleton from 'react-loading-skeleton';
import toast from 'react-hot-toast';
import axiosInstance from '../../utils/axiosInstance';
import { useQueryClient } from '@tanstack/react-query';
import AuthContext from '../../Context/AuthContext';
import LocationIcon from '../../Components/LocationIcon/LocationIcon';

const getCardImageUrl = (url, fallback) => {
    if (!url) return fallback;
    if (!url.includes("/image/upload/") || url.includes("/image/upload/f_auto")) return url;
    return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_600,c_limit/");
};

const LocationCard = ({
    location,
    loading,
    onFavoriteBlocked,
    selectionMode = false,
    isSelected = false,
    onToggleSelect,
    onStartSelect,
}) => {
    const { theme, user, settings } = useContext(AuthContext);
    const fallbackImage = theme === "dark" ? noImageDark : noImageLight;
    const queryClient = useQueryClient();
    // * modal related code
    const modalRef = useRef()
    const [showActionModal, setShowActionModal] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [favorite, setFavorite] = useState(location?.isFavorite || false)

    const timerRef = useRef(null);
    // * image modal related code
    const imageModalRef = useRef()

    useEffect(() => {
        if (showActionModal && modalRef.current && !modalRef.current.open) {
            modalRef.current.showModal();
        }
    }, [showActionModal]);

    useEffect(() => {
        if (showImageModal && imageModalRef.current && !imageModalRef.current.open) {
            imageModalRef.current.showModal();
        }
    }, [showImageModal]);

    useEffect(() => {
        setFavorite(Boolean(location?.isFavorite));
    }, [location?.isFavorite]);

    useEffect(() => {
        return () => clearTimeout(timerRef.current);
    }, []);

    const handleTouchStart = (e) => {
        if (loading || selectionMode || imageModalRef.current?.open || modalRef.current?.open) return;
        if (e.target.closest("dialog")) return;
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            if (modalRef.current) {
                if (!modalRef.current.open) modalRef.current.showModal();
            } else {
                setShowActionModal(true);
            }
        }, 400);
    };

    const handleTouchEnd = () => {
        clearTimeout(timerRef.current);
    };

    const handleOpenImageModal = () => {
        if (loading || selectionMode) return;
        if (imageModalRef.current) {
            if (!imageModalRef.current.open) imageModalRef.current.showModal();
        } else {
            setShowImageModal(true);
        }
    };

    const handleCardClick = (e) => {
        if (!selectionMode || loading || !location?._id) return;
        if (e.target.closest("dialog")) return;
        onToggleSelect?.(location._id);
    };

    const handleFavorite = async (e, id) => {
        e.stopPropagation()
        if (onFavoriteBlocked) {
            onFavoriteBlocked(location);
            return;
        }
        const prevFavorite = favorite
        try {
            setFavorite((prev) => !prev)
            const { data: result } = await axiosInstance.patch(`/favorite/${id}`, { isFavorite: !favorite })
            console.log(result)
            if (!result.modifiedCount) {
                throw new Error("Failed to add favorite")
            }
            queryClient.invalidateQueries({ queryKey: ["profile-info"] });
            queryClient.invalidateQueries({ queryKey: ["locations", "top-favorites"] });
        } catch (error) {
            setFavorite(prevFavorite)
            toast.error(error.message || "Something went wrong")
        }

        console.log(id, "is ready to add favorite")
    }

    const handleRouteClick = () => {
        if (!settings?.trackHistory || !user?.email || !location?._id) return;
        const baseApi = import.meta.env.VITE_BASE_API;
        if (!baseApi) return;

        fetch(`${baseApi.replace(/\/$/, "")}/history`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            keepalive: true,
            body: JSON.stringify({
                email: user.email,
                locationId: location._id,
            }),
        })
            .then((res) => {
                if (res.ok) {
                    queryClient.invalidateQueries({ queryKey: ["history"] });
                }
            })
            .catch(() => {});
    };

    return (
        <div
            onClick={handleCardClick}
            onPointerDown={handleTouchStart}
            onPointerUp={handleTouchEnd}
            onPointerCancel={handleTouchEnd}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className={`group active:scale-[0.99] flex flex-col h-full overflow-hidden rounded-2xl border bg-white dark:bg-[#111C2E] shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_24px_-10px_rgba(15,23,42,0.14)] dark:shadow-[0_2px_10px_-4px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.7)] transition-[transform,box-shadow,border-color] duration-200 [content-visibility:auto] [contain-intrinsic-size:auto_280px] ${
                selectionMode ? "cursor-pointer select-none" : ""
            } ${
                isSelected
                    ? "border-[#FDA4AF] ring-2 ring-[#E11D48] dark:border-[#9F1239] dark:ring-[#FB7185]"
                    : "border-[#E2E8F0]/90 dark:border-[#1E293B] hover:border-[#A7F3D0] dark:hover:border-[#065F46]"
            }`}>

            {/* First Image Only */}
            <div
                onClick={handleOpenImageModal}
                className="select-none relative aspect-4/3 overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1220] cursor-pointer">
                {
                    loading ?
                        <Skeleton
                            height="100%"
                            borderRadius={0}
                            containerClassName="absolute inset-0 block leading-none"
                        /> :
                        <>
                            <img
                                src={getCardImageUrl(location.images?.[0]?.image, fallbackImage)}
                                alt={location.locationName}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/25 via-transparent to-black/25"
                            />
                        </>
                }
                {location?.owner && !loading && (
                    <span className="absolute left-2 top-2 inline-flex max-w-[calc(100%-3.25rem)] items-center gap-1.5 rounded-full border border-black/5 dark:border-white/10 bg-white/95 dark:bg-[#0B1220]/90 py-0.5 pl-0.5 pr-2.5 text-[11px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] shadow-sm">
                        <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#10B981] to-[#047857] text-white">
                            <UserRound size={11} strokeWidth={2.5} />
                        </span>
                        <span className="truncate">{location.owner}</span>
                    </span>
                )}
                {!loading && selectionMode ? (
                    <span
                        aria-hidden="true"
                        className={`absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-lg border shadow-sm transition-colors ${
                            isSelected
                                ? "border-[#E11D48] bg-[#E11D48] text-white dark:border-[#FB7185] dark:bg-[#FB7185] dark:text-[#0B1220]"
                                : "border-white/80 bg-black/35 text-transparent backdrop-blur-xs"
                        }`}
                    >
                        <Check size={14} strokeWidth={3} />
                    </span>
                ) : (
                    !loading && (
                        <span onClick={(e) => handleFavorite(e, location._id)} className='absolute top-0 right-0 p-2'>
                            <Heart size={20} className={`${favorite ? "fill-red-500 text-red-500" : "text-white fill-black/15"}`} />
                        </span>
                    )
                )}
                {!loading && location?.images?.length > 1 && (
                    <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                        <Images size={10} strokeWidth={2.25} />
                        {location.images.length}
                    </span>
                )}
            </div>

            {/* Card Content */}
            <div className="p-2.5 sm:p-3.5 space-y-1">

                <h3 className="flex min-w-0 items-center gap-1.5 text-[13px] sm:text-[15px] font-semibold tracking-tight leading-snug text-[#0F172A] dark:text-[#F1F5F9]">
                    {!loading && <LocationIcon location={location} size={15} className="shrink-0 text-[#047857] dark:text-[#34D399]" />}
                    <span className="min-w-0 truncate">
                        {location?.locationName || <Skeleton width={100} />}
                    </span>
                </h3>

                {
                    loading ?
                        <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] line-clamp-2">
                            <Skeleton ></Skeleton>
                        </p> :
                        <p className={`mt-1 text-[11px] sm:text-xs leading-relaxed line-clamp-2 ${
                            location.description
                                ? "text-[#64748B] dark:text-[#94A3B8]"
                                : "italic text-[#94A3B8] dark:text-[#64748B]"
                        }`}>
                            {location.description || "No description available."}
                        </p>
                }

            </div>
            <div className='flex-1'></div>

            <div className='grid grid-cols-2 gap-1.5 px-2.5 pb-2.5 sm:px-3.5 sm:pb-3.5'>
                {
                    loading ? <>
                        <Skeleton height={32} borderRadius={12}></Skeleton>
                        <Skeleton height={32} borderRadius={12}></Skeleton>
                    </> : <>
                        <a
                            href={location.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer" // ? why
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                                if (selectionMode) e.preventDefault();
                            }}
                            className="inline-flex h-8 sm:h-9 items-center justify-center gap-1 rounded-xl border border-[#E2E8F0] dark:border-[#263449] bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#0B1220]/80 dark:hover:bg-[#1E293B] px-2 text-xs font-semibold whitespace-nowrap text-[#0F172A] dark:text-[#E2E8F0] transition-colors active:scale-[0.98]"
                        >
                            View
                            <ExternalLink size={12} className="shrink-0 text-[#64748B] dark:text-[#94A3B8]" />
                        </a>

                        <a
                            href={location.destinationUrl}
                            target="_blank"
                            rel="noopener noreferrer" // ? why
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                                if (selectionMode) {
                                    e.preventDefault();
                                    return;
                                }
                                handleRouteClick();
                            }}
                            className="inline-flex h-8 sm:h-9 items-center justify-center gap-1 rounded-xl bg-linear-to-b from-[#10B981] to-[#047857] hover:from-[#059669] hover:to-[#065F46] dark:from-[#34D399] dark:to-[#10B981] dark:hover:from-[#6EE7B7] dark:hover:to-[#34D399] px-2 text-xs font-semibold whitespace-nowrap text-white dark:text-[#0B1220] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_-4px_rgba(16,185,129,0.45)] transition-colors active:scale-[0.98]"
                        >
                            <Navigation size={12} className="shrink-0" strokeWidth={2.25} />
                            Route
                        </a>
                    </>
                }


            </div>
            {!loading && showActionModal && (
                <LocationActionModal modalRef={modalRef} location={location} onSelect={onStartSelect} />
            )}
            {!loading && showImageModal && (
                <LocationImageModal modalRef={imageModalRef} images={location.images?.map((i) => i.image)} />
            )}
        </div>
    );
};


export default memo(LocationCard);

// import { ExternalLink, Navigation } from 'lucide-react';

// const LocationCard = ({ location }) => {
//     const hasDestination = Boolean(location.destinationUrl);

//     return (
//         <div className="group flex flex-col h-full overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] shadow-sm hover:shadow-md hover:border-[#A7F3D0] dark:hover:border-[#065F46] transition-all duration-300">
//             {/* Image */}
//             <div className="relative aspect-[4/3] overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1220]">
//                 <img
//                     src={location.images?.[0]?.image || "/placeholder.png"}
//                     alt={location.locationName}
//                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
//                 />
//                 {location.images?.length > 1 && (
//                     <span className="absolute top-2.5 right-2.5 rounded-full bg-[#0B1220]/70 backdrop-blur-sm px-2 py-0.5 text-[11px] font-medium text-white">
//                         +{location.images.length - 1}
//                     </span>
//                 )}
//             </div>

//             {/* Card Content */}
//             <div className="flex flex-col flex-1 p-3.5 sm:p-4">
//                 <h3 className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] line-clamp-1">
//                     {location.locationName}
//                 </h3>

//                 <p className="mt-1 text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2">
//                     {location.description || "No description available."}
//                 </p>

//                 {/* Action Buttons */}
//                 <div className="mt-auto pt-3.5">
//                     <div className="flex items-center gap-2">
//                         <a
//                             href={location.mapUrl}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#0B1220] dark:hover:bg-[#1E293B] px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] transition-all active:scale-[0.98] ${
//                                 hasDestination ? "flex-1" : "w-full"
//                             }`}
//                         >
//                             <span>Map</span>
//                             <ExternalLink size={13} className="text-[#64748B] dark:text-[#CBD5E1]" />
//                         </a>

//                         {hasDestination && (
//                             <a
//                                 href={location.destinationUrl}
//                                 target="_blank"
//                                 rel="noopener noreferrer"
//                                 className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#059669] via-[#047857] to-[#0D9488] hover:from-[#047857] hover:to-[#0F766E] dark:from-[#34D399] dark:via-[#10B981] dark:to-[#14B8A6] dark:hover:from-[#6EE7B7] dark:hover:to-[#2DD4BF] px-3 py-2 text-xs font-semibold text-white dark:text-[#0B1220] shadow-sm shadow-[#047857]/20 dark:shadow-[#34D399]/15 transition-all active:scale-[0.98]"
//                             >
//                                 <Navigation size={13} />
//                                 <span>Route</span>
//                             </a>
//                         )}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default memo(LocationCard);
