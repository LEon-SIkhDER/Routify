import { signOut } from "firebase/auth";
import { ChevronRight, Download, KeyRound, LogOut, Shield } from "lucide-react";
import Swal from "sweetalert2";
import { auth } from "../../../firebase.init";
import showSwal from "../../utils/showSwal";

const ProfileAccount = () => {
    const handleLogout = async () => {
        showSwal({
            title: "Log out of Routify?",
            text: "You'll need to sign in again to access your saved places.",
            icon: "question",
            showCancelButton: true,
            // confirmButtonColor: "var(--dialog-confirm)",
            // background: "var(--dialog-bg)",
            // color: "var(--dialog-text)",
            // customClass: { confirmButton: "routify-swal-confirm" },
            // cancelButtonColor: "#64748B",
            confirmButtonText: "Yes, log out",
            cancelButtonText: "Cancel",
            // reverseButtons: true,
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await signOut(auth);
                    console.log("Logged out successfully");
                } catch (error) {
                    console.error("Logout failed:", error.message);
                }
            }
        });
    };

    return (
        <section className="mt-6">
            <div className="mb-2 px-1 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" strokeWidth={2.25} />
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Account
                </h2>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111C2E]/90 p-3 shadow-sm">
                <div className="space-y-2">
                    <button
                        type="button"
                        className="group w-full flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC]/80 hover:bg-[#F1F5F9] dark:bg-[#0B1220]/70 dark:hover:bg-[#0B1220] hover:border-[#A7F3D0] dark:hover:border-[#065F46] px-3.5 py-3 text-left transition-all active:scale-[0.99] cursor-pointer"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <span
                                aria-hidden="true"
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#047857] dark:text-[#34D399]"
                            >
                                <KeyRound className="w-4 h-4" strokeWidth={2} />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    Password &amp; Security
                                </p>
                                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                                    Manage sign-in &amp; password
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#94A3B8] transition-transform group-hover:translate-x-0.5" />
                    </button>

                    {/* <button
                        type="button"
                        className="group w-full flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC]/80 hover:bg-[#F1F5F9] dark:bg-[#0B1220]/70 dark:hover:bg-[#0B1220] hover:border-[#A7F3D0] dark:hover:border-[#065F46] px-3.5 py-3 text-left transition-all active:scale-[0.99] cursor-pointer"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <span
                                aria-hidden="true"
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#047857] dark:text-[#34D399]"
                            >
                                <Download className="w-4 h-4" strokeWidth={2} />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    Export Saved Places
                                </p>
                                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                                    Download a backup of your places
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#94A3B8] transition-transform group-hover:translate-x-0.5" />
                    </button> */}
                </div>
            </div>

            <button
                type="button"
                onClick={handleLogout}
                className="mt-4 w-full h-12 inline-flex items-center justify-center gap-2 rounded-2xl border border-[#FECACA] dark:border-[#7F1D1D]/70 bg-[#FEF2F2] hover:bg-[#FEE2E2] dark:bg-[#7F1D1D]/20 dark:hover:bg-[#7F1D1D]/35 text-sm font-semibold text-[#DC2626] dark:text-[#F87171] shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
                <LogOut className="w-4 h-4" strokeWidth={2} />
                Log Out
            </button>

            {/* <div className="mt-3 text-center">
                <button
                    type="button"
                    className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:underline cursor-pointer"
                >
                    Delete Account
                </button>
            </div> */}
        </section>
    );
};

export default ProfileAccount;
