import { useContext, useEffect } from "react";
import AuthContext from "../../Context/AuthContext";

const SPLASH_KEY = "routify-splash-seen";
const MIN_DURATION_MS = 1550;
const REDUCED_DURATION_MS = 450;
const FADE_DURATION_MS = 350;

const SplashScreen = () => {
    const { userLoading } = useContext(AuthContext);

    useEffect(() => {
        const splashEl = document.getElementById("routify-splash");
        if (!splashEl || userLoading) return;

        const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        const targetDuration = reduceMotion ? REDUCED_DURATION_MS : MIN_DURATION_MS;
        const elapsed =
            typeof window.__ROUTIFY_SPLASH_START__ === "number"
                ? performance.now() - window.__ROUTIFY_SPLASH_START__
                : targetDuration;
        const remaining = Math.max(0, targetDuration - elapsed);

        let removeTimer;
        const fadeTimer = setTimeout(() => {
            try {
                sessionStorage.setItem(SPLASH_KEY, "1");
            } catch {
                // ignore storage errors
            }
            splashEl.classList.add("routify-splash-hide");
            removeTimer = setTimeout(() => {
                splashEl.remove();
            }, FADE_DURATION_MS);
        }, remaining);

        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(removeTimer);
        };
    }, [userLoading]);

    return null;
};

export default SplashScreen;
