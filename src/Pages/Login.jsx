import { useRef, useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, X } from "lucide-react";
import {
    GoogleAuthProvider,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
} from "firebase/auth";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { auth } from "../../firebase.init";
import axiosInstance from "../utils/axiosInstance";

const getAuthErrorMessage = (error) => {
    switch (error?.code) {
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
            return "Invalid email or password.";
        case "auth/invalid-email":
            return "Please enter a valid email address.";
        case "auth/missing-email":
            return "Please enter your email address.";
        case "auth/user-disabled":
            return "This account has been disabled.";
        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";
        case "auth/network-request-failed":
            return "Network error. Please check your connection.";
        default:
            return error?.response?.data?.message || error?.message || "Something went wrong";
    }
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
    const navigate = useNavigate();
    const resetModalRef = useRef(null);
    const resetEmailInputRef = useRef(null);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [resetEmail, setResetEmail] = useState("");
    const [sendingReset, setSendingReset] = useState(false);

    const isBusy = submitting || googleLoading || sendingReset;

    const handleOpenResetModal = () => {
        if (isBusy) return;
        setResetEmail(email.trim());
        if (!resetModalRef.current?.open) {
            resetModalRef.current?.showModal();
        }
        requestAnimationFrame(() => resetEmailInputRef.current?.focus());
    };

    const handleCloseResetModal = () => {
        if (sendingReset) return;
        resetModalRef.current?.close();
    };

    const handlePasswordReset = async (e) => {
        e.preventDefault();
        if (sendingReset) return;

        const trimmedEmail = resetEmail.trim();
        if (!trimmedEmail) {
            toast.error("Please enter your email address.");
            return;
        }
        if (!EMAIL_PATTERN.test(trimmedEmail)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        setSendingReset(true);
        try {
            const actionCodeSettings = {
                url: `${window.location.origin}/login`,
            };

            try {
                await sendPasswordResetEmail(auth, trimmedEmail, actionCodeSettings);
            } catch (resetError) {
                if (
                    resetError?.code === "auth/unauthorized-continue-uri" ||
                    resetError?.code === "auth/invalid-continue-uri"
                ) {
                    await sendPasswordResetEmail(auth, trimmedEmail);
                } else {
                    throw resetError;
                }
            }

            if (!email.trim()) {
                setEmail(trimmedEmail);
            }
            resetModalRef.current?.close();
            toast.success("If an account exists for this email, a reset link has been sent. Check your inbox and spam folder.");
        } catch (error) {
            if (error?.code === "auth/user-not-found") {
                if (!email.trim()) {
                    setEmail(trimmedEmail);
                }
                resetModalRef.current?.close();
                toast.success("If an account exists for this email, a reset link has been sent. Check your inbox and spam folder.");
                return;
            }
            toast.error(getAuthErrorMessage(error));
        } finally {
            setSendingReset(false);
        }
    };

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password) {
            toast.error("Please enter your email and password.");
            return;
        }

        setSubmitting(true);
        try {
            await signInWithEmailAndPassword(auth, trimmedEmail, password);
            navigate("/", { replace: true });
        } catch (error) {
            toast.error(getAuthErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    const handleSignInWithGoogle = async () => {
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
            toast.error(getAuthErrorMessage(error));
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

                {/* Login Card */}
                <div className="rounded-2xl bg-white dark:bg-[#111C2E] border border-[#E2E8F0] dark:border-[#334155] shadow-sm p-6 sm:p-8">
                    <div className="mb-6">
                        <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                            Welcome back
                        </h1>
                        <p className="mt-1 text-sm text-[#64748B] dark:text-[#CBD5E1]">
                            Sign in to your Routify account.
                        </p>
                    </div>

                    <form onSubmit={handleEmailLogin} className="space-y-4">
                        {/* Email */}
                        <div>
                            <label htmlFor="login-email" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Email address
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <Mail className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input
                                    id="login-email"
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
                            <label htmlFor="login-password" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Password
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <Lock className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input
                                    id="login-password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    required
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
                            <div className="mt-1.5 flex justify-end">
                                <button
                                    type="button"
                                    onClick={handleOpenResetModal}
                                    disabled={isBusy}
                                    className="text-[11px] font-medium text-[#047857] dark:text-[#34D399] hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/30 dark:focus-visible:ring-[#34D399]/30 disabled:opacity-50 rounded"
                                >
                                    Forgot password?
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isBusy}
                            className="mt-2 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#047857] hover:bg-[#065F46] active:scale-[0.99] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] text-white dark:text-[#0B1220] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#047857]/25 dark:focus:ring-[#34D399]/30 disabled:opacity-60 disabled:pointer-events-none cursor-pointer transition-all"
                        >
                            {submitting ? "Signing in..." : "Sign in"}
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
                            Don&apos;t have an account?{" "}
                            <Link to="/sign-up" className="font-medium text-[#047857] dark:text-[#34D399] hover:underline">
                                Sign up
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <dialog
                ref={resetModalRef}
                onCancel={(e) => {
                    if (sendingReset) e.preventDefault();
                }}
                aria-labelledby="reset-password-title"
                aria-describedby="reset-password-desc"
                className="modal modal-bottom sm:modal-middle"
            >
                <div className="modal-box w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-5 sm:p-6 shadow-xl">
                    <button
                        type="button"
                        onClick={handleCloseResetModal}
                        disabled={sendingReset}
                        aria-label="Close modal"
                        className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-[#64748B] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] disabled:opacity-40"
                    >
                        <X size={16} />
                    </button>

                    <div className="flex items-center gap-3 pr-8">
                        <span
                            aria-hidden="true"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399]"
                        >
                            <KeyRound size={18} />
                        </span>
                        <div className="min-w-0">
                            <h2
                                id="reset-password-title"
                                className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                            >
                                Reset password
                            </h2>
                            <p
                                id="reset-password-desc"
                                className="text-xs text-[#64748B] dark:text-[#94A3B8]"
                            >
                                Enter your email to receive a password reset link.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handlePasswordReset} className="mt-5 space-y-4">
                        <div>
                            <label
                                htmlFor="reset-email"
                                className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5"
                            >
                                Email address
                            </label>
                            <div className="relative group">
                                <span
                                    className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors"
                                    aria-hidden="true"
                                >
                                    <Mail className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input
                                    ref={resetEmailInputRef}
                                    id="reset-email"
                                    name="resetEmail"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="alex@example.com"
                                    required
                                    disabled={sendingReset}
                                    value={resetEmail}
                                    onChange={(e) => setResetEmail(e.target.value)}
                                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 disabled:opacity-60 transition-colors"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={handleCloseResetModal}
                                disabled={sendingReset}
                                className="h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] disabled:opacity-50 transition-all active:scale-[0.98] cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={sendingReset}
                                className="h-11 rounded-xl bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] text-sm font-semibold text-white dark:text-[#0B1220] disabled:opacity-50 disabled:pointer-events-none transition-all active:scale-[0.98] cursor-pointer"
                            >
                                {sendingReset ? "Sending..." : "Send reset link"}
                            </button>
                        </div>
                    </form>
                </div>

                <div
                    className="modal-backdrop bg-[#0B1220]/45 backdrop-blur-[1px]"
                    onClick={handleCloseResetModal}
                />
            </dialog>
        </div>
    );
};

export default Login;
