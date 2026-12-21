import { useContext, useRef, useState } from "react";
import {
    Braces,
    Check,
    ChevronRight,
    Download,
    FileSpreadsheet,
    FileText,
    Loader2,
    MapPin,
    SlidersHorizontal,
    Table,
    User,
    X,
} from "lucide-react";
import toast from "react-hot-toast";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

const BATCH_SIZE = 3;

const exportFormats = [
    {
        id: "json",
        label: "JSON",
        description: "Structured backup of all your data",
        icon: Braces,
        available: true,
        recommended: true,
    },
    {
        id: "csv",
        label: "CSV",
        description: "Spreadsheet-ready table",
        icon: Table,
        available: false,
    },
    {
        id: "excel",
        label: "Excel",
        description: "Formatted .xlsx workbook",
        icon: FileSpreadsheet,
        available: false,
    },
    {
        id: "txt",
        label: "TXT",
        description: "Plain readable summary",
        icon: FileText,
        available: false,
    },
];

const includedItems = [
    { label: "Account", icon: User },
    { label: "Saved places", icon: MapPin },
    { label: "Preferences", icon: SlidersHorizontal },
];

const getLocalDateStamp = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const ExportData = () => {
    const { user, userLoading, settings } = useContext(AuthContext);

    const dialogRef = useRef(null);

    const [format, setFormat] = useState("json");
    const [isExporting, setIsExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState(null);

    const openModal = () => dialogRef.current?.showModal();

    const closeModal = () => {
        if (isExporting) return;
        dialogRef.current?.close();
    };

    const downloadJSON = async () => {
        if (!user?.email || userLoading || isExporting || format !== "json") {
            return;
        }

        setIsExporting(true);
        setExportProgress(null);

        try {
            const email = encodeURIComponent(user.email);

            // Fetch account (with safe fallback) and first page simultaneously
            const [{ data: account }, { data: firstPage }] = await Promise.all([
                axiosInstance.get(`/user?email=${email}`).catch(() => ({ data: null })),
                axiosInstance.get(
                    `/locations?email=${email}&locationName=&owner=&skip=0&limit=100&favoriteFirst=false`
                ),
            ]);

            if (!Array.isArray(firstPage?.result)) {
                throw new Error("Invalid locations response.");
            }

            const totalCount = Number(firstPage.totalCount);

            if (!Number.isFinite(totalCount) || totalCount < 0) {
                throw new Error("Invalid locations count.");
            }

            const pageSize = firstPage.result.length || 100;

            if (totalCount > 0 && firstPage.result.length === 0) {
                throw new Error("Could not retrieve saved locations.");
            }

            const savedPlaces = [...firstPage.result];
            setExportProgress({
                loaded: Math.min(totalCount, savedPlaces.length),
                total: totalCount,
            });

            const pageCount = Math.ceil(totalCount / pageSize);
            const remainingSkips = Array.from(
                { length: Math.max(0, pageCount - 1) },
                (_, index) => (index + 1) * pageSize
            );

            // Fetch remaining pages in small batches to avoid rate-limit/connection spikes
            for (let i = 0; i < remainingSkips.length; i += BATCH_SIZE) {
                const batchSkips = remainingSkips.slice(i, i + BATCH_SIZE);
                const batchResponses = await Promise.all(
                    batchSkips.map((skip) =>
                        axiosInstance.get(
                            `/locations?email=${email}&locationName=&owner=&skip=${skip}&limit=100&favoriteFirst=false`
                        )
                    )
                );

                for (const { data } of batchResponses) {
                    if (!Array.isArray(data?.result)) {
                        throw new Error("Invalid locations response.");
                    }
                    savedPlaces.push(...data.result);
                }

                setExportProgress({
                    loaded: Math.min(totalCount, savedPlaces.length),
                    total: totalCount,
                });
            }

            const exportData = {
                version: 1,
                exportedAt: new Date().toISOString(),
                account: account || {
                    name: user.displayName || "",
                    email: user.email,
                    photoURL: user.photoURL || "",
                },
                preferences: settings || {},
                savedPlaces,
            };

            const jsonData = JSON.stringify(exportData, null, 2);

            const blob = new Blob([jsonData], {
                type: "application/json;charset=utf-8",
            });

            const url = URL.createObjectURL(blob);

            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `routify-data-${getLocalDateStamp()}.json`;

            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();

            window.setTimeout(() => URL.revokeObjectURL(url), 1000);

            toast.success(
                savedPlaces.length > 0
                    ? `Exported ${savedPlaces.length} saved ${
                          savedPlaces.length === 1 ? "place" : "places"
                      }.`
                    : "Your account data has been exported."
            );

            dialogRef.current?.close();
        } catch (error) {
            console.error("Export error:", error);

            toast.error(
                error.response?.data?.message ||
                    error.message ||
                    "Could not export your data. Please try again."
            );
        } finally {
            setIsExporting(false);
            setExportProgress(null);
        }
    };

    const progressPercent =
        exportProgress && exportProgress.total > 0
            ? Math.min(100, Math.round((exportProgress.loaded / exportProgress.total) * 100))
            : null;

    return (
        <>
            <button
                type="button"
                onClick={openModal}
                className="group w-full flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC]/80 hover:bg-[#F1F5F9] dark:bg-[#0B1220]/70 dark:hover:bg-[#0B1220] hover:border-[#A7F3D0] dark:hover:border-[#065F46] px-3.5 py-3 text-left transition-all active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] dark:focus-visible:ring-[#34D399]"
            >
                <span className="flex items-center gap-3 min-w-0">
                    <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#047857] dark:text-[#34D399]"
                    >
                        <Download className="w-4 h-4" strokeWidth={2} />
                    </span>

                    <span className="min-w-0">
                        <span className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                            Export Your Data
                        </span>
                        <span className="block text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                            Download a copy of your account data
                        </span>
                    </span>
                </span>

                <ChevronRight
                    aria-hidden="true"
                    className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#94A3B8] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:transform-none"
                />
            </button>

            <dialog
                ref={dialogRef}
                aria-labelledby="export-data-title"
                aria-describedby="export-data-desc"
                onCancel={(event) => {
                    if (isExporting) {
                        event.preventDefault();
                    }
                }}
                className="modal modal-bottom sm:modal-middle"
            >
                <div className="modal-box w-full max-w-md overflow-hidden rounded-t-2xl border border-[#E2E8F0] bg-white p-0 text-[#0F172A] shadow-2xl dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] sm:rounded-2xl">
                    <div className="p-5 sm:p-6">
                        {/* Modal Header */}
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                                >
                                    <Download className="h-5 w-5" strokeWidth={2} />
                                </span>

                                <div>
                                    <h2
                                        id="export-data-title"
                                        className="text-base font-semibold tracking-tight sm:text-lg"
                                    >
                                        Export your data
                                    </h2>

                                    <p
                                        id="export-data-desc"
                                        className="mt-0.5 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-sm"
                                    >
                                        Download a portable copy of your Routify data.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={isExporting}
                                aria-label="Close export dialog"
                                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F1F5F9] dark:focus-visible:ring-[#34D399]"
                            >
                                <X aria-hidden="true" className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Included summary */}
                        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 dark:border-[#1E293B] dark:bg-[#0B1220]/70">
                            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                                Includes:
                            </span>
                            {includedItems.map(({ label, icon }) => {
                                const ItemIcon = icon;
                                return (
                                    <span
                                        key={label}
                                        className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#334155] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#CBD5E1]"
                                    >
                                        <ItemIcon
                                            aria-hidden="true"
                                            className="h-3 w-3 text-[#047857] dark:text-[#34D399]"
                                            strokeWidth={2}
                                        />
                                        {label}
                                    </span>
                                );
                            })}
                        </div>

                        {/* Format Selection */}
                        <fieldset className="mt-5 space-y-2">
                            <legend className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                                File format
                            </legend>

                            {exportFormats.map(
                                ({
                                    id,
                                    label,
                                    description,
                                    icon,
                                    available,
                                    recommended,
                                }) => {
                                    const Icon = icon;
                                    const selected = format === id;

                                    return (
                                        <label
                                            key={id}
                                            htmlFor={`export-format-${id}`}
                                            className={`relative flex min-h-14 w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors motion-reduce:transition-none ${
                                                selected
                                                    ? "border-[#10B981] bg-[#ECFDF5]/65 dark:border-[#059669] dark:bg-[#064E3B]/20"
                                                    : "border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#0B1220]/60"
                                            } ${
                                                available
                                                    ? "cursor-pointer hover:border-[#A7F3D0] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#047857] dark:hover:border-[#065F46] dark:has-[:focus-visible]:ring-[#34D399]"
                                                    : "cursor-not-allowed opacity-60"
                                            }`}
                                        >
                                            <input
                                                id={`export-format-${id}`}
                                                className="sr-only"
                                                type="radio"
                                                name="export-format"
                                                value={id}
                                                checked={selected}
                                                disabled={!available || isExporting}
                                                onChange={() => setFormat(id)}
                                            />

                                            <span
                                                aria-hidden="true"
                                                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                                    selected
                                                        ? "border-[#A7F3D0] bg-white text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                                                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#94A3B8]"
                                                }`}
                                            >
                                                <Icon className="h-4 w-4" strokeWidth={2} />
                                            </span>

                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-center gap-2 text-sm font-medium">
                                                    {label}

                                                    {recommended && (
                                                        <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#065F46] dark:bg-[#064E3B] dark:text-[#A7F3D0]">
                                                            Recommended
                                                        </span>
                                                    )}

                                                    {!available && (
                                                        <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-medium text-[#64748B] dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#94A3B8]">
                                                            Soon
                                                        </span>
                                                    )}
                                                </span>

                                                <span className="mt-0.5 block text-xs text-[#64748B] dark:text-[#94A3B8]">
                                                    {description}
                                                </span>
                                            </span>

                                            {selected && (
                                                <span
                                                    aria-hidden="true"
                                                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#047857] text-white dark:bg-[#34D399] dark:text-[#0B1220]"
                                                >
                                                    <Check className="h-3 w-3" strokeWidth={2.75} />
                                                </span>
                                            )}
                                        </label>
                                    );
                                }
                            )}
                        </fieldset>

                        {/* Live Export Progress */}
                        {isExporting && (
                            <div
                                aria-live="polite"
                                className="mt-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 px-3.5 py-2.5 dark:border-[#065F46] dark:bg-[#064E3B]/20"
                            >
                                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#065F46] dark:text-[#A7F3D0]">
                                    <span>
                                        {exportProgress && exportProgress.total > 0
                                            ? `Fetching saved places · ${exportProgress.loaded} / ${exportProgress.total}`
                                            : "Preparing your export..."}
                                    </span>
                                    {progressPercent !== null && (
                                        <span className="tabular-nums">{progressPercent}%</span>
                                    )}
                                </div>

                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#D1FAE5] dark:bg-[#064E3B]">
                                    <div
                                        className={`h-full rounded-full bg-[#047857] transition-[width] duration-200 motion-reduce:transition-none dark:bg-[#34D399] ${
                                            progressPercent === null ? "w-1/3 animate-pulse" : ""
                                        }`}
                                        style={
                                            progressPercent !== null
                                                ? { width: `${progressPercent}%` }
                                                : undefined
                                        }
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Modal Footer */}
                    <div className="flex flex-col-reverse gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-5 py-4 dark:border-[#1E293B] dark:bg-[#0B1220]/40 sm:flex-row sm:justify-end sm:px-6">
                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={isExporting}
                            className="min-h-[44px] cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:transform-none dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:focus-visible:ring-[#34D399]"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={downloadJSON}
                            disabled={isExporting || userLoading || !user?.email}
                            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#047857] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.99] disabled:opacity-60 motion-reduce:transition-none motion-reduce:transform-none dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7] dark:focus-visible:ring-[#34D399] dark:focus-visible:ring-offset-[#111C2E] ${
                                isExporting
                                    ? "cursor-wait"
                                    : "cursor-pointer disabled:cursor-not-allowed"
                            }`}
                        >
                            {isExporting ? (
                                <Loader2
                                    aria-hidden="true"
                                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                />
                            ) : (
                                <Download aria-hidden="true" className="h-4 w-4" />
                            )}

                            <span>{isExporting ? "Exporting..." : "Download JSON"}</span>
                        </button>
                    </div>
                </div>

                <div
                    className="modal-backdrop bg-[#0B1220]/50 backdrop-blur-[2px]"
                    onClick={closeModal}
                />
            </dialog>
        </>
    );
};

export default ExportData;
