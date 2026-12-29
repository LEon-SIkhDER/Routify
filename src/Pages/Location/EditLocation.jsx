import axios from 'axios';
import { Image, Link2, MapPin, Minus, Pencil, Plus, UserRound } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../utils/axiosInstance';
import AuthContext from '../../Context/AuthContext';

const EditLocation = ({ location, actionModalRef }) => {
    const modalRef = useRef(null);
    const imageRef = useRef(null);
    const queryClient = useQueryClient();



    const [images, setImages] = useState(location?.images || []);

    useEffect(() => {
        setImages(location?.images || []);
    }, [location]);

    const handleOpenEdit = () => {
        actionModalRef?.current?.close();
        setImages(location?.images || []);
        modalRef.current?.showModal();
    };

    const handleImageFiles = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        setImages((prev) => [...prev, ...files]);
        e.target.value = "";
    };

    const handleRemoveImage = (indexToRemove) => {
        setImages((prev) => prev.filter((_, index) => index !== indexToRemove));
    };

    const getPreviewUrl = (item) => {
        if (item instanceof File) {
            return URL.createObjectURL(item);
        }
        return item?.image;
    };

    const handleEditLocation = async (e) => {
        e.preventDefault();
        if (!location?._id) return;

        modalRef.current?.close();
        const toastId = toast.loading("Updating location...");

        const locationName = e.target.locationName.value.trim();
        const description = e.target.description.value.trim();
        const mapUrl = e.target.mapUrl.value.trim();
        const owner = e.target.owner.value.trim();

        try {
            const finalImages = await Promise.all(
                images.map(async (item) => {
                    if (!(item instanceof File)) {
                        return item;
                    }
                    const formData = new FormData();
                    formData.append("file", item);
                    formData.append("upload_preset", import.meta.env.VITE_UPLOAD_PRESET);
                    const { data } = await axios.post(
                        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUD_NAME}/image/upload`,
                        formData
                    );
                    return {
                        image: data.secure_url,
                        public_id: data.public_id,
                    };
                })
            );

            const mapObject = {
                locationName,
                owner,
                mapUrl,
                images: finalImages,
                description,
            };

            const { data: result } = await axiosInstance.patch(`/location/${location._id}`, mapObject);
            if (!result.matchedCount) {
                throw new Error("Update failed");
            }

            await queryClient.invalidateQueries({ queryKey: ["locations"] });
            toast.success("Updated Successfully", { id: toastId });
            queryClient.invalidateQueries({ queryKey: ["coordinates"] });
            queryClient.invalidateQueries({queryKey: ['owners']});
            queryClient.invalidateQueries({ queryKey: ["profile-info"] });
        } catch (error) {
            modalRef.current?.showModal();
            toast.error(error.message || "Something went wrong", { id: toastId });
        }
    };

    return (
        <>
            <dialog ref={modalRef} className="modal">
                <div className="modal-box p-0 rounded-2xl">
                    <form method="dialog">
                        <button
                            type="submit"
                            aria-label="Close modal"
                            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                        >
                            ✕
                        </button>
                    </form>
                    <div className="w-full max-w-md rounded-2xl">
                        <form
                            key={location?._id}
                            onSubmit={handleEditLocation}
                            className="space-y-3 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-4 sm:p-8 shadow-sm"
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#065F46] text-[#047857] dark:text-[#34D399] shrink-0"
                                    aria-hidden="true"
                                >
                                    <MapPin className="w-5 h-5" strokeWidth={2} />
                                </span>
                                <div>
                                    <h2 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                                        Edit location
                                    </h2>
                                    <p className="mt-1 text-sm text-[#64748B] dark:text-[#CBD5E1]">
                                        Update this place's photos, link, or details.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label
                                        htmlFor={`edit-image-${location?._id}`}
                                        className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                                    >
                                        <Image className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                        Location image
                                    </label>
                                    {images.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => imageRef.current?.click()}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#064E3B]/40 dark:hover:bg-[#064E3B]/70 px-2.5 py-1 text-xs font-medium text-[#047857] dark:text-[#34D399] transition-all active:scale-[0.97] cursor-pointer"
                                        >
                                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                                            Add More
                                        </button>
                                    )}
                                </div>

                                <div className="w-full text-[#111c2e] flex rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] p-4 text-sm dark:text-[#CBD5E1] transition-colors">
                                    {images.length > 0 ? (
                                        <div className="overflow-x-auto flex gap-2">
                                            {images.map((item, index) => {
                                                const previewUrl = getPreviewUrl(item);
                                                return (
                                                    <div key={`${previewUrl}-${index}`} className="relative shrink-0">
                                                        <img
                                                            src={previewUrl}
                                                            alt={`Location ${index + 1}`}
                                                            className="h-20 w-20 object-cover rounded-lg border border-[#E2E8F0] dark:border-[#334155]"
                                                        />
                                                        <button
                                                            onClick={() => handleRemoveImage(index)}
                                                            type="button"
                                                            aria-label="Remove image"
                                                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#0B1220]/75 hover:bg-[#DC2626] text-white backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-sm transition-colors active:scale-90 cursor-pointer"
                                                        >
                                                            <Minus className="w-3 h-3" strokeWidth={2.5} />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            <button
                                                type="button"
                                                onClick={() => imageRef.current?.click()}
                                                aria-label="Add more images"
                                                className="h-20 w-20 rounded-lg border border-dashed border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5]/60 hover:bg-[#ECFDF5] dark:bg-[#064E3B]/20 dark:hover:bg-[#064E3B]/40 flex items-center justify-center shrink-0 transition-colors active:scale-95 cursor-pointer"
                                            >
                                                <Plus className="w-6 h-6 text-[#047857] dark:text-[#34D399]" strokeWidth={2.5} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => imageRef.current?.click()}
                                            aria-label="Upload images"
                                            className="group w-full flex items-center justify-center py-2 cursor-pointer"
                                        >
                                            <span className="w-12 h-12 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#065F46] flex items-center justify-center shadow-sm group-hover:scale-105 group-active:scale-95 transition-transform">
                                                <Plus className="w-6 h-6 text-[#047857] dark:text-[#34D399]" strokeWidth={2.5} />
                                            </span>
                                        </button>
                                    )}
                                </div>

                                <input
                                    ref={imageRef}
                                    onChange={handleImageFiles}
                                    id={`edit-image-${location?._id}`}
                                    type="file"
                                    name="images"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                />
                            </div>

                            <div className="space-y-1">
                                <label
                                    htmlFor={`edit-locationName-${location?._id}`}
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                                >
                                    <MapPin className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                    Location Name
                                </label>
                                <input
                                    id={`edit-locationName-${location?._id}`}
                                    type="text"
                                    name="locationName"
                                    defaultValue={location?.locationName || ""}
                                    placeholder="Enter the name of location"
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20"
                                />
                            </div>

                            <div className="space-y-1">
                                <label
                                    htmlFor={`edit-mapUrl-${location?._id}`}
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                                >
                                    <Link2 className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                    Google Maps URL
                                </label>
                                <input
                                    required
                                    id={`edit-mapUrl-${location?._id}`}
                                    type="url"
                                    name="mapUrl"
                                    defaultValue={location?.mapUrl || ""}
                                    placeholder="https://maps.app.goo.gl/..."
                                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20"
                                />
                            </div>

                            <div className="space-y-1">
                                <label
                                    htmlFor={`edit-owner-${location?._id}`}
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                                >
                                    <UserRound className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                    Owner Name (optional)
                                </label>
                                <input
                                    id={`edit-owner-${location?._id}`}
                                    type="text"
                                    name="owner"
                                    defaultValue={location?.owner || ""}
                                    placeholder="Enter owner name"
                                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20"
                                />
                            </div>

                            <div className="space-y-1">
                                <label
                                    htmlFor={`edit-description-${location?._id}`}
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                                >
                                    <Image className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                    Description (optional)
                                </label>
                                <textarea
                                    id={`edit-description-${location?._id}`}
                                    name="description"
                                    defaultValue={location?.description || ""}
                                    placeholder="Write something about this location..."
                                    rows={3}
                                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] px-4 py-3 text-sm font-semibold text-white dark:text-[#0B1220] transition active:scale-[0.99] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#047857]/25 dark:focus:ring-[#34D399]/30"
                            >
                                Update Location
                            </button>
                        </form>
                    </div>
                </div>
            </dialog>

            <button
                type="button"
                onClick={handleOpenEdit}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#064E3B]/40 dark:hover:bg-[#064E3B]/70 px-3 text-xs font-semibold whitespace-nowrap text-[#047857] dark:text-[#34D399] transition-all active:scale-[0.98] cursor-pointer"
            >
                <Pencil size={14} className="shrink-0" />
                <span>Edit</span>
            </button>
        </>
    );
};

export default EditLocation;
