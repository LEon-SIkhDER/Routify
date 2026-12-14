import React, { useState } from 'react';

const LocationImageModal = ({ modalRef, images = [] }) => {
    const [selectedImage, setSelectedImage] = useState(null);

    const activeImage = images.includes(selectedImage)
        ? selectedImage
        : images[0];

    return (
        <dialog
            ref={modalRef}
            className="modal"
            onContextMenu={(e) => e.preventDefault()}
        >
            <div className="modal-box w-[calc(100%-2rem)] max-w-lg p-4 rounded-2xl">

                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">
                        Location Images
                    </h3>

                    <form method="dialog">
                        <button className="btn btn-sm btn-circle btn-ghost">
                            ✕
                        </button>
                    </form>
                </div>

                {/* Main Preview */}
                {activeImage ? (
                    <div className="w-full h-64 bg-base-200 rounded-xl overflow-hidden flex items-center justify-center">
                        <img
                            src={activeImage}
                            alt="Selected location"
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="w-full h-full object-contain select-none"
                        />
                    </div>
                ) : (
                    <div className="h-64 flex items-center justify-center bg-base-200 rounded-xl">
                        <p className="text-sm opacity-60">
                            No images available
                        </p>
                    </div>
                )}

                {/* Image Thumbnails */}
                {images.length > 0 && (
                    <div className="mt-4">
                        <p className="text-sm font-semibold mb-2">
                            All Images ({images.length})
                        </p>

                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {images.map((image, index) => (
                                <button
                                    key={`${image}-${index}`}
                                    type="button"
                                    onClick={() => setSelectedImage(image)}
                                    aria-label={`View image ${index + 1}`}
                                    aria-pressed={activeImage === image}
                                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all
                                        ${activeImage === image
                                            ? 'border-primary'
                                            : 'border-transparent opacity-70'
                                        }`}
                                >
                                    <img
                                        src={image}
                                        alt={`Location ${index + 1}`}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className="w-full h-full object-cover select-none"
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Click outside to close */}
            <form method="dialog" className="modal-backdrop">
                <button>close</button>
            </form>
        </dialog>
    );
};

export default LocationImageModal;