import { MapPin, ExternalLink, Pencil, Trash2, X } from 'lucide-react';
import { useRef } from 'react';

const LocationCard = ({ location }) => {
    // * modal related code
    const modalRef = useRef()

    const timerRef = useRef(null);


    const handleTouchStart = () => {
        timerRef.current = setTimeout(() => {
            modalRef?.current?.showModal()
        }, 600); // 600ms hold
    };

    const handleTouchEnd = () => {
        clearTimeout(timerRef.current);
    };
    return (
        <div
            onPointerDown={handleTouchStart}
            onPointerUp={handleTouchEnd}
            onPointerCancel={handleTouchEnd}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className="group overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] shadow-sm hover:shadow-md transition-all duration-300">

            {/* First Image Only */}
            <div className="select-none relative aspect-[4/3] overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1220]">
                <img
                    src={location.images?.[0]?.image || "/placeholder.png"}
                    alt={location.locationName}
                    className="w-full h-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
                />
            </div>

            {/* Card Content */}
            <div className="p-3 sm:p-4 space-y-2">

                <h3 className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] line-clamp-1">
                    {location.locationName}
                </h3>

                <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2 min-h-9">
                    {location.description || "No description available."}
                </p>


                <div className='flex justify-between gap-1'>
                    <a
                        href={location.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer" // ? why
                        className="flex items-center justify-center gap-1.5 w-full rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] px-2 py-2.5 text-xs font-semibold text-white dark:text-[#0B1220] transition-colors"
                    >
                        {/* <MapPin size={14} /> */}
                        View
                        <ExternalLink size={12} />
                    </a>

                    <a
                        href={location.destinationUrl}
                        target="_blank"
                        rel="noopener noreferrer" // ? why
                        className="flex items-center justify-center gap-1.5 w-full rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] px-2 py-2.5 text-xs font-semibold text-white dark:text-[#0B1220] transition-colors"
                    >
                        <MapPin size={14} />
                        Des
                        {/* <ExternalLink size={12} /> */}
                    </a>
                </div>

            </div>
            <dialog ref={modalRef} className="modal modal-bottom sm:modal-middle">
                <div className="modal-box w-full select-none rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-5 sm:p-6  shadow-xl">
                    <form method="dialog">
                        <button
                            aria-label="Close modal"
                            className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-[#64748B] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                        >
                            <X size={16} />
                        </button>
                    </form>

                    {/* Location Header */}
                    <div className="flex items-center gap-3 pr-8">
                        <img
                            src={location.images?.[0]?.image || "/placeholder.png"}
                            alt={location.locationName}
                            className="w-12 h-12 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#334155] bg-[#F1F5F9] dark:bg-[#0B1220] shrink-0"
                        />
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                                {location.locationName}
                            </h3>
                            <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                                Manage saved location
                            </p>
                        </div>
                    </div>

                    {location.description && (
                        <p className="mt-3 text-xs text-[#64748B] dark:text-[#CBD5E1] line-clamp-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1220] border border-[#E2E8F0] dark:border-[#334155] px-3 py-2">
                            {location.description}
                        </p>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#064E3B]/40 dark:hover:bg-[#064E3B]/70 px-3.5 py-2.5 text-xs font-semibold text-[#047857] dark:text-[#34D399] transition-all active:scale-[0.98] cursor-pointer"
                        >
                            <Pencil size={14} />
                            Edit
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FEF2F2] hover:bg-[#FEE2E2] dark:bg-[#7F1D1D]/30 dark:hover:bg-[#7F1D1D]/50 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626] dark:text-[#F87171] transition-all active:scale-[0.98] cursor-pointer"
                        >
                            <Trash2 size={14} />
                            Delete
                        </button>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop bg-[#0B1220]/60 backdrop-blur-[2px]">
                    <button>close</button>
                </form>
            </dialog>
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
