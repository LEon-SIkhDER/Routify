import { Trash2, X } from "lucide-react";
import PlaceThumbnail from "../../Components/PlaceThumbnail/PlaceThumbnail";

const LocationBulkDeleteModal = ({
    modalRef,
    selectedLocations,
    onClose,
    onConfirmDelete,
    isDeleting,
}) => {
    const selectedCount = selectedLocations.length;

    const closeModal = () => {
        if (isDeleting) return;
        modalRef?.current?.close();
        onClose?.();
    };

    return (
        <dialog
            ref={modalRef}
            onCancel={(e) => {
                if (isDeleting) {
                    e.preventDefault();
                    return;
                }
                onClose?.();
            }}
            aria-labelledby="delete-locations-title"
            aria-describedby="delete-locations-desc"
            className="modal modal-bottom sm:modal-middle"
        >
            <div className="modal-box w-full max-w-md overflow-hidden rounded-t-2xl border border-[#E2E8F0] bg-white p-0 text-[#0F172A] shadow-2xl dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] sm:rounded-2xl">
                <div className="p-5 sm:p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <span
                                aria-hidden="true"
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] dark:border-[#9F1239]/60 dark:bg-[#881337]/30 dark:text-[#FB7185]"
                            >
                                <Trash2 className="h-5 w-5" strokeWidth={2} />
                            </span>

                            <div className="min-w-0">
                                <h2
                                    id="delete-locations-title"
                                    className="text-base font-semibold tracking-tight sm:text-lg"
                                >
                                    Delete Locations
                                </h2>
                                <p
                                    id="delete-locations-desc"
                                    className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]"
                                >
                                    {selectedCount > 1
                                        ? `Permanently delete ${selectedCount} selected locations and any matching route history?`
                                        : "Permanently delete this location and any matching route history?"}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={isDeleting}
                            aria-label="Close delete dialog"
                            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-40 dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F1F5F9]"
                        >
                            <X aria-hidden="true" className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Selected items preview */}
                    {selectedCount > 0 && (
                        <div className="mt-4 max-h-60 space-y-2 overflow-y-auto pr-0.5">
                            {selectedLocations.map((loc) => (
                                <div
                                    key={loc._id}
                                    className="flex items-center gap-3 rounded-xl border border-[#FDA4AF]/70 bg-[#FFF1F2]/60 p-2.5 dark:border-[#9F1239]/60 dark:bg-[#881337]/20"
                                >
                                    <PlaceThumbnail location={loc} />

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] sm:text-sm">
                                            {loc.locationName || "Unnamed place"}
                                        </p>
                                        <p className="truncate text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                                            {loc.owner || loc.description || "Saved location"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-5 py-4 dark:border-[#1E293B] dark:bg-[#0B1220]/40 sm:flex-row sm:justify-end sm:px-6">
                    <button
                        type="button"
                        onClick={closeModal}
                        disabled={isDeleting}
                        className="min-h-[44px] cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirmDelete}
                        disabled={selectedCount === 0 || isDeleting}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#E11D48] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#BE123C] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#FB7185] dark:text-[#0B1220] dark:hover:bg-[#FDA4AF]"
                    >
                        <Trash2 aria-hidden="true" size={15} />
                        {isDeleting
                            ? "Deleting..."
                            : selectedCount > 1
                                ? `Delete (${selectedCount})`
                                : "Delete"}
                    </button>
                </div>
            </div>

            <div
                className="modal-backdrop bg-[#0B1220]/45 backdrop-blur-[1px]"
                onClick={closeModal}
            />
        </dialog>
    );
};

export default LocationBulkDeleteModal;
