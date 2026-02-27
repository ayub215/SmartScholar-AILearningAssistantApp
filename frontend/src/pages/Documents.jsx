import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import { FileText, Trash2, Loader, Plus, Search, Layers, Brain, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import UploadModal from '../components/UploadModal';

const Documents = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const { searchQuery, setSearchQuery } = useSearch();

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const { data } = await api.get('/documents');
            setDocuments(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load documents');
        } finally {
            setLoading(false);
        }
    };

    const handleUploadSuccess = () => {
        fetchDocuments();
    };

    const handleDelete = async (e, id) => {
        e.preventDefault();
        if (!window.confirm('Are you sure you want to delete this document?')) return;

        try {
            await api.delete(`/documents/${id}`);
            toast.success('Document removed from library');
            setDocuments(documents.filter(doc => doc._id !== id));
        } catch (error) {
            console.error(error);
            toast.error('Delete failed');
        }
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const filteredDocuments = documents.filter(doc =>
        doc.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] bg-[#0f172a]">
            <div className="relative">
                <div className="h-16 w-16 rounded-full border-t-2 border-primary-500 animate-spin"></div>
                <Brain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-500" size={24} />
            </div>
            <p className="mt-6 text-slate-400 font-medium tracking-wide animate-pulse">Accessing your vaults...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 pt-0">
            {/* Ambient Lighting */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary-500/5 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 mb-1"
                        >
                            <div className="h-0.5 w-6 bg-emerald-500 rounded-full" />
                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.2em]">Study Material</span>
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl font-black text-white tracking-tight"
                        >
                            Knowledge Library
                        </motion.h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={16} />
                            <input
                                type="text"
                                placeholder="Search vaults..."
                                className="pl-11 pr-5 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-emerald-500/50 focus:bg-white/[0.08] outline-none w-full md:w-64 text-xs font-medium transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            onClick={() => setIsUploadModalOpen(true)}
                            className="flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/10 hover:bg-emerald-500 active:scale-95 transition-all"
                        >
                            <Plus size={18} />
                            <span>Add Knowledge</span>
                        </motion.button>
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    {filteredDocuments.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-[2.5rem] backdrop-blur-3xl"
                        >
                            <div className="mx-auto bg-white/5 w-20 h-20 rounded-[1.5rem] flex items-center justify-center mb-6 border border-white/5">
                                <FileText className="text-slate-600" size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">The library is empty</h3>
                            <p className="text-slate-500 text-xs max-w-xs mx-auto leading-relaxed font-medium">
                                {searchQuery ? "No matching records found in our records." : "Start your journey by uploading your first PDF document."}
                            </p>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredDocuments.map((doc, idx) => (
                                <motion.div
                                    key={doc._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.04 }}
                                    className="bg-white/[0.01] backdrop-blur-3xl border border-white/5 rounded-[1.8rem] hover:bg-white/[0.03] hover:border-white/10 transition-all group overflow-hidden flex flex-col h-full relative"
                                >
                                    <Link to={`/dashboard/documents/${doc._id}`} className="p-6 flex-1">
                                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white mb-6 shadow-xl shadow-emerald-500/10 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
                                            <FileText size={24} />
                                        </div>
                                        <h3 className="text-lg font-bold text-white leading-tight mb-2 group-hover:text-emerald-400 transition-colors line-clamp-2">
                                            {doc.title}
                                        </h3>
                                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-6">
                                            {formatFileSize(doc.fileSize)}
                                        </p>

                                        <div className="flex flex-wrap gap-2 mb-4">
                                            <div className="px-3 py-1.5 bg-purple-500/10 text-purple-400 rounded-lg text-[9px] font-black uppercase tracking-widest border border-purple-500/20 flex items-center gap-1.5">
                                                <Layers size={12} />
                                                {doc.flashcardCount || 0} Sets
                                            </div>
                                            <div className="px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-[9px] font-black uppercase tracking-widest border border-blue-500/20 flex items-center gap-1.5">
                                                <Brain size={12} />
                                                {doc.quizCount || 0} Quizzes
                                            </div>
                                        </div>
                                    </Link>

                                    <div className="px-6 py-4 bg-white/[0.01] border-t border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-[9px] text-slate-500 font-black uppercase tracking-widest">
                                            <Clock size={14} className="text-emerald-500/40" />
                                            {new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit' }).format(new Date(doc.createdAt))}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={(e) => handleDelete(e, doc._id)}
                                                className="p-2.5 text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                                                title="Secure Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                            <div className="p-2.5 text-slate-600 group-hover:text-emerald-500 transition-colors">
                                                <ChevronRight size={20} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Subtle decorative grid */}
                                    <div className="absolute inset-0 opacity-[0.02] pointer-events-none group-hover:opacity-[0.04] transition-opacity" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
                                </motion.div>
                            ))}
                        </div>
                    )}
                </AnimatePresence>

                <UploadModal
                    isOpen={isUploadModalOpen}
                    onClose={() => setIsUploadModalOpen(false)}
                    onUploadSuccess={handleUploadSuccess}
                />
            </div>
        </div>
    );
};

export default Documents;
