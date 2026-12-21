import { useCallback, useLayoutEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import toast from "react-hot-toast";
import { Check, Crop, Loader2, X } from "lucide-react";

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const MAX_OUTPUT_SIZE = 800;

const loadImage = (src) =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = src;
    });

const getOutputFileName = (originalName, mimeType) => {
    const baseName = (originalName || "avatar").replace(/\.[^/.]+$/, "") || "avatar";
    const ext = mimeType === "image/png" ? "png" : "jpg";
    return `${baseName}-square.${ext}`;
};

const createCroppedSquareFile = async (imageSrc, pixelCrop, fileName, fileType) => {
    const image = await loadImage(imageSrc);
    const side = Math.max(
        1,
        Math.min(MAX_OUTPUT_SIZE, Math.round(Math.min(pixelCrop.width, pixelCrop.height)))
    );

    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = side;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Canvas context unavailable");
    }

    const outputMime = fileType === "image/png" ? "image/png" : "image/jpeg";
    if (outputMime === "image/jpeg") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, side, side);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        side,
        side
    );

    const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
            (result) => {
                if (result) {
                    resolve(result);
                } else {
                    reject(new Error("Failed to create cropped image"));
                }
            },
            outputMime,
            outputMime === "image/jpeg" ? 0.92 : undefined
        );
    });

    return new File([blob], getOutputFileName(fileName, outputMime), {
        type: outputMime,
        lastModified: Date.now(),
    });
};

const ProfilePhotoCropModal = ({
    imageSrc,
    fileName = "avatar.jpg",
    fileType = "image/jpeg",
    onCancel,
    onComplete,
}) => {
    const dialogRef = useRef(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(MIN_ZOOM);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [isApplying, setIsApplying] = useState(false);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (!dialog.open) {
            dialog.showModal();
        }
        setIsDialogOpen(true);

        return () => {
            if (dialog.open) {
                dialog.close();
            }
        };
    }, []);

    const handleClose = useCallback(() => {
        if (isApplying) return;
        if (dialogRef.current?.open) {
            dialogRef.current.close();
        }
        onCancel?.();
    }, [isApplying, onCancel]);

    const handleDialogCancel = (event) => {
        event.preventDefault();
        handleClose();
    };

    const handleApplyCrop = async () => {
        if (isApplying || !croppedAreaPixels || !imageSrc) return;
        setIsApplying(true);

        try {
            const croppedFile = await createCroppedSquareFile(
                imageSrc,
                croppedAreaPixels,
                fileName,
                fileType
            );
            if (dialogRef.current?.open) {
                dialogRef.current.close();
            }
            onComplete?.(croppedFile);
        } catch (error) {
            console.error("Crop error:", error);
            toast.error("Could not crop image. Please try another photo.");
            setIsApplying(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="crop-photo-title"
            aria-describedby="crop-photo-desc"
            onCancel={handleDialogCancel}
            className="modal modal-bottom sm:modal-middle"
        >
            <div className="modal-box w-full max-w-md overflow-hidden rounded-t-2xl border border-[#E2E8F0] bg-white p-0 text-[#0F172A] shadow-2xl dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] sm:rounded-2xl">
                {/* Header */}
                <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 dark:border-[#1E293B]">
                    <div className="flex items-start gap-3">
                        <span
                            aria-hidden="true"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/50 dark:text-[#34D399]"
                        >
                            <Crop className="h-5 w-5" strokeWidth={2} />
                        </span>
                        <div className="min-w-0">
                            <h2
                                id="crop-photo-title"
                                className="text-base font-semibold tracking-tight"
                            >
                                Crop profile photo
                            </h2>
                            <p
                                id="crop-photo-desc"
                                className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]"
                            >
                                Drag to move · Pinch with two fingers to zoom
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isApplying}
                        aria-label="Cancel cropping"
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F1F5F9] dark:focus-visible:ring-[#34D399]"
                    >
                        <X aria-hidden="true" className="h-4 w-4" />
                    </button>
                </div>

                {/* Square Cropper Stage */}
                <div className="relative h-80 w-full touch-none overflow-hidden bg-[#0B1220] sm:h-96">
                    {isDialogOpen && imageSrc && (
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            minZoom={MIN_ZOOM}
                            maxZoom={MAX_ZOOM}
                            zoomSpeed={0.8}
                            zoomWithScroll
                            aspect={1}
                            cropShape="rect"
                            showGrid
                            restrictPosition
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                        />
                    )}
                </div>

                {/* Footer Actions */}
                <div className="grid grid-cols-2 gap-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-5 py-4 dark:border-[#1E293B] dark:bg-[#0B1220]/40">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isApplying}
                        className="min-h-[44px] cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:transform-none dark:border-[#334155] dark:bg-[#111C2E] dark:text-[#F1F5F9] dark:hover:bg-[#1E293B] dark:focus-visible:ring-[#34D399]"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleApplyCrop}
                        disabled={isApplying || !croppedAreaPixels}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#047857] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 motion-reduce:transition-none motion-reduce:transform-none dark:bg-[#34D399] dark:text-[#0B1220] dark:hover:bg-[#6EE7B7] dark:focus-visible:ring-[#34D399] dark:focus-visible:ring-offset-[#111C2E] ${
                            isApplying
                                ? "cursor-wait"
                                : "cursor-pointer disabled:cursor-not-allowed"
                        }`}
                    >
                        {isApplying ? (
                            <Loader2
                                aria-hidden="true"
                                className="h-4 w-4 animate-spin motion-reduce:animate-none"
                            />
                        ) : (
                            <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2.5} />
                        )}
                        <span>{isApplying ? "Cropping..." : "Apply"}</span>
                    </button>
                </div>
            </div>

            <div
                className="modal-backdrop bg-[#0B1220]/60 backdrop-blur-[2px]"
                onClick={handleClose}
            />
        </dialog>
    );
};

export default ProfilePhotoCropModal;
