import React from 'react';
import Navbar from '../Components/SharedComponents/Navbar';
import { Outlet } from 'react-router';

const Root = () => {
    return (
        <div data-theme="dark" className="min-h-dvh bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
            <Outlet></Outlet>
            <Navbar />
        </div>
    );
};

export default Root;