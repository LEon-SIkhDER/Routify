import { useContext } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { format, isValid } from "date-fns";
import LocationDelete from "./LocationDelete";
import EditLocation from "./EditLocation";
import AuthContext from "../../Context/AuthContext";
import noImageLight from "/noImageLight.png";
import noImageDark from "/noImageDark.png";

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);
    return isValid(date) ? format(date, "MMM d, yyyy") : "—";
};

const LocationActionModal = ({ modalRef, location }) => {
    const { theme } = useContext(AuthContext);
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
                        src={location.images?.[0]?.image || (theme === "dark" ? noImageDark : noImageLight)}
                        alt={location.locationName}
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-12 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#334155] bg-[#F1F5F9] dark:bg-[#0B1220] shrink-0"
                    />
                    <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] break-words">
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
                <div className="mt-3 grid grid-cols-2 gap-2  ">
                    <div className="min-w-0">
                        <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Created at</p>
                        <p className="mt-0.5 break-words text-[12px] text-[#0F172A] dark:text-[#F1F5F9]">
                            {formatDate(location.createdAt)}
                        </p>
                    </div>
                    <div className="flex justify-end">
                        <div className="min-w-0 ">
                            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Updated at</p>
                            <p className="mt-0.5 break-words text-[12px] text-[#0F172A] dark:text-[#F1F5F9]">
                                {formatDate(location.updatedAt)}
                            </p>
                        </div>
                    </div>
                </div>


                {/* Action Buttons */}
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <EditLocation location={location} actionModalRef={modalRef} />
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
