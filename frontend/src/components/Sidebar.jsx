import { Home, LayoutDashboard, FileText, BookOpen, User, LogOut, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { NavLink, useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const Sidebar = ({ isOpen }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const navItems = [
        { name: 'Home', path: '/', icon: Home, color: 'text-slate-400' },
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, color: 'text-emerald-400' },
        { name: 'Documents', path: '/dashboard/documents', icon: FileText, color: 'text-blue-400' },
        { name: 'Flashcards', path: '/dashboard/flashcards', icon: BookOpen, color: 'text-purple-400' },
        { name: 'Profile', path: '/dashboard/profile', icon: User, color: 'text-amber-400' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <aside className={clsx(
            "bg-[#0f172a] border-r border-white/5 flex flex-col h-[calc(100vh-5rem)] fixed left-0 bottom-0 transition-all duration-300 z-10 overflow-hidden",
            isOpen ? "w-64 opacity-100 translate-x-0 shadow-2xl shadow-black/50" : "w-0 opacity-0 -translate-x-full"
        )}>
            <div className="flex-1 w-64 px-4 flex flex-col justify-between pb-8 pt-6">
                <nav className="space-y-2">
                    {navItems.map((item, index) => (
                        <motion.div
                            key={item.path}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    clsx(
                                        'flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 font-bold text-sm tracking-wide group relative overflow-hidden',
                                        isActive
                                            ? 'bg-white/5 text-white border border-white/10 ring-1 ring-white/5 shadow-xl'
                                            : 'text-slate-500 hover:text-white hover:bg-white/5'
                                    )
                                }
                            >
                                <item.icon size={20} className={clsx(
                                    'transition-transform duration-300 group-hover:scale-110',
                                    item.color
                                )} />
                                <span>{item.name}</span>
                                <ChevronLeft size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                            </NavLink>
                        </motion.div>
                    ))}
                </nav>

                <div className="pt-6 border-t border-white/5">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-5 py-3.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 rounded-2xl transition-all duration-300 font-bold group"
                    >
                        <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Logout</span>
                    </button>

                    <div className="mt-8 px-5">
                        <div className="p-4 bg-gradient-to-br from-primary-600/20 to-indigo-600/20 rounded-2xl border border-white/5">
                            <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-1">Status</p>
                            <div className="flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-xs text-slate-300 font-bold">Systems Online</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
