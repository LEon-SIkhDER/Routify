import { useContext, useEffect, useState } from "react";
import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";
import AuthContext from "../../Context/AuthContext";

const SPLASH_KEY = "routify-splash-seen";
const ROUTE_PATH = "M30 110 C 70 110, 70 70, 110 78 S 150 62, 178 62";

const SplashScreen = () => {
    const { userLoading } = useContext(AuthContext);
    const reduceMotion = useReducedMotion();

    // Show only on the first app open of this session (skip in installed PWA)
    const [shouldShow] = useState(() => {
        try {
            const isPWA =
                window.matchMedia?.("(display-mode: standalone)")?.matches ||
                window.navigator?.standalone === true;
            return !isPWA && !sessionStorage.getItem(SPLASH_KEY);
        } catch {
            return false;
        }
    });
    const [animationDone, setAnimationDone] = useState(false);

    useEffect(() => {
        if (!shouldShow) return;
        const timer = setTimeout(() => {
            try {
                sessionStorage.setItem(SPLASH_KEY, "1");
            } catch {
                // ignore storage errors
            }
            setAnimationDone(true);
        }, reduceMotion ? 700 : 2400);
        return () => clearTimeout(timer);
    }, [shouldShow, reduceMotion]);

    // Hide only when the animation has finished AND auth is ready
    const visible = shouldShow && !(animationDone && !userLoading);

    const svgOrigin = { transformBox: "fill-box", transformOrigin: "center" };

    return (
        <AnimatePresence>
            {visible && (
                <Motion.div
                    key="routify-splash"
                    role="status"
                    aria-label="Loading Routify"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden bg-[#0B1220]"
                >
                    {/* Soft emerald glow */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.16),transparent_60%)]"
                    />

                    <svg viewBox="0 0 220 140" className="relative w-56 sm:w-64" aria-hidden="true">
                        <defs>
                            <linearGradient id="routeGradient" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#10B981" />
                                <stop offset="100%" stopColor="#34D399" />
                            </linearGradient>
                        </defs>

                        {/* Faint dashed road */}
                        <path
                            d={ROUTE_PATH}
                            fill="none"
                            stroke="#1E293B"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray="4 7"
                        />

                        {/* Route drawing */}
                        <Motion.path
                            d={ROUTE_PATH}
                            fill="none"
                            stroke="url(#routeGradient)"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            initial={reduceMotion ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1, delay: 0.25, ease: "easeInOut" }}
                        />

                        {/* Start point */}
                        <Motion.g
                            initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 400, damping: 18 }}
                            style={svgOrigin}
                        >
                            <circle cx="30" cy="110" r="11" fill="#34D399" fillOpacity="0.2" />
                            <circle cx="30" cy="110" r="5.5" fill="#34D399" />
                        </Motion.g>

                        {/* Destination pin */}
                        <g transform="translate(178 62)">
                            {/* Ripple */}
                            <Motion.circle
                                cx="0"
                                cy="0"
                                r="6"
                                fill="none"
                                stroke="#34D399"
                                strokeWidth="2"
                                initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                                animate={reduceMotion ? { opacity: 0 } : { scale: [0, 3.5], opacity: [0.7, 0] }}
                                transition={{ duration: 0.8, delay: 1.45, ease: "easeOut" }}
                                style={svgOrigin}
                            />

                            {/* Shadow */}
                            <Motion.ellipse
                                cx="0"
                                cy="1.5"
                                rx="8"
                                ry="2.5"
                                fill="#000"
                                fillOpacity="0.35"
                                initial={reduceMotion ? false : { scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.3, delay: 1.3 }}
                                style={svgOrigin}
                            />

                            {/* Pin */}
                            <Motion.g
                                initial={reduceMotion ? false : { y: -46, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 380, damping: 14, delay: 1.1 }}
                            >
                                <path
                                    d="M0 0 C 0 0 -13 -13 -13 -23 A 13 13 0 1 1 13 -23 C 13 -13 0 0 0 0 Z"
                                    fill="url(#routeGradient)"
                                />
                                <circle cx="0" cy="-23" r="5" fill="#0B1220" />
                            </Motion.g>
                        </g>
                    </svg>

                    {/* Wordmark */}
                    <Motion.h1
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 1.4, ease: "easeOut" }}
                        className="relative mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F5F9]"
                    >
                        Rout
                        <span className="bg-linear-to-b from-[#34D399] to-[#10B981] bg-clip-text text-transparent">
                            ify
                        </span>
                    </Motion.h1>

                    <Motion.p
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.45, delay: 1.65 }}
                        className="relative mt-1.5 text-sm text-[#94A3B8]"
                    >
                        Route your every steps
                    </Motion.p>
                </Motion.div>
            )}
        </AnimatePresence>
    );
};

export default SplashScreen;
