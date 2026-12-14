import { UserRound } from "lucide-react";
import Logo from "../../Components/Logo/Logo";
import ProfileCard from "./ProfileCard";
import ProfilePreferences from "./ProfilePreferences";
import ProfileAccount from "./ProfileAccount";

const Profile = () => {
    return (
        <div className="relative isolate mx-auto w-full max-w-xl px-4 pt-5 pb-28">
            {/* Soft emerald ambient glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.16),transparent_60%)]"
            />

            {/* Top Header */}
            <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399]"
                    >
                        <UserRound className="w-5 h-5" strokeWidth={2} />
                    </span>
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                        Profile
                    </h1>
                </div>
                <Logo />
            </header>
            {/* Profile card */}
            <ProfileCard />

            {/* Card 3: Preferences */}
            <ProfilePreferences></ProfilePreferences>

            {/* Card 4: Account & Danger Zone */}
            <ProfileAccount></ProfileAccount>
        </div>
    );
};

export default Profile;
