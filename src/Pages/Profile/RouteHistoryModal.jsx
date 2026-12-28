import { FlaskConical, Info, Navigation, Route, X } from "lucide-react";

const RouteHistoryModal = ({ dialogRef, onConfirm }) => {
    const closeModal = () => {
        dialogRef?.current?.close();
    };

    const handleConfirm = () => {
        closeModal();
        onConfirm?.();
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="route-history-title"
            aria-describedby="route-history-desc"
            className="modal modal-bottom sm:modal-middle"
        >
            <div className="modal-box w-full max-w-md overflow-hidden rounded-t-2xl border border-[#E2E8F0] bg-white p-0 text-[#0F172A] shadow-2xl dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] sm:rounded-2xl">
                <div className="p-5 sm:p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <span
                                aria-hidden="true"
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                            >
                                <Route className="h-5 w-5" strokeWidth={2} />
                            </span>

                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="route-history-title"
                                        className="text-base font-semibold tracking-tight sm:text-lg"
                                    >
                                        Route History Tracking
                                    </h2>
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#B45309] dark:border-[#92400E]/60 dark:bg-[#78350F]/30 dark:text-[#FCD34D]">
                                        <FlaskConical aria-hidden="true" className="h-3 w-3" strokeWidth={2.2} />
                                        Beta
                                    </span>
                                </div>

                                <p
                                    id="route-history-desc"
                                    className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-sm"
                                >
                                    How activity tracking works in Routify.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={closeModal}
                            aria-label="Close route history dialog"
                            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] motion-reduce:transition-none dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F1F5F9] dark:focus-visible:ring-[#34D399]"
                        >
                            <X aria-hidden="true" className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Details */}
                    <div className="mt-5 space-y-3">
                        <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0B1220]/70">
                            <span
                                aria-hidden="true"
                                className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                            >
                                <Navigation className="h-3.5 w-3.5" strokeWidth={2.2} />
                            </span>
                            <div className="min-w-0 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1] sm:text-[13px]">
                                <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                    Tracked from the Route button
                                </p>
                                <p className="mt-0.5 text-[#64748B] dark:text-[#94A3B8]">
                                    History is recorded whenever you click the{" "}
                                    <span className="font-medium text-[#0F172A] dark:text-[#E2E8F0]">
                                        Route
                                    </span>{" "}
                                    button on a saved location. It does not track your live GPS
                                    location in the background.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0B1220]/70">
                            <span
                                aria-hidden="true"
                                className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#94A3B8]"
                            >
                                <Info className="h-3.5 w-3.5" strokeWidth={2.2} />
                            </span>
                            <div className="min-w-0 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1] sm:text-[13px]">
                                <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                    Accuracy &amp; limitations
                                </p>
                                <ul className="mt-1 list-disc space-y-1 pl-4 text-[#64748B] dark:text-[#94A3B8]">
                                    <li>
                                        Clicking Route only logs your intent to navigate—it cannot
                                        confirm if you completed the trip or actually visited the
                                        place.
                                    </li>
                                    <li>
                                        Opening directions from Google Maps directly or outside
                                        Routify will not be tracked.
                                    </li>
                                    <li>
                                        Accidental clicks or duplicate taps may appear in your
                                        history.
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A]/80 bg-[#FFFBEB]/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#92400E] dark:border-[#92400E]/50 dark:bg-[#78350F]/20 dark:text-[#FDE68A]">
                            <FlaskConical
                                aria-hidden="true"
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FCD34D]"
                                strokeWidth={2}
                            />
                            <p>
                                <span className="font-semibold">Beta version:</span> This feature is
                                still being improved, and tracking behavior or history details may
                                change in future updates.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-5 py-4 dark:border-[#1E293B] dark:bg-[#0B1220]/40 sm:flex-row sm:justify-end sm:px-6">
                    <button
                        type="button"
                        onClick={closeModal}
                        className="min-h-[44px] cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:focus-visible:ring-[#34D399]"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#047857] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7] dark:focus-visible:ring-[#34D399] dark:focus-visible:ring-offset-[#111C2E]"
                    >
                        Agree &amp; Continue
                    </button>
                </div>
            </div>

            <div
                className="modal-backdrop bg-[#0B1220]/50 backdrop-blur-[2px]"
                onClick={closeModal}
            />
        </dialog>
    );
};

export default RouteHistoryModal;
