import { Pencil, Trash2, X } from "lucide-react";
import LocationDelete from "./LocationDelete";

const LocationActionModal = ({ modalRef, location }) => {
    if (!location) return null;



    return (
        <dialog ref={modalRef} className="modal modal-bottom sm:modal-middle">
            <div className="modal-box select-none rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-5 sm:p-6 w-full shadow-xl">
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
                        // onClick={onEdit}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#064E3B]/40 dark:hover:bg-[#064E3B]/70 px-3.5 py-2.5 text-xs font-semibold text-[#047857] dark:text-[#34D399] transition-all active:scale-[0.98] cursor-pointer"
                    >
                        <Pencil size={14} />
                        Edit
                    </button>
                    <LocationDelete id={location._id} modalRef={modalRef}></LocationDelete>
                </div>
            </div>
            <form method="dialog" className="modal-backdrop bg-[#0B1220]/5 backdrop-blur-[0.5px]">
                <button>close</button>
            </form>
        </dialog>
    );
};

export default LocationActionModal;