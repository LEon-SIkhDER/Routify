import { useContext } from "react";
import { NavLink, useLocation } from "react-router";
import { Home, MapPin, UserRound } from "lucide-react";
import { motion as Motion, useReducedMotion } from "motion/react";
import AuthContext from "../../Context/AuthContext";

const NAV_ITEMS = [
    { to: "/", end: true, label: "Home", icon: Home },
    { to: "/location", label: "Places", icon: MapPin },
    { to: "/profile", label: "Profile", icon: UserRound, isProfile: true },
];

const Navbar = () => {
    const { user } = useContext(AuthContext);
    const reduceMotion = useReducedMotion();
    const { pathname } = useLocation();
    const activeIndex = NAV_ITEMS.findIndex(({ to, end }) =>
        end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)
    );

    return (
        <nav
            aria-label="Main navigation"
            className="fixed bottom-0 inset-x-0 z-50 pointer-events-none px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
            <div className="pointer-events-auto relative mx-auto flex w-full max-w-full items-center rounded-full border border-[#E2E8F0]/90 dark:border-[#334155]/80 bg-white/85 dark:bg-[#111C2E]/88 backdrop-blur-xl p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16),0_2px_6px_rgba(15,23,42,0.06)] dark:shadow-[0_14px_36px_-6px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]">
                <div className="relative grid w-full grid-cols-3">
                    {activeIndex !== -1 && (
                        <Motion.span
                            aria-hidden="true"
                            initial={false}
                            animate={{ x: `${activeIndex * 100}%` }}
                            transition={
                                reduceMotion
                                    ? { duration: 0 }
                                    : { type: "spring", stiffness: 420, damping: 32 }
                            }
                            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 rounded-full border border-[#A7F3D0]/80 dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#064E3B]/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_0_rgba(52,211,153,0.18),0_0_16px_-4px_rgba(16,185,129,0.35)]"
                        />
                    )}
                    {NAV_ITEMS.map(({ to, end, label, icon, isProfile }) => {
                        const Icon = icon;
                        return (
                            <NavLink
                                key={to}
                                to={to}
                                end={end}
                                className={({ isActive }) =>
                                    `relative z-10 flex items-center justify-center gap-1.5 h-11 rounded-full px-3 text-xs font-medium select-none transition-colors active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                                        isActive
                                            ? "text-[#047857] dark:text-[#34D399] font-semibold"
                                            : "text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <span className="inline-flex items-center gap-1.5">
                                        {isProfile && user?.photoURL ? (
                                            <img
                                                src={user.photoURL}
                                                alt=""
                                                loading="lazy"
                                                decoding="async"
                                                referrerPolicy="no-referrer"
                                                className={`h-6 w-6 rounded-full object-cover transition-all ${
                                                    isActive
                                                        ? "ring-2 ring-[#10B981] dark:ring-[#34D399]"
                                                        : "ring-1 ring-[#CBD5E1] dark:ring-[#475569]"
                                                }`}
                                            />
                                        ) : (
                                            <Icon
                                                className="w-[18px] h-[18px] shrink-0"
                                                strokeWidth={isActive ? 2.25 : 1.9}
                                            />
                                        )}
                                        <span>{label}</span>
                                    </span>
                                )}
                            </NavLink>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
