import { useCallback, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';

const LocationImageModal = ({ modalRef, images = [] }) => {
    const validImages = useMemo(
        () => (Array.isArray(images) ? images.filter(Boolean) : []),
        [images]
    );
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);
    const touchStartXRef = useRef(null);
    const transformRef = useRef(null);

    const hasImages = validImages.length > 0;
    const hasMultiple = validImages.length > 1;
    const safeIndex = hasImages ? Math.min(selectedIndex, validImages.length - 1) : 0;
    const activeImage = hasImages ? validImages[safeIndex] : null;

    const resetZoom = useCallback(() => {
        transformRef.current?.resetTransform(0);
        setIsZoomed(false);
    }, []);

    const showPrev = useCallback(() => {
        if (!hasMultiple) return;
        resetZoom();
        setSelectedIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
    }, [hasMultiple, resetZoom, validImages.length]);

    const showNext = useCallback(() => {
        if (!hasMultiple) return;
        resetZoom();
        setSelectedIndex((prev) => (prev + 1) % validImages.length);
    }, [hasMultiple, resetZoom, validImages.length]);

    const handleSelectIndex = (index) => {
        resetZoom();
        setSelectedIndex(index);
    };

    const handleKeyDown = (e) => {
        if (!hasMultiple) return;
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            showPrev();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            showNext();
        }
    };

    const handleTouchStart = (e) => {
        if (!hasMultiple || isZoomed || e.touches.length !== 1) {
            touchStartXRef.current = null;
            return;
        }
        touchStartXRef.current = e.touches[0].clientX;
    };

    const handleTouchMove = (e) => {
        if (e.touches.length > 1) {
            touchStartXRef.current = null;
        }
    };

    const handleTouchEnd = (e) => {
        if (!hasMultiple || isZoomed || touchStartXRef.current === null) return;
        const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(deltaX) < 40) return;
        if (deltaX > 0) {
            showPrev();
        } else {
            showNext();
        }
    };

    return (
        <dialog
            ref={modalRef}
            aria-label="Location photos"
            className="modal"
            onKeyDown={handleKeyDown}
            onClose={resetZoom}
            onContextMenu={(e) => e.preventDefault()}
        >
            <div className="modal-box w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-0 shadow-2xl dark:border-[#1E293B] dark:bg-[#111C2E]">
                {/* Photo-first stage */}
                <div
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="relative flex aspect-[4/3] max-h-[65dvh] w-full items-center justify-center overflow-hidden bg-[#F8FAFC] dark:bg-[#0B1220]"
                >
                    {hasMultiple && (
                        <span
                            aria-live="polite"
                            className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-sm"
                        >
                            {safeIndex + 1} / {validImages.length}
                        </span>
                    )}

                    <form method="dialog" className="absolute right-3 top-3 z-10">
                        <button
                            type="submit"
                            aria-label="Close photo viewer"
                            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2  motion-reduce:transition-none ${
                                activeImage
                                    ? 'bg-white/10 text-white backdrop-blur-lg hover:bg-black/70'
                                    : 'border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:border-[#1E293B] dark:bg-[#111C2E] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F1F5F9]'
                            }`}
                        >
                            <X aria-hidden="true" size={18} strokeWidth={2} />
                        </button>
                    </form>

                    {activeImage ? (
                        <TransformWrapper
                            ref={transformRef}
                            initialScale={1}
                            minScale={1}
                            maxScale={4}
                            centerOnInit
                            centerZoomedOut
                            doubleClick={{ mode: 'toggle', step: 2.5 }}
                            wheel={{ step: 0.2 }}
                            pinch={{ step: 5 }}
                            panning={{ disabled: !isZoomed }}
                            onTransform={(_, state) => setIsZoomed(state.scale > 1.01)}
                        >
                            <TransformComponent
                                wrapperStyle={{ width: '100%', height: '100%' }}
                                contentStyle={{
                                    width: '100%',
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <img
                                    src={activeImage}
                                    alt={`Location photo ${safeIndex + 1} of ${validImages.length}`}
                                    loading="lazy"
                                    decoding="async"
                                    draggable={false}
                                    className={`h-full w-full select-none object-contain ${
                                        isZoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
                                    }`}
                                />
                            </TransformComponent>
                        </TransformWrapper>
                    ) : (
                        <div className="flex flex-col items-center gap-2.5 px-6 text-center">
                            <span
                                aria-hidden="true"
                                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] dark:border-[#1E293B] dark:bg-[#111C2E] dark:text-[#94A3B8]"
                            >
                                <ImageOff size={20} strokeWidth={1.75} />
                            </span>
                            <p className="text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">
                                No photos available
                            </p>
                        </div>
                    )}

                    {hasMultiple && (
                        <>
                            <button
                                type="button"
                                onClick={showPrev}
                                aria-label="Previous photo"
                                className="absolute left-3 top-1/2 z-10 hidden sm:inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white backdrop-blur-sm transition-[transform,background-color] duration-150 hover:bg-black/65 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] motion-reduce:transition-none"
                            >
                                <ChevronLeft aria-hidden="true" size={20} strokeWidth={2} />
                            </button>
                            <button
                                type="button"
                                onClick={showNext}
                                aria-label="Next photo"
                                className="absolute right-3 top-1/2 z-10 hidden sm:inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white backdrop-blur-sm transition-[transform,background-color] duration-150 hover:bg-black/65 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] motion-reduce:transition-none"
                            >
                                <ChevronRight aria-hidden="true" size={20} strokeWidth={2} />
                            </button>
                        </>
                    )}
                </div>

                {/* Minimal thumbnail strip */}
                {hasMultiple && (
                    <div className="flex items-center gap-2 overflow-x-auto border-t border-[#E2E8F0] bg-white px-3 py-3 dark:border-[#1E293B] dark:bg-[#111C2E]">
                        {validImages.map((image, index) => {
                            const isActive = index === safeIndex;
                            return (
                                <button
                                    key={`${image}-${index}`}
                                    type="button"
                                    onClick={() => handleSelectIndex(index)}
                                    aria-label={`View photo ${index + 1}`}
                                    aria-pressed={isActive}
                                    className={`h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl transition-[opacity,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 motion-reduce:transition-none dark:focus-visible:ring-offset-[#111C2E] sm:h-14 sm:w-14 ${
                                        isActive
                                            ? 'opacity-100 ring-2 ring-[#047857] ring-offset-2 ring-offset-white dark:ring-[#34D399] dark:ring-offset-[#111C2E]'
                                            : 'opacity-55 hover:opacity-90'
                                    }`}
                                >
                                    <img
                                        src={image}
                                        alt={`Thumbnail ${index + 1}`}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className="h-full w-full select-none object-cover"
                                    />
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Click outside to close */}
            <form method="dialog" className="modal-backdrop  bg-[#0B1220]/75 backdrop-blur-[2px]">
                <button>close</button>
            </form>
        </dialog>
    );
};

export default LocationImageModal;