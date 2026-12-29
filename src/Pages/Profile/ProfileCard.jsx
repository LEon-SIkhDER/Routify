import { useContext, useRef } from "react";
import { Camera, Mail, UserRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import ProfileEdit from "./ProfileEdit";

const ProfileCard = () => {
    const { user, userLoading } = useContext(AuthContext);
    const editModalRef = useRef(null);
    const providerIds = user?.providerData?.map((p) => p.providerId) || [];
    const hasGoogle = providerIds.includes("google.com");
    const hasPassword = providerIds.includes("password");

    const { data: profileInfo = {}, isLoading: profileInfoLoading } = useQuery({
        queryKey: ["profile-info", user?.email],
        queryFn: async () => {
            const { data } = await axiosInstance.get(`/profile/info?email=${user.email}`);
            return data;
        },
        enabled: !!user?.email && !userLoading,
    });

    return (
        <section className="relative isolate overflow-hidden mt-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#101b2c] bg-[url('/profileLightTheme.png')] dark:bg-[url('/profileDarkTheme.png')] bg-cover bg-top p-5 shadow-sm">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-transparent from-20% via-white/70 via-55% to-white to-85% dark:from-transparent dark:from-20% dark:via-[#101b2c]/70 dark:via-55% dark:to-[#101b2c] dark:to-85%"
            />
            <ProfileEdit ref={editModalRef} />
            <div className="flex flex-col items-center text-center">
                <div className="relative">
                    <div className="w-24 h-24 rounded-full p-1 ring-2 ring-[#34D399] bg-[#F8FAFC] dark:bg-[#0B1220]">
                        <div className="w-full h-full rounded-full bg-linear-to-b from-[#E2E8F0] to-[#CBD5E1] dark:from-[#1E293B] dark:to-[#0F172A] flex items-center justify-center">
                            {
                                user?.photoURL ?
                                    <img src={user?.photoURL} alt="" className="w-full h-full object-cover rounded-full" />
                                    :
                                    <UserRound className="w-11 h-11 text-[#64748B] dark:text-[#94A3B8]" strokeWidth={1.75} />
                            }
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => editModalRef.current?.openPhotoPicker()}
                        aria-label="Change profile photo"
                        className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#34D399] hover:bg-[#6EE7B7] text-[#0B1220] border-2 border-white dark:border-[#111C2E] flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer"
                    >
                        <Camera className="w-4 h-4" strokeWidth={2.25} />
                    </button>
                </div>

                <h2 className="mt-3 text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                    {user?.displayName || "USER NAME"}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {user?.email || "user@gmail.com"}
                </p>
                {(hasGoogle || hasPassword) && (
                    <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                        {hasGoogle && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#047857] dark:text-[#34D399]">
                                <img src="/google.png" alt="" aria-hidden="true" className="w-3 h-3 object-contain" />
                                Google Connected
                            </span>
                        )}
                        {hasPassword && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#047857] dark:text-[#34D399]">
                                <Mail className="w-3 h-3" strokeWidth={2.25} />
                                Email &amp; Password
                            </span>
                        )}
                    </div>
                )}
                {userLoading && (
                    <span className="mt-2 inline-block h-5 w-28 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse" />
                )}
            </div>


            {/* Stats */}
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B] grid grid-cols-3 divide-x divide-[#E2E8F0] dark:divide-[#1E293B] text-center">
                <div>
                    <p className="text-lg font-bold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                        {profileInfoLoading ? <span className="inline-block h-6 w-8 rounded-md bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse" /> : (profileInfo?.totalPlaces ?? 0)}
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Places</p>
                </div>
                <div>
                    <p className="text-lg font-bold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                        {profileInfoLoading ? <span className="inline-block h-6 w-8 rounded-md bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse" /> : (profileInfo?.totalFavorites ?? 0)}
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Favorites</p>
                </div>
                <div>
                    <p className="text-lg font-bold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                        {profileInfoLoading ? <span className="inline-block h-6 w-8 rounded-md bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse" /> : (profileInfo?.totalOwners ?? 0)}
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Owners</p>
                </div>
            </div>
        </section>
    );
};

export default ProfileCard;