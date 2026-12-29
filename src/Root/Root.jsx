import React, { useContext, useEffect, useRef, useState } from 'react';
import Navbar from '../Components/SharedComponents/Navbar';
import { Outlet } from 'react-router';
import AuthContext from '../Context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../utils/axiosInstance';

const Root = () => {
    const { theme, user, userLoading, settings, paginationLimit: limit = 20 } = useContext(AuthContext)
    const queryClient = useQueryClient();
    const prefetchedEmailRef = useRef(null);
    const [hideNavbar, setHideNavbar] = useState(false);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme)
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme])

    useEffect(() => {
        if (userLoading || !user?.email) return;
        if (prefetchedEmailRef.current === user.email) return;
        prefetchedEmailRef.current = user.email;

        const favoriteFirst = Boolean(settings?.isFavorite);

        queryClient.query({
            queryKey: ["locations", user.email, "", "", 1, favoriteFirst, limit],
            queryFn: async () => {
                const { data } = await axiosInstance.get(
                    `/locations?email=${user.email}&locationName=&owner=&skip=0&limit=${limit}&favoriteFirst=${favoriteFirst}`,
                    { silent: true }
                );
                return data;
            },
            staleTime: "static",
            retry: 0,
        }).catch(() => {});

        queryClient.query({
            queryKey: ["owners", user.email],
            queryFn: async () => {
                const { data } = await axiosInstance.get(`/owners?email=${user.email}`, { silent: true });
                return data;
            },
            staleTime: "static",
            retry: 0,
        }).catch(() => {});

        queryClient.query({
            queryKey: ["profile-info", user.email],
            queryFn: async () => {
                const { data } = await axiosInstance.get(`/profile/info?email=${user.email}`, { silent: true });
                return data;
            },
            staleTime: "static",
            retry: 0,
        }).catch(() => {});
    }, [user?.email, userLoading, queryClient, settings?.isFavorite, limit]);

    return (
        <div className="min-h-dvh bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
            <Outlet context={{ setHideNavbar }}></Outlet>
            {!hideNavbar && <Navbar />}
        </div>
    );
};

export default Root;