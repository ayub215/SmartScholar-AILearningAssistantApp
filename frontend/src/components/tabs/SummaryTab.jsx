import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { FileText, Sparkles, Loader, Zap, BookOpen, Lightbulb, Search, X, Wand2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const SummaryModal = ({ isOpen, onClose, summary, title }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            {/* Backdrop with aggressive blur */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-[#020617]/90 backdrop-blur-2xl"
            />

            {/* Modal Content */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative bg-white/[0.02] border border-white/10 rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col backdrop-blur-3xl"
            >
                {/* Header */}
                <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                            <Zap size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white tracking-tight">Intelligence Briefing</h2>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">AI-Generated Summary</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 flex items-center justify-center bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar">
                    <div className="prose prose-invert max-w-none">
                        <div className="text-slate-300 text-base leading-relaxed space-y-6">
                            {summary.split('\n\n').map((paragraph, idx) => {
                                if (paragraph.startsWith('**') || paragraph.startsWith('React JS:')) {
                                    return (
                                        <div key={idx} className="flex items-center gap-3 mt-8 mb-4">
                                            <div className="h-0.5 w-5 bg-emerald-500 rounded-full" />
                                            <h3 className="text-xl font-black text-white tracking-tight leading-none">{paragraph.replace(/\*\*/g, '')}</h3>
                                        </div>
                                    );
                                }
                                if (paragraph.includes('•') || paragraph.includes('- ')) {
                                    return (
                                        <ul key={idx} className="space-y-4 my-8 bg-white/[0.02] border border-white/5 p-8 rounded-[2rem]">
                                            {paragraph.split('\n').map((line, lIdx) => (
                                                <li key={lIdx} className="flex gap-4 items-start">
                                                    <div className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                                                    <span className="text-slate-300 font-medium">{line.replace(/^[•-]\s*/, '')}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    );
                                }
                                return <p key={idx} className="bg-white/[0.01] p-6 rounded-2xl border border-white/[0.02]">{paragraph}</p>;
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer Deco */}
                <div className="px-10 py-6 border-t border-white/5 bg-white/[0.01] flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">End of Intelligence Feed</span>
                    <div className="flex gap-1">
                        {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-slate-800" />)}
                    </div>
                </div>
            </motion.div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 20px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.1);
                }
            `}</style>
        </div>
    );
};

const SummaryTab = ({ documentId, existingSummary }) => {
    const [summary, setSummary] = useState(existingSummary || '');
    const [loadingSummary, setLoadingSummary] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(!!existingSummary);

    useEffect(() => {
        if (existingSummary && !summary) {
            setSummary(existingSummary);
            setIsModalOpen(true);
        }
    }, [existingSummary, summary]);

    const handleGenerateSummary = async () => {
        setLoadingSummary(true);
        try {
            const { data } = await api.post('/ai/summary', { documentId });
            setSummary(data.summary);
            setIsModalOpen(true);
            toast.success('Information synthesized');
        } catch (error) {
            console.error(error);
            toast.error('Synthesis failed');
        } finally {
            setLoadingSummary(false);
        }
    };

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Summary Header - Condensed */}
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                    <div className="w-1 h-1 rounded-full bg-amber-500" />
                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">Synthesis Module</span>
                </div>
                <h2 className="text-xl font-black text-white tracking-tight">Quick Recap</h2>
                <p className="text-slate-500 text-xs font-medium">Extracting the essence of your materials through AI analysis.</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-8 pr-2 custom-scrollbar">
                {/* Generate Summary Card */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative group p-8 bg-white/[0.02] border border-white/5 rounded-[2rem] overflow-hidden backdrop-blur-xl"
                >
                    <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                        <div className="relative">
                            <div className="w-20 h-20 bg-amber-500/10 rounded-[1.8rem] flex items-center justify-center text-amber-500 border border-amber-500/20 group-hover:scale-110 transition-transform duration-500">
                                <Sparkles size={36} />
                            </div>
                            <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-[9px] font-black border-4 border-[#0f172a] animate-bounce">
                                <Wand2 size={10} />
                            </div>
                        </div>

                        <div className="space-y-2 max-w-sm mx-auto">
                            <h3 className="text-xl font-black text-white">Synthesize Knowledge</h3>
                            <p className="text-slate-500 text-xs leading-relaxed font-medium">
                                Convert thousands of words into actionable key points.
                            </p>
                        </div>

                        <div className="flex flex-col items-center gap-4 w-full pt-2">
                            <button
                                onClick={handleGenerateSummary}
                                disabled={loadingSummary}
                                className="w-full max-w-sm bg-amber-500 hover:bg-amber-400 text-white px-8 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest shadow-xl shadow-amber-500/10 transition-all disabled:opacity-30 flex items-center justify-center gap-3 active:scale-95 group/btn"
                            >
                                {loadingSummary ? <Loader className="animate-spin h-4 w-4" /> : <Zap size={16} className="group-hover:rotate-12 transition-transform" />}
                                <span>{loadingSummary ? 'Synthesizing...' : 'Start Extraction'}</span>
                            </button>

                            {summary && (
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white hover:bg-white/10 transition-all"
                                >
                                    <FileText size={16} className="text-amber-500" />
                                    Access Generated Feed
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 p-10 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity">
                        <Sparkles size={120} className="text-amber-500" />
                    </div>
                </motion.div>

                {summary && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        className="p-10 bg-white/[0.01] rounded-[2.5rem] border border-white/5 text-slate-500 italic text-sm leading-relaxed line-clamp-4 relative overflow-hidden"
                    >
                        {summary}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] to-transparent pointer-events-none" />
                    </motion.div>
                )}
            </div>

            <AnimatePresence>
                <SummaryModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    summary={summary}
                />
            </AnimatePresence>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 20px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.1);
                }
            `}</style>
        </div>
    );
};

export default SummaryTab;
