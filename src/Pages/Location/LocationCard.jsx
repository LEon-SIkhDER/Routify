import { MapPin, ExternalLink, UserRound, Heart } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import LocationActionModal from './LocationActionModal';
import LocationImageModal from './LocationImageModal';
import noImage from "/noImage.jpg"
import Skeleton from 'react-loading-skeleton';
import toast from 'react-hot-toast';
import axiosInstance from '../../utils/axiosInstance';
import { useQueryClient } from '@tanstack/react-query';

const LocationCard = ({ location, loading }) => {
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
        return () => clearTimeout(timerRef.current);
    }, []);

    const handleTouchStart = (e) => {
        if (loading || imageModalRef.current?.open || modalRef.current?.open) return;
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
        if (loading) return;
        if (imageModalRef.current) {
            if (!imageModalRef.current.open) imageModalRef.current.showModal();
        } else {
            setShowImageModal(true);
        }
    };

    const handleFavorite = async (e, id) => {
        e.stopPropagation()
        const prevFavorite = favorite
        try {
            setFavorite((prev) => !prev)
            const { data: result } = await axiosInstance.patch(`/favorite/${id}`, { isFavorite: !favorite })
            console.log(result)
            if (!result.modifiedCount) {
                throw new Error("Failed to add favorite")
            }
            queryClient.invalidateQueries({ queryKey: ["profile-info"] });
        } catch (error) {
            setFavorite(prevFavorite)
            toast.error(error.message || "Something went wrong")
        }

        console.log(id, "is ready to add favorite")
    }

    return (
        <div
            onPointerDown={handleTouchStart}
            onPointerUp={handleTouchEnd}
            onPointerCancel={handleTouchEnd}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className="group active:scale-[0.99] flex flex-col h-full overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] shadow-sm hover:shadow-md transition-all duration-300">

            {/* First Image Only */}
            <div
                onClick={handleOpenImageModal}
                className="select-none relative aspect-4/3 overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1220] ">
                {
                    loading ?
                        <Skeleton
                            height="100%"
                            borderRadius={0}
                            containerClassName="absolute inset-0 block leading-none"
                        /> :

                        <img
                            src={location.images?.[0]?.image || noImage}
                            alt={location.locationName}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                }
                {location?.owner && !loading && (
                    <span className="absolute left-2 top-2 inline-flex max-w-3/4 items-center gap-1.5 rounded-full bg-white py-0.5 pl-0.5 pr-2.5 text-[11px] font-semibold text-[#0F172A] shadow-sm backdrop-blur-sm">
                        <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#10B981] to-[#047857] text-white">
                            <UserRound size={11} strokeWidth={2.5} />
                        </span>
                        <span className="truncate">{location.owner}</span>
                    </span>
                )}
                {
                    !loading &&
                    <span onClick={(e) => handleFavorite(e, location._id)} className='absolute top-0 right-0 p-2'>
                        <Heart size={20} className={`${favorite ? "fill-red-500 text-red-500" : "text-white"}`} />
                    </span>

                }
            </div>

            {/* Card Content */}
            <div className="p-2 sm:p-4 space-y-1 ">

                <h3 className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] line-clamp-1">
                    {location?.locationName || <Skeleton width={100}></Skeleton>}
                </h3>

                {
                    loading ?
                        <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2 flex-1">
                            <Skeleton ></Skeleton>
                        </p> :
                        <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2 flex-1">
                            {location.description || "No description available."}
                        </p>
                }

            </div>
            <div className='flex-1'></div>

            <div className='grid grid-cols-2 gap-1 px-2 pb-2'>
                {
                    loading ? <>
                        <Skeleton height={32}></Skeleton>
                        <Skeleton height={32}></Skeleton>
                    </> : <>
                        <a
                            href={location.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer" // ? why
                            className="flex items-center justify-center gap-1.5  rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] btn btn-sm font-semibold text-white dark:text-[#0B1220] transition-colors"
                        >
                            {/* <MapPin size={14} /> */}
                            View
                            <ExternalLink size={12} />
                        </a>

                        <a
                            href={location.destinationUrl}
                            target="_blank"
                            rel="noopener noreferrer" // ? why
                            className="flex items-center justify-center gap-1.5  rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] btn btn-sm font-semibold text-white dark:text-[#0B1220] transition-colors"
                        >
                            <MapPin size={14} />
                            Route
                            {/* <ExternalLink size={12} /> */}
                        </a>
                    </>
                }


            </div>
            {!loading && showActionModal && (
                <LocationActionModal modalRef={modalRef} location={location} />
            )}
            {!loading && showImageModal && (
                <LocationImageModal modalRef={imageModalRef} images={location.images?.map((i) => i.image)} />
            )}
        </div>
    );
};


export default LocationCard;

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

// export default LocationCard;
