import { useContext, useEffect, useRef, useState } from "react";
import { ArrowRight, Camera, CheckCircle2, Eye, EyeOff, Lock, Mail, Upload, User, X } from "lucide-react";
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile,
} from "firebase/auth";
import axios from "axios";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router";

import { auth } from "../../firebase.init";
import AuthContext from "../Context/AuthContext";
import axiosInstance from "../utils/axiosInstance";
import ProfilePhotoCropModal from "./Profile/ProfilePhotoCropModal";

const getSignUpErrorMessage = (error) => {
    switch (error?.code) {
        case "auth/email-already-in-use":
            return "An account with this email already exists.";
        case "auth/invalid-email":
            return "Please enter a valid email address.";
        case "auth/weak-password":
            return "Password must be at least 6 characters.";
        case "auth/operation-not-allowed":
            return "Email/password sign-up is not enabled in Firebase.";
        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";
        case "auth/network-request-failed":
            return "Network error. Please check your connection.";
        default:
            return error?.response?.data?.message || error?.message || "Something went wrong";
    }
};

const SignUp = () => {
    const navigate = useNavigate();
    const { refreshUser } = useContext(AuthContext);

    const fileInputRef = useRef(null);
    const objectUrlRef = useRef(null);
    const pendingCropUrlRef = useRef(null);

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [photoPreview, setPhotoPreview] = useState("");
    const [photoFile, setPhotoFile] = useState(null);
    const [pendingCrop, setPendingCrop] = useState(null);

    const [submitting, setSubmitting] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    const isBusy = submitting || googleLoading;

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
            toast.error("Please select a valid image file");
            return;
        }

        if (file.size > 20 * 1024 * 1024) {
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
        revokePendingCropUrl();
        setPendingCrop(null);
    };

    const handleCropComplete = (croppedFile) => {
        revokePendingCropUrl();
        setPendingCrop(null);

        revokeObjectUrl();
        const previewUrl = URL.createObjectURL(croppedFile);
        objectUrlRef.current = previewUrl;
        setPhotoFile(croppedFile);
        setPhotoPreview(previewUrl);
    };

    const handleRemovePhoto = () => {
        revokeObjectUrl();
        setPhotoFile(null);
        setPhotoPreview("");
    };

    const handleEmailSignUp = async (e) => {
        e.preventDefault();
        if (isBusy) return;

        const trimmedName = fullName.trim();
        const trimmedEmail = email.trim();

        if (!trimmedName) {
            toast.error("Full name is required.");
            return;
        }
        if (!trimmedEmail) {
            toast.error("Email address is required.");
            return;
        }
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters.");
            return;
        }

        setSubmitting(true);
        const toastId = toast.loading("Creating account...");
        let createdUser = null;

        try {
            // 1. Create Firebase account with email & password
            const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
            createdUser = credential.user;

            // 2. Upload profile picture to Cloudinary if selected
            let finalPhotoURL = "";
            if (photoFile) {
                toast.loading("Uploading profile photo...", { id: toastId });
                finalPhotoURL = await uploadPhotoToCloudinary(photoFile);
            }

            // 3. Update Firebase profile with name & photo URL
            toast.loading("Saving profile...", { id: toastId });
            await updateProfile(createdUser, {
                displayName: trimmedName,
                photoURL: finalPhotoURL,
            });

            // 4. Store user in backend after profile update completes
            const userData = {
                photoURL: finalPhotoURL,
                displayName: trimmedName,
                email: createdUser.email,
                uid: createdUser.uid,
            };

            const res = await axiosInstance.post("/user", userData);
            if (!res.data?.insertedId && res.status !== 200) {
                throw new Error("Internal server error");
            }

            refreshUser?.();
            toast.success("Account created!", { id: toastId });
            navigate("/", { replace: true });
        } catch (error) {
            // Avoid leaving an orphaned Firebase user if photo upload, profile update, or backend save failed
            if (createdUser) {
                await createdUser.delete().catch(() => {});
            }
            toast.error(getSignUpErrorMessage(error), { id: toastId });
        } finally {
            setSubmitting(false);
        }
    };

    const handleSignInWithGoogle = async () => {
        if (isBusy) return;
        const provider = new GoogleAuthProvider();
        setGoogleLoading(true);
        try {
            const credential = await signInWithPopup(auth, provider);
            const userData = {
                photoURL: credential.user.photoURL,
                displayName: credential.user.displayName,
                email: credential.user.email,
                uid: credential.user.uid,
            };
            const res = await axiosInstance.post("/user", userData);
            if (!res.data?.insertedId && res.status !== 200) {
                throw new Error("Internal server error");
            }
            navigate("/", { replace: true });
        } catch (error) {
            if (error?.code === "auth/popup-closed-by-user") {
                return;
            }
            toast.error(getSignUpErrorMessage(error));
        } finally {
            setGoogleLoading(false);
        }
    };

    return (
        <div className="min-h-dvh flex items-center justify-center px-4 py-10 bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
            <div className="w-full max-w-md">
                {/* Brand Header */}
                <div className="flex flex-col items-center text-center mb-7">
                    <div className="flex flex-col items-center gap-2 mb-2">
                        <img src="/logo.png" alt="Routify logo" className="w-16 h-16 rounded-2xl object-contain" />
                        <span className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                            Routify
                        </span>
                    </div>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
                        Save your places and navigate in one tap
                    </p>
                </div>

                {/* Sign Up Card */}
                <div className="rounded-2xl bg-white dark:bg-[#111C2E] border border-[#E2E8F0] dark:border-[#334155] shadow-sm p-6 sm:p-8">
                    <div className="mb-6">
                        <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                            Create your account
                        </h1>
                        <p className="mt-1 text-sm text-[#64748B] dark:text-[#CBD5E1]">
                            Enter your details to get started with Routify.
                        </p>
                    </div>

                    <form onSubmit={handleEmailSignUp} className="space-y-4">
                        {/* Profile Picture */}
                        <div>
                            <span className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-2">
                                Profile picture
                            </span>
                            <div className="flex items-center gap-4 p-3 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220]/60">
                                <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-[#065F46] text-[#047857] dark:text-[#34D399] shrink-0">
                                    {photoPreview ? (
                                        <img
                                            src={photoPreview}
                                            alt="Profile preview"
                                            className="w-full h-full object-cover rounded-full"
                                        />
                                    ) : (
                                        <User className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
                                    )}
                                    <span
                                        aria-hidden="true"
                                        className="absolute -bottom-0.5 -right-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#047857] dark:bg-[#34D399] text-white dark:text-[#0B1220] ring-2 ring-[#F8FAFC] dark:ring-[#0B1220]"
                                    >
                                        <Camera className="w-3 h-3" strokeWidth={2.25} />
                                    </span>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <label
                                            htmlFor="picture"
                                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#047857] dark:hover:border-[#34D399] hover:text-[#047857] dark:hover:text-[#34D399] cursor-pointer transition-colors"
                                        >
                                            <Upload className="w-4 h-4" strokeWidth={2} />
                                            {photoFile ? "Change photo" : "Upload photo"}
                                        </label>
                                        {photoFile && (
                                            <button
                                                type="button"
                                                onClick={handleRemovePhoto}
                                                disabled={isBusy}
                                                aria-label="Remove selected photo"
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-[#64748B] hover:text-[#DC2626] hover:border-[#FECACA] dark:text-[#94A3B8] dark:hover:text-[#F87171] cursor-pointer transition-colors disabled:opacity-50"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        ref={fileInputRef}
                                        id="picture"
                                        name="picture"
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoFile}
                                        disabled={isBusy}
                                        className="sr-only"
                                    />
                                    <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1] truncate">
                                        {photoFile ? photoFile.name : "PNG, JPG or WEBP (optional)"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Name */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Full name
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <User className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Alex Morgan"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 transition-colors"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Email address
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <Mail className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="alex@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 transition-colors"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Password
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <Lock className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="new-password"
                                    placeholder="Create a password"
                                    required
                                    minLength={8}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-10 py-2.5 rounded-lg text-sm bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute inset-y-0 right-3 flex items-center text-[#64748B] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:text-[#F1F5F9] cursor-pointer"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399] shrink-0" strokeWidth={2} />
                                Must be at least 8 characters.
                            </p>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isBusy}
                            className="mt-2 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#047857] hover:bg-[#065F46] active:scale-[0.99] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] text-white dark:text-[#0B1220] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#047857]/25 dark:focus:ring-[#34D399]/30 disabled:opacity-60 disabled:pointer-events-none cursor-pointer transition-all"
                        >
                            {submitting ? "Creating account..." : "Create account"}
                            {!submitting && <ArrowRight className="w-4 h-4" strokeWidth={2.25} />}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-5">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-[#E2E8F0] dark:border-[#334155]" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white dark:bg-[#111C2E] px-2.5 text-[#64748B] dark:text-[#CBD5E1]">
                                or
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={handleSignInWithGoogle}
                        disabled={isBusy}
                        type="button"
                        className="btn bg-white text-black border-[#e5e5e5] w-full rounded-lg disabled:opacity-60"
                    >
                        <svg aria-label="Google logo" width="16" height="16" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g><path d="m0 0H512V512H0" fill="#fff"></path><path fill="#34a853" d="M153 292c30 82 118 95 171 60h62v48A192 192 0 0190 341"></path><path fill="#4285f4" d="m386 400a140 175 0 0053-179H260v74h102q-7 37-38 57"></path><path fill="#fbbc02" d="m90 341a208 200 0 010-171l63 49q-12 37 0 73"></path><path fill="#ea4335" d="m153 219c22-69 116-109 179-50l55-54c-78-75-230-72-297 55"></path></g></svg>
                        {googleLoading ? "Signing in..." : "Login with Google"}
                    </button>

                    <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-[#334155] text-center">
                        <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
                            Already have an account?{" "}
                            <Link to="/login" className="font-medium text-[#047857] dark:text-[#34D399] hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            {pendingCrop && (
                <ProfilePhotoCropModal
                    imageSrc={pendingCrop.src}
                    fileName={pendingCrop.fileName}
                    fileType={pendingCrop.fileType}
                    onCancel={handleCropCancel}
                    onComplete={handleCropComplete}
                />
            )}
        </div>
    );
};

export default SignUp;
