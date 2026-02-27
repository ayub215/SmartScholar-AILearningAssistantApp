import React, { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <div className="min-h-screen bg-[#0f172a] flex flex-col overflow-x-hidden">
            <Navbar onToggleSidebar={toggleSidebar} />
            <div className="flex flex-1 pt-20 relative">
                <Sidebar isOpen={isSidebarOpen} />
                <main className={`flex-1 transition-all duration-300 min-h-[calc(100vh-5rem)] ${isSidebarOpen ? 'md:pl-64' : 'pl-0'}`}>
                    <div className="h-full w-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
