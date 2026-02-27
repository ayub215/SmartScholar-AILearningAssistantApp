import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FileText, Trash2, Loader, Layers, Brain, Clock, ChevronRight, Plus, Sparkles, TrendingUp, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import UploadModal from '../components/UploadModal';

const Dashboard = () => {
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [activities, setActivities] = useState([]);
    const [flashcardsCount, setFlashcardsCount] = useState(0);
    const [quizzesCount, setQuizzesCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            const results = await Promise.allSettled([
                api.get('/documents'),
                api.get('/flashcards'),
                api.get('/quizzes'),
                api.get('/activities')
            ]);

            const docsRes = results[0].status === 'fulfilled' ? results[0].value : { data: [] };
            const flashRes = results[1].status === 'fulfilled' ? results[1].value : { data: [] };
            const quizRes = results[2].status === 'fulfilled' ? results[2].value : { data: [] };
            const activityRes = results[3].status === 'fulfilled' ? results[3].value : { data: [] };

            setDocuments(docsRes.data || []);
            setFlashcardsCount(flashRes.data?.length || 0);
            setQuizzesCount(quizRes.data?.length || 0);
            setActivities(activityRes.data || []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleUploadSuccess = () => {
        fetchAllData();
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] bg-[#0f172a]">
            <div className="relative">
                <div className="h-16 w-16 rounded-full border-t-2 border-primary-500 animate-spin"></div>
                <Brain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-500" size={24} />
            </div>
            <p className="mt-6 text-slate-400 font-medium tracking-wide animate-pulse">Syncing your learning data...</p>
        </div>
    );

    const stats = [
        {
            label: 'Documents',
            value: documents.length,
            icon: FileText,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10',
            border: 'border-blue-500/20'
        },
        {
            label: 'Flashcards',
            value: flashcardsCount,
            icon: Layers,
            color: 'text-purple-400',
            bg: 'bg-purple-500/10',
            border: 'border-purple-500/20'
        },
        {
            label: 'Quizzes',
            value: quizzesCount,
            icon: Brain,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
            border: 'border-emerald-500/20'
        },
    ];

    const getActivityIcon = (type) => {
        switch (type) {
            case 'UPLOAD': return <FileText size={16} />;
            case 'VIEW': return <Layers size={16} />;
            case 'ATTEMPT': return <Brain size={16} />;
            default: return <Clock size={16} />;
        }
    };

    const getActivityColors = (type) => {
        switch (type) {
            case 'UPLOAD': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
            case 'VIEW': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
            case 'ATTEMPT': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
            default: return 'text-slate-400 bg-white/5 border-white/10';
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 pt-0">
            {/* Ambient Background Glow */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary-500/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-500/5 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-7xl mx-auto">
                <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 mb-2"
                        >
                            <div className="h-1 w-8 bg-primary-500 rounded-full" />
                            <span className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em]">Knowledge Hub</span>
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl font-extrabold text-white tracking-tight"
                        >
                            Welcome back
                        </motion.h1>
                    </div>

                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => setIsUploadModalOpen(true)}
                        className="group flex items-center gap-3 px-6 py-3.5 bg-primary-600 text-white rounded-2xl font-bold transition-all shadow-xl shadow-primary-500/20 hover:bg-primary-500 active:scale-95"
                    >
                        <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        <span>Analyze New Document</span>
                    </motion.button>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white/[0.02] backdrop-blur-3xl p-8 rounded-[2.5rem] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all group overflow-hidden relative"
                        >
                            <div className="relative z-10 flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                                        {stat.label}
                                    </p>
                                    <div className="flex items-baseline gap-2">
                                        <p className="text-4xl font-black text-white">{stat.value}</p>
                                        <TrendingUp size={14} className="text-emerald-500 mb-1" />
                                    </div>
                                </div>
                                <div className={`p-5 rounded-2xl ${stat.bg} ${stat.color} border ${stat.border} shadow-inner group-hover:scale-110 transition-transform duration-500`}>
                                    <stat.icon size={28} />
                                </div>
                            </div>
                            {/* Decorative Grid Pattern */}
                            <div className="absolute inset-0 opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '16px 16px' }} />
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Activity Feed */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="lg:col-span-2 space-y-6"
                    >
                        <div className="flex items-center justify-between px-2">
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <Clock className="text-primary-500" size={20} />
                                Recent Insights
                            </h2>
                            <Link to="/dashboard/documents" className="text-xs font-bold text-primary-400 hover:text-primary-300 transition-colors uppercase tracking-widest">
                                View Library
                            </Link>
                        </div>

                        <div className="space-y-4">
                            {(() => {
                                const combinedFeed = [...activities, ...documents.map(d => ({ ...d, type: 'UPLOAD', isDoc: true }))]
                                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                                    .slice(0, 6);

                                if (combinedFeed.length === 0) {
                                    return (
                                        <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-16 text-center">
                                            <div className="h-20 w-20 bg-white/5 rounded-3xl mx-auto flex items-center justify-center mb-6 border border-white/5">
                                                <Search className="text-slate-600" size={32} />
                                            </div>
                                            <h3 className="text-white font-bold text-lg mb-2">No data recorded yet</h3>
                                            <p className="text-slate-500 text-sm max-w-xs mx-auto">Upload your first PDF to start generating AI insights and tracking your progress.</p>
                                        </div>
                                    );
                                }

                                return combinedFeed.map((activity, idx) => (
                                    <motion.div
                                        key={activity._id || idx}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.5 + (idx * 0.05) }}
                                        className="group p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between hover:bg-white/[0.04] hover:border-white/10 transition-all cursor-pointer backdrop-blur-xl"
                                        onClick={() => activity.isDoc && navigate(`/dashboard/documents/${activity._id}`)}
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className={`h-12 w-12 rounded-xl flex items-center justify-center border transition-all group-hover:scale-110 ${getActivityColors(activity.type)}`}>
                                                {getActivityIcon(activity.type)}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-white group-hover:text-primary-400 transition-colors line-clamp-1">
                                                    {activity.title || activity.filename || 'Processed Resource'}
                                                </h4>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className="text-[10px] text-slate-500 font-medium">
                                                        {new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', month: 'short', day: '2-digit' }).format(new Date(activity.createdAt))}
                                                    </span>
                                                    <div className="h-1 w-1 bg-slate-700 rounded-full" />
                                                    <span className={`text-[9px] font-black tracking-[0.15em] uppercase px-2 py-0.5 rounded border ${getActivityColors(activity.type)}`}>
                                                        {activity.type}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-600 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                                    </motion.div>
                                ));
                            })()}
                        </div>
                    </motion.div>

                    {/* Quick Tips / Sidebar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="space-y-6"
                    >
                        <h2 className="text-xl font-bold text-white flex items-center gap-3 px-2">
                            <Sparkles className="text-amber-500" size={20} />
                            Study Pro
                        </h2>

                        <div className="bg-gradient-to-br from-primary-600 to-indigo-700 rounded-[2rem] p-8 text-white relative overflow-hidden group shadow-2xl shadow-primary-500/10">
                            <div className="relative z-10">
                                <h3 className="text-xl font-black mb-4 leading-tight">Master Active Recall</h3>
                                <p className="text-primary-100 text-sm leading-relaxed mb-6 opacity-80">
                                    Did you know? Reviewing cards 3x per day increases retention by 40%. Start a session now!
                                </p>
                                <button
                                    onClick={() => navigate('/dashboard/flashcards')}
                                    className="w-full py-3.5 bg-white text-primary-700 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-primary-50 transition-colors shadow-lg"
                                >
                                    Launch Session
                                </button>
                            </div>
                            <Brain className="absolute -bottom-6 -right-6 text-white/10 transition-transform group-hover:scale-110" size={120} />
                        </div>

                        <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 backdrop-blur-md">
                            <h3 className="text-white font-bold mb-6 flex items-center justify-between">
                                Goal Tracking
                                <span className="text-[10px] text-primary-400 font-black tracking-widest uppercase">Beta</span>
                            </h3>
                            <div className="space-y-6">
                                {[
                                    { label: 'Summaries', current: documents.length, target: 10, color: 'bg-blue-500' },
                                    { label: 'Quiz Mastery', current: quizzesCount > 0 ? (quizzesCount * 2) : 0, target: 20, color: 'bg-emerald-500' },
                                ].map((goal, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400 font-medium">{goal.label}</span>
                                            <span className="text-white font-bold">{Math.min(100, Math.round((goal.current / goal.target) * 100))}%</span>
                                        </div>
                                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min(100, (goal.current / goal.target) * 100)}%` }}
                                                className={`h-full ${goal.color}`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onUploadSuccess={handleUploadSuccess}
            />
        </div>
    );
};

export default Dashboard;
