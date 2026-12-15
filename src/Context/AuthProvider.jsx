import React, { useEffect, useState } from 'react';
import AuthContext from './AuthContext';
import { auth } from '../../firebase.init';
import { onAuthStateChanged } from 'firebase/auth';
import axiosInstance from '../utils/axiosInstance';

const ALLOWED_PAGINATION_LIMITS = [20, 30, 50, 100];

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [userLoading, setUserLoading] = useState(true)
    const [, setProfileVersion] = useState(0)
    const [systemTheme, setSystemTheme] = useState(() =>
        window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
    );

    const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
    const [paginationLimit, setPaginationLimit] = useState(() => {
        try {
            const saved = Number(localStorage.getItem("paginationLimit"));
            return ALLOWED_PAGINATION_LIMITS.includes(saved) ? saved : 20;
        } catch {
            return 20;
        }
    });
    const [settings, setSettings] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem("settings") || "{}");
            return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
        } catch {
            return {};
        }
    });

    const currentTheme = theme === "system" ? systemTheme : theme;

    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = (e) => setSystemTheme(e.matches ? "dark" : "light");
        media.addEventListener("change", handleChange);
        return () => media.removeEventListener("change", handleChange);
    }, []);

    useEffect(() => {
        localStorage.setItem("theme", theme);
    }, [theme]);

    useEffect(() => {
        try {
            localStorage.setItem("paginationLimit", String(paginationLimit));
        } catch {
            // ignore storage errors
        }
    }, [paginationLimit]);

    useEffect(() => {
        if (!user?.email) return;
        try {
            localStorage.setItem("settings", JSON.stringify(settings));
        } catch {
            // ignore storage errors
        }
    }, [settings, user?.email]);

    const refreshUser = () => setProfileVersion((prev) => prev + 1)

    useEffect(() => {
        const subscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser)
            setUserLoading(false)
        })
        return () => subscribe()
    }, [])
    useEffect(() => {
        if (userLoading) return;
        if (!user?.email) {
            setSettings({});
            setPaginationLimit(20);
            try {
                localStorage.removeItem("settings");
                localStorage.removeItem("paginationLimit");
            } catch {
                // ignore storage errors
            }
            return;
        }

        let active = true;
        const fetchSettings = async () => {
            try {
                const { data } = await axiosInstance.get(`/user/settings?email=${user.email}`);
                if (!active || !data) return;
                setSettings(data);
                if (["dark", "light", "system"].includes(data.theme)) {
                    setTheme(data.theme);
                }
                if (ALLOWED_PAGINATION_LIMITS.includes(Number(data.paginationLimit))) {
                    setPaginationLimit(Number(data.paginationLimit));
                }
            } catch (error) {
                console.error("Failed to fetch user settings:", error.message);
            }
        };

        fetchSettings();
        return () => {
            active = false;
        };
    }, [user?.email, userLoading]);

    console.log(user)
    const value = {
        user,
        userLoading,
        refreshUser,
        theme: currentTheme,
        selectedTheme: theme,
        setTheme,
        settings,
        setSettings,
        paginationLimit,
        setPaginationLimit
    }
    return (
        <AuthContext value={value} >
            {children}
        </AuthContext>
    );
};

export default AuthProvider;