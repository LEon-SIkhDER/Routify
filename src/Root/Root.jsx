import React, { useContext, useEffect, } from 'react';
import Navbar from '../Components/SharedComponents/Navbar';
import { Outlet } from 'react-router';
import AuthContext from '../Context/AuthContext';

const Root = () => {
    const { theme } = useContext(AuthContext)
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme)
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme])

    return (
        <div className="min-h-dvh bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
            <Outlet></Outlet>
            <Navbar />
        </div>
    );
};

export default Root;