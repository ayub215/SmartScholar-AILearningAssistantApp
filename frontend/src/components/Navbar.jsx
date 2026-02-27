import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useSearch } from '../context/SearchContext';
import { Brain, Bell, User as UserIcon, Search, CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = ({ onToggleSidebar }) => {
    const { user } = useAuth();
    const { notifications, markAsRead, clearNotifications } = useNotifications();
    const { searchQuery, setSearchQuery } = useSearch();
    const navigate = useNavigate();
    const location = useLocation();
    const [showNotifications, setShowNotifications] = useState(false);

    const unreadCount = notifications.filter(n => !n.read).length;

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle2 className="text-emerald-500" size={16} />;
            case 'error': return <AlertCircle className="text-rose-500" size={16} />;
            default: return <Info className="text-blue-500" size={16} />;
        }
    };

    return (
        <header className="h-20 bg-[#0f172a]/80 backdrop-blur-xl border-b border-white/5 fixed top-0 w-full z-20 flex items-center justify-between px-8">
            <div
                className="flex items-center gap-3 cursor-pointer group select-none"
                onClick={onToggleSidebar}
            >
                <div className="bg-primary-500 p-2.5 rounded-xl text-white shadow-lg shadow-primary-500/20 group-hover:scale-110 active:scale-95 transition-transform">
                    <Brain size={24} />
                </div>
                <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 group-hover:to-primary-400 transition-colors">
                    SmartScholar
                </span>
            </div>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex items-center flex-1 max-w-md mx-10 relative group">
                <Search className="absolute left-4 text-slate-500 group-focus-within:text-primary-500 transition-colors" size={18} />
                <input
                    type="text"
                    placeholder="Search documents..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-12 pr-4 text-sm text-slate-200 outline-none focus:border-primary-500 focus:bg-white/10 transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => {
                        if (location.pathname !== '/dashboard/documents') {
                            navigate('/dashboard/documents');
                        }
                    }}
                />
            </div>

            <div className="flex items-center gap-6">
                <div className="relative">
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="p-2.5 text-slate-400 hover:text-primary-500 hover:bg-white/5 rounded-xl transition-all relative group"
                    >
                        <Bell size={22} />
                        {unreadCount > 0 && (
                            <span className="absolute top-2.5 right-3 w-2 h-2 bg-primary-500 rounded-full border-2 border-[#0f172a] group-hover:scale-110 transition-transform"></span>
                        )}
                    </button>

                    <AnimatePresence>
                        {showNotifications && (
                            <>
                                <div
                                    className="fixed inset-0 z-30"
                                    onClick={() => setShowNotifications(false)}
                                />
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 mt-4 w-80 bg-[#1e293b] border border-white/10 rounded-2xl shadow-2xl z-40 overflow-hidden"
                                >
                                    <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                                        <h3 className="text-xs font-black uppercase tracking-widest text-white/50">Notifications</h3>
                                        <button
                                            onClick={clearNotifications}
                                            className="text-[10px] font-bold text-primary-500 hover:text-white transition-colors"
                                        >
                                            Clear All
                                        </button>
                                    </div>
                                    <div className="max-h-80 overflow-y-auto custom-scrollbar">
                                        {notifications.length === 0 ? (
                                            <div className="p-8 text-center">
                                                <Bell className="mx-auto text-slate-700 mb-2" size={32} />
                                                <p className="text-xs text-slate-500 font-medium">All caught up!</p>
                                            </div>
                                        ) : (
                                            notifications.map((n) => (
                                                <div
                                                    key={n.id}
                                                    onClick={() => markAsRead(n.id)}
                                                    className={`p-4 border-b border-white/5 cursor-pointer transition-colors hover:bg-white/5 ${!n.read ? 'bg-primary-500/5' : ''}`}
                                                >
                                                    <div className="flex gap-3">
                                                        <div className="mt-0.5">{getIcon(n.type)}</div>
                                                        <div className="flex-1">
                                                            <p className={`text-xs font-medium ${!n.read ? 'text-white' : 'text-slate-400'}`}>
                                                                {n.message}
                                                            </p>
                                                            <p className="text-[10px] text-slate-600 mt-1 font-bold">
                                                                {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>

                <div className="h-8 w-[1px] bg-white/10"></div>

                <div
                    onClick={() => navigate('/dashboard/profile')}
                    className="flex items-center gap-4 bg-white/5 p-1.5 pr-4 rounded-2xl group cursor-pointer hover:bg-white/10 border border-white/5 transition-all"
                >
                    <div className="h-10 w-10 rounded-xl bg-primary-500 flex items-center justify-center text-white font-black shadow-lg shadow-primary-500/10 group-hover:scale-105 transition-transform">
                        {user?.username?.charAt(0).toUpperCase() || <UserIcon size={20} />}
                    </div>
                    <div className="text-left hidden sm:block">
                        <p className="text-sm font-bold text-white group-hover:text-primary-400 transition-colors">
                            {user?.username || 'Learner'}
                        </p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight truncate max-w-[120px]">
                            {user?.email}
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
