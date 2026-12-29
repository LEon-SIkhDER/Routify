import { useContext, useEffect, useImperativeHandle, useRef, useState } from "react";
import { updateProfile } from "firebase/auth";
import axios from "axios";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Home, Lock, Mail, Pencil, Upload, UserRound, X } from "lucide-react";
import { auth } from "../../../firebase.init";
import AuthContext from "../../Context/AuthContext";
import useUser from "../../Hooks/useUser";
import axiosInstance from "../../utils/axiosInstance";
import ProfilePhotoCropModal from "./ProfilePhotoCropModal";

const ProfileEdit = ({ ref }) => {
    const { user, refreshUser } = useContext(AuthContext);
    const { user: dbUser } = useUser();
    const queryClient = useQueryClient();
    const modalRef = useRef(null);
    const fileInputRef = useRef(null);
    const objectUrlRef = useRef(null);
    const pendingCropUrlRef = useRef(null);
    const quickPhotoModeRef = useRef(false);

    const [displayName, setDisplayName] = useState(user?.displayName || "");
    const [homeAddress, setHomeAddress] = useState(dbUser?.homeAddress || "");
    const [photoPreview, setPhotoPreview] = useState(user?.photoURL || "");
    const [photoFile, setPhotoFile] = useState(null);
    const [pendingCrop, setPendingCrop] = useState(null);
    const [saving, setSaving] = useState(false);

    const revokeObjectUrl = () => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
    };

    const revokePendingCropUrl = () => {
        if (pendingCropUrlRef.current) {
            URL.revokeObjectURL(pendingCropUrlRef.current);
            pendingCropUrlRef.current = null;
        }
    };

    useEffect(() => {
        return () => {
            revokeObjectUrl();
            revokePendingCropUrl();
        };
    }, []);

    useEffect(() => {
        if (!modalRef.current?.open) {
            setHomeAddress(dbUser?.homeAddress || "");
        }
    }, [dbUser?.homeAddress]);

    const handleOpen = () => {
        quickPhotoModeRef.current = false;
        revokeObjectUrl();
        revokePendingCropUrl();
        setPendingCrop(null);
        setDisplayName(user?.displayName || "");
        setHomeAddress(dbUser?.homeAddress || "");
        setPhotoPreview(user?.photoURL || "");
        setPhotoFile(null);
        modalRef.current?.showModal();
    };

    const handleOpenPhotoPicker = () => {
        if (saving) return;
        if (!auth.currentUser) {
            toast.error("User session not found");
            return;
        }
        quickPhotoModeRef.current = true;
        fileInputRef.current?.click();
    };

    const openModalPhotoPicker = () => {
        quickPhotoModeRef.current = false;
        fileInputRef.current?.click();
    };

    useImperativeHandle(ref, () => ({
        open: handleOpen,
        openPhotoPicker: handleOpenPhotoPicker,
    }));

    const uploadPhotoToCloudinary = async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", import.meta.env.VITE_UPLOAD_PRESET);
        const { data } = await axios.post(
            `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUD_NAME}/image/upload`,
            formData
        );
        return data.secure_url;
    };

    const handlePhotoFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = "";

        if (!file.type.startsWith("image/")) {
            quickPhotoModeRef.current = false;
            toast.error("Please select a valid image file");
            return;
        }

        if (file.size > 20 * 1024 * 1024) {
            quickPhotoModeRef.current = false;
            toast.error("Image must be smaller than 20MB");
            return;
        }

        revokePendingCropUrl();
        const rawUrl = URL.createObjectURL(file);
        pendingCropUrlRef.current = rawUrl;
        setPendingCrop({
            src: rawUrl,
            fileName: file.name,
            fileType: file.type,
        });
    };

    const handleCropCancel = () => {
        quickPhotoModeRef.current = false;
        revokePendingCropUrl();
        setPendingCrop(null);
    };

    const savePhotoOnly = async (croppedFile) => {
        if (!auth.currentUser) {
            toast.error("User session not found");
            return;
        }

        setSaving(true);
        const toastId = toast.loading("Updating profile photo...");

        try {
            const finalPhotoURL = await uploadPhotoToCloudinary(croppedFile);

            await updateProfile(auth.currentUser, {
                photoURL: finalPhotoURL,
            });

            const existingName = (user?.displayName || auth.currentUser.displayName || "").trim();
            const { data: result } = await axiosInstance.patch("/user", {
                email: user?.email || auth.currentUser.email,
                displayName: existingName,
                photoURL: finalPhotoURL,
            });
            if (!result?.matchedCount) {
                throw new Error("Failed to update user record");
            }
            queryClient.invalidateQueries({ queryKey: ["user"] });
            toast.success("Profile photo updated", { id: toastId });

            revokeObjectUrl();
            setPhotoFile(null);
            setPhotoPreview(finalPhotoURL);
            refreshUser?.();
        } catch (error) {
            toast.error(error.message || "Failed to update profile photo", { id: toastId });
        } finally {
            setSaving(false);
        }
    };

    const handleCropComplete = (croppedFile) => {
        const isQuickPhoto = quickPhotoModeRef.current;
        quickPhotoModeRef.current = false;
        revokePendingCropUrl();
        setPendingCrop(null);

        if (isQuickPhoto) {
            savePhotoOnly(croppedFile);
            return;
        }

        revokeObjectUrl();
        const previewUrl = URL.createObjectURL(croppedFile);
        objectUrlRef.current = previewUrl;
        setPhotoFile(croppedFile);
        setPhotoPreview(previewUrl);
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        if (!auth.currentUser) {
            toast.error("User session not found");
            return;
        }

        const trimmedName = displayName.trim();
        if (!trimmedName) {
            toast.error("Display name is required");
            return;
        }
        const trimmedHomeAddress = homeAddress.trim();

        modalRef.current?.close();
        setSaving(true);
        const toastId = toast.loading("Updating profile...");

        try {
            let finalPhotoURL = user?.photoURL || "";

            if (photoFile) {
                finalPhotoURL = await uploadPhotoToCloudinary(photoFile);
            }

            const { data: result } = await axiosInstance.patch("/user", {
                email: user?.email || auth.currentUser.email,
                displayName: trimmedName,
                photoURL: finalPhotoURL,
                homeAddress: trimmedHomeAddress,
            });
            if (!result?.matchedCount) {
                throw new Error("Failed to update user record");
            }

            await updateProfile(auth.currentUser, {
                displayName: trimmedName,
                photoURL: finalPhotoURL,
            });

            queryClient.invalidateQueries({ queryKey: ["user"] });
            queryClient.invalidateQueries({ queryKey: ["coordinates"] });

            revokeObjectUrl();
            setPhotoFile(null);
            setPhotoPreview(finalPhotoURL);
            refreshUser?.();
            toast.success("Profile updated", { id: toastId });
        } catch (error) {
            modalRef.current?.showModal();
            toast.error(error?.response?.data?.message || error.message || "Failed to update profile", { id: toastId });
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <dialog ref={modalRef} className="modal modal-bottom sm:modal-middle">
                <div className="modal-box rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-5 sm:p-6 w-full max-w-md shadow-xl">
                    <form method="dialog">
                        <button
                            aria-label="Close modal"
                            className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-[#64748B] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                        >
                            <X size={16} />
                        </button>
                    </form>

                    {/* Header */}
                    <div className="flex items-center gap-3 pr-8">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399]">
                            <UserRound size={18} />
                        </span>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                                Edit Profile
                            </h3>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                Update your name and profile photo
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="mt-5 space-y-4">
                        {/* Avatar preview + upload */}
                        <div className="flex items-center gap-4 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] p-3">
                            <div className="relative shrink-0">
                                <div className="w-20 h-20 rounded-full p-0.5 ring-2 ring-[#34D399] bg-white dark:bg-[#111C2E]">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-linear-to-b from-[#E2E8F0] to-[#CBD5E1] dark:from-[#1E293B] dark:to-[#0F172A] flex items-center justify-center">
                                        {photoPreview ? (
                                            <img
                                                src={photoPreview}
                                                alt="Profile preview"
                                                className="w-full h-full object-cover rounded-full"
                                            />
                                        ) : (
                                            <UserRound className="w-9 h-9 text-[#64748B] dark:text-[#94A3B8]" strokeWidth={1.75} />
                                        )}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={openModalPhotoPicker}
                                    aria-label="Upload profile photo"
                                    className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#34D399] hover:bg-[#6EE7B7] text-[#0B1220] border-2 border-white dark:border-[#0B1220] flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer"
                                >
                                    <Camera className="w-3.5 h-3.5" strokeWidth={2.25} />
                                </button>
                            </div>

                            <div className="min-w-0 flex-1 space-y-1.5">
                                <button
                                    type="button"
                                    onClick={openModalPhotoPicker}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#064E3B]/40 dark:hover:bg-[#064E3B]/70 px-3 py-1.5 text-xs font-semibold text-[#047857] dark:text-[#34D399] transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    <Upload className="w-3.5 h-3.5" strokeWidth={2} />
                                    Upload Photo
                                </button>
                                <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                                    {photoFile ? photoFile.name : "JPG, PNG or WEBP"}
                                </p>
                            </div>
                        </div>

                        {/* Display Name */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="edit-profile-name"
                                className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                            >
                                <UserRound className="w-4 h-4 text-[#047857] dark:text-[#34D399]" />
                                Display Name
                            </label>
                            <input
                                id="edit-profile-name"
                                type="text"
                                name="displayName"
                                required
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                placeholder="Enter your name"
                                className="w-full h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-3.5 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15"
                            />
                        </div>

                        {/* Home Address */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="edit-profile-home-address"
                                className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                            >
                                <Home className="w-4 h-4 text-[#047857] dark:text-[#34D399]" />
                                Home Address
                            </label>
                            <input
                                id="edit-profile-home-address"
                                type="url"
                                name="homeAddress"
                                value={homeAddress}
                                onChange={(e) => setHomeAddress(e.target.value)}
                                placeholder="https://maps.app.goo.gl/..."
                                className="w-full h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-3.5 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15"
                            />
                        </div>



                        {/* Disabled Email */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="edit-profile-email"
                                className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                            >
                                <Mail className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
                                Email
                            </label>
                            <div className="relative">
                                <input
                                    id="edit-profile-email"
                                    type="email"
                                    value={user?.email || ""}
                                    disabled
                                    className="w-full h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F1F5F9] dark:bg-[#0B1220]/70 pl-3.5 pr-10 text-sm text-[#64748B] dark:text-[#94A3B8] cursor-not-allowed opacity-70 outline-none"
                                />
                                <Lock
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-[#94A3B8]"
                                />
                            </div>
                        </div>

                        {/* Footer actions */}
                        <div className="mt-6 grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={() => modalRef.current?.close()}
                                className="h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] transition-all active:scale-[0.98] cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="h-11 rounded-xl bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] text-sm font-semibold text-white dark:text-[#0B1220] disabled:opacity-50 disabled:pointer-events-none transition-all active:scale-[0.98] cursor-pointer"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>

                <form method="dialog" className="modal-backdrop bg-[#0B1220]/5 backdrop-blur-[0.5px]">
                    <button>close</button>
                </form>
            </dialog>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoFile}
                className="hidden"
            />

            {pendingCrop && (
                <ProfilePhotoCropModal
                    imageSrc={pendingCrop.src}
                    fileName={pendingCrop.fileName}
                    fileType={pendingCrop.fileType}
                    onCancel={handleCropCancel}
                    onComplete={handleCropComplete}
                />
            )}

            <button
                type="button"
                onClick={handleOpen}
                aria-label="Edit profile"
                className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5]/90 hover:bg-[#D1FAE5] dark:bg-[#064E3B]/50 dark:hover:bg-[#064E3B]/80 backdrop-blur-sm px-3 py-1.5 text-xs font-semibold text-[#047857] dark:text-[#34D399] transition-all active:scale-95 cursor-pointer"
            >
                <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
                Edit
            </button>
        </>
    );
};

export default ProfileEdit;
