import { useContext, useEffect, useRef, useState } from "react";
import { Calendar, Check, CheckSquare, Clock, Copy, X } from "lucide-react";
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

const LocationActionModal = ({ modalRef, location, onSelect }) => {
    const { theme } = useContext(AuthContext);
    const [copied, setCopied] = useState(false);
    const copyTimerRef = useRef(null);
    const copyAudioRef = useRef(null);

    useEffect(() => {
        setCopied(false);
    }, [location?._id]);

    useEffect(() => {
        return () => clearTimeout(copyTimerRef.current);
    }, []);

    if (!location) return null;

    const handleCopyUrl = async () => {
        if (!location?.mapUrl) return;

        try {
            if (!copyAudioRef.current) {
                copyAudioRef.current = new Audio("/copy.mp3");
            }
            copyAudioRef.current.currentTime = 0;
            copyAudioRef.current.play().catch(() => {});
        } catch {
            // ignore audio playback restrictions
        }

        try {
            await navigator.clipboard.writeText(location.mapUrl);
        } catch {
            const textarea = document.createElement("textarea");
            textarea.value = location.mapUrl;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand("copy");
            } finally {
                document.body.removeChild(textarea);
            }
        }

        setCopied(true);
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
    };

    const handleSelect = () => {
        modalRef.current?.close();
        onSelect?.(location._id);
    };

    return (
        <dialog
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            className="modal modal-bottom sm:modal-middle"
        >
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
                {/* Action Buttons */}
                <div className="mt-5 space-y-2.5">
                    <div
                        className={`grid gap-2.5 ${
                            typeof onSelect === "function" ? "grid-cols-3" : "grid-cols-2"
                        }`}
                    >
                        <EditLocation location={location} actionModalRef={modalRef} />

                        <button
                            type="button"
                            onClick={handleCopyUrl}
                            disabled={!location.mapUrl}
                            className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${
                                copied
                                    ? "border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#047857] dark:text-[#34D399]"
                                    : "border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#0B1220] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
                            }`}
                        >
                            {copied ? (
                                <Check size={14} className="shrink-0 text-[#047857] dark:text-[#34D399]" />
                            ) : (
                                <Copy size={14} className="shrink-0" />
                            )}
                            <span>{copied ? "Copied" : "Copy URL"}</span>
                        </button>

                        {typeof onSelect === "function" && (
                            <button
                                type="button"
                                onClick={handleSelect}
                                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#0B1220] dark:hover:bg-[#1E293B] px-3 text-xs font-semibold whitespace-nowrap text-[#0F172A] dark:text-[#F1F5F9] transition-all active:scale-[0.98] cursor-pointer"
                            >
                                <CheckSquare size={14} className="shrink-0" />
                                <span>Select</span>
                            </button>
                        )}
                    </div>

                    <LocationDelete id={location._id} modalRef={modalRef} />
                </div>

                {/* Created & Updated Dates */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1.5">
                        <Clock size={12} className="shrink-0" aria-hidden="true" />
                        <span>Created {formatDate(location.createdAt)}</span>
                    </span>
                    <span aria-hidden="true" className="text-[#94A3B8] dark:text-[#64748B]">•</span>
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar size={12} className="shrink-0" aria-hidden="true" />
                        <span>Updated {formatDate(location.updatedAt)}</span>
                    </span>
                </div>
            </div>
            <form method="dialog" className="modal-backdrop bg-[#0B1220]/5 backdrop-blur-[0.5px]">
                <button>close</button>
            </form>
        </dialog>
    );
};

export default LocationActionModal;
