import { useContext, useImperativeHandle, useRef, useState } from "react";
import { GoogleAuthProvider, linkWithPopup, sendPasswordResetEmail } from "firebase/auth";
import { CheckCircle2, KeyRound, Mail, Shield, X } from "lucide-react";
import toast from "react-hot-toast";
import { auth } from "../../../firebase.init";
import AuthContext from "../../Context/AuthContext";

const getLinkErrorMessage = (error) => {
    switch (error?.code) {
        case "auth/credential-already-in-use":
            return "This Google account is already linked to another Routify account.";
        case "auth/email-already-in-use":
            return "This Google email is already associated with another account.";
        case "auth/provider-already-linked":
            return "Google is already connected to your account.";
        case "auth/requires-recent-login":
            return "For security, please log out and sign back in, then try connecting Google again.";
        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";
        case "auth/network-request-failed":
            return "Network error. Please check your connection.";
        default:
            return error?.message || "Failed to connect Google account.";
    }
};

const getResetErrorMessage = (error) => {
    switch (error?.code) {
        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";
        case "auth/network-request-failed":
            return "Network error. Please check your connection.";
        default:
            return error?.message || "Failed to send password reset email.";
    }
};

const PasswordSecurityModal = ({ ref }) => {
    const { user, refreshUser } = useContext(AuthContext);
    const modalRef = useRef(null);
    const [linking, setLinking] = useState(false);
    const [sendingReset, setSendingReset] = useState(false);

    const isBusy = linking || sendingReset;

    const providerData = user?.providerData ?? [];
    const hasPassword = providerData.some((p) => p.providerId === "password");
    const googleProvider = providerData.find((p) => p.providerId === "google.com");
    const hasGoogle = Boolean(googleProvider);

    const handleOpen = () => {
        if (!modalRef.current?.open) {
            modalRef.current?.showModal();
        }
    };

    const handleClose = () => {
        if (isBusy) return;
        modalRef.current?.close();
    };

    useImperativeHandle(ref, () => ({
        open: handleOpen,
    }));

    const handleLinkGoogle = async () => {
        if (isBusy || !auth.currentUser) return;

        setLinking(true);
        try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({
                prompt: "select_account",
                ...(auth.currentUser.email ? { login_hint: auth.currentUser.email } : {}),
            });

            await linkWithPopup(auth.currentUser, provider);
            await refreshUser();
            toast.success("Google account connected! You can now continue with Google.");
        } catch (error) {
            if (
                error?.code === "auth/popup-closed-by-user" ||
                error?.code === "auth/cancelled-popup-request"
            ) {
                return;
            }
            toast.error(getLinkErrorMessage(error));
        } finally {
            setLinking(false);
        }
    };

    const handleResetPassword = async () => {
        if (isBusy || !user?.email) return;

        setSendingReset(true);
        try {
            const actionCodeSettings = {
                url: `${window.location.origin}/login`,
            };

            try {
                await sendPasswordResetEmail(auth, user.email, actionCodeSettings);
            } catch (resetError) {
                if (
                    resetError?.code === "auth/unauthorized-continue-uri" ||
                    resetError?.code === "auth/invalid-continue-uri"
                ) {
                    await sendPasswordResetEmail(auth, user.email);
                } else {
                    throw resetError;
                }
            }

            toast.success("Password reset link sent to your email. Check your inbox and spam folder.");
        } catch (error) {
            toast.error(getResetErrorMessage(error));
        } finally {
            setSendingReset(false);
        }
    };

    return (
        <dialog
            ref={modalRef}
            onCancel={(e) => {
                if (isBusy) e.preventDefault();
            }}
            aria-labelledby="password-security-title"
            aria-describedby="password-security-desc"
            className="modal modal-bottom sm:modal-middle"
        >
            <div className="modal-box rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-5 sm:p-6 w-full max-w-md shadow-xl">
                <button
                    type="button"
                    onClick={handleClose}
                    disabled={isBusy}
                    aria-label="Close modal"
                    className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-[#64748B] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] disabled:opacity-40"
                >
                    <X size={16} />
                </button>

                {/* Header */}
                <div className="flex items-center gap-3 pr-8">
                    <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399]"
                    >
                        <Shield size={18} />
                    </span>
                    <div className="min-w-0">
                        <h3
                            id="password-security-title"
                            className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                        >
                            Password &amp; Security
                        </h3>
                        <p
                            id="password-security-desc"
                            className="text-xs text-[#64748B] dark:text-[#94A3B8]"
                        >
                            Manage your connected sign-in methods
                        </p>
                    </div>
                </div>

                {/* Sign-in methods */}
                <div className="mt-5 space-y-3">
                    {/* Email & Password */}
                    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] p-3.5">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <span
                                    aria-hidden="true"
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#047857] dark:text-[#34D399]"
                                >
                                    <Mail className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                        Email &amp; Password
                                    </p>
                                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                                        {user?.email || "No email"}
                                    </p>
                                </div>
                            </div>

                            {hasPassword ? (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#047857] dark:text-[#34D399]">
                                    <CheckCircle2 className="w-3 h-3" strokeWidth={2.25} />
                                    Connected
                                </span>
                            ) : (
                                <span className="inline-flex shrink-0 items-center rounded-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                    Not connected
                                </span>
                            )}
                        </div>

                        {hasPassword && user?.email && (
                            <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-3">
                                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                    Send a password reset link to your email.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleResetPassword}
                                    disabled={isBusy}
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#064E3B]/40 dark:hover:bg-[#064E3B]/70 px-3 py-1.5 text-xs font-semibold text-[#047857] dark:text-[#34D399] disabled:opacity-60 disabled:pointer-events-none transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    <KeyRound className="w-3.5 h-3.5" strokeWidth={2} />
                                    {sendingReset ? "Sending reset link..." : "Reset Password"}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Google */}
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] p-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                            <span
                                aria-hidden="true"
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E]"
                            >
                                <img src="/google.png" alt="" className="w-4 h-4 object-contain" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    Google
                                </p>
                                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                                    {hasGoogle
                                        ? googleProvider?.email || user?.email
                                        : "Connect Google to sign in with one tap"}
                                </p>
                            </div>
                        </div>

                        {hasGoogle ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#047857] dark:text-[#34D399]">
                                <CheckCircle2 className="w-3 h-3" strokeWidth={2.25} />
                                Connected
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={handleLinkGoogle}
                                disabled={isBusy}
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] px-3 py-1.5 text-xs font-semibold text-white dark:text-[#0B1220] disabled:opacity-60 disabled:pointer-events-none transition-all active:scale-[0.98] cursor-pointer"
                            >
                                {linking ? "Connecting..." : "Connect Google"}
                            </button>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-5">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isBusy}
                        className="w-full h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] disabled:opacity-50 transition-all active:scale-[0.98] cursor-pointer"
                    >
                        Done
                    </button>
                </div>
            </div>

            <div
                className="modal-backdrop bg-[#0B1220]/45 backdrop-blur-[1px]"
                onClick={handleClose}
            />
        </dialog>
    );
};

export default PasswordSecurityModal;
