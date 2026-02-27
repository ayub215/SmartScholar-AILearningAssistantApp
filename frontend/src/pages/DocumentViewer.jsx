import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, MessageSquare, FileText, Zap, Layers, HelpCircle, Loader, Expand, ExternalLink } from 'lucide-react';
import clsx from 'clsx';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

import ChatTab from '../components/tabs/ChatTab';
import SummaryTab from '../components/tabs/SummaryTab';
import FlashcardsTab from '../components/tabs/FlashcardsTab';
import QuizTab from '../components/tabs/QuizTab';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

const DocumentViewer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [documentData, setDocumentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('content');
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);

    useEffect(() => {
        const fetchDocument = async () => {
            try {
                const { data } = await api.get(`/documents/${id}`);
                setDocumentData(data);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load document');
                navigate('/dashboard/documents');
            } finally {
                setLoading(false);
            }
        };
        fetchDocument();
    }, [id, navigate]);

    useEffect(() => {
        if (documentData && !documentData.summary) {
            // Pre-generate summary in background if missing
            api.post('/ai/summary', { documentId: id })
                .then(({ data }) => {
                    setDocumentData(prev => ({ ...prev, summary: data.summary }));
                })
                .catch(err => console.error("Background summary failed", err));
        }
    }, [documentData, id]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] bg-[#0f172a]">
            <div className="relative">
                <div className="h-12 w-12 rounded-full border-t-2 border-emerald-500 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-2 w-2 bg-emerald-500 rounded-full animate-ping"></div>
                </div>
            </div>
            <p className="mt-6 text-slate-500 font-bold text-xs uppercase tracking-[0.2em] animate-pulse">Decrypting scrolls...</p>
        </div>
    );

    if (!documentData) return null;

    const fileUrl = `http://localhost:5001/${documentData.filePath.replace(/\\/g, '/')}`;

    const tabs = [
        { id: 'content', label: 'Knowledge Base', icon: FileText, color: 'text-emerald-400' },
        { id: 'chat', label: 'AI Assistant', icon: MessageSquare, color: 'text-blue-400' },
        { id: 'summary', label: 'Quick Recap', icon: Zap, color: 'text-amber-400' },
        { id: 'flashcards', label: 'Flashcards', icon: Layers, color: 'text-purple-400' },
        { id: 'quiz', label: 'Quiz Center', icon: HelpCircle, color: 'text-rose-400' },
    ];

    return (
        <div className="h-[calc(100vh-5rem)] flex flex-col bg-[#0f172a] p-4 lg:p-6 pt-0">
            {/* Ambient Background */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 bg-[#0f172a]" />

            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 mt-2">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/dashboard/documents')}
                        className="group flex items-center justify-center w-10 h-10 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all active:scale-90"
                    >
                        <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Active Document</span>
                            <div className="h-0.5 w-3 bg-emerald-500/20 rounded-full" />
                        </div>
                        <h1 className="text-xl font-black text-white truncate max-w-xl tracking-tight">
                            {documentData.title}
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-slate-300 uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all group"
                    >
                        <ExternalLink size={14} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                        External View
                    </a>
                </div>
            </header>

            {/* Premium Tab Navigation - Condensed */}
            <div className="flex gap-1.5 p-1 bg-white/[0.02] border border-white/5 rounded-2xl mb-4 backdrop-blur-3xl overflow-x-auto no-scrollbar">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={clsx(
                            'flex items-center gap-2.5 px-5 py-2.5 font-bold text-[10px] uppercase tracking-widest transition-all rounded-xl whitespace-nowrap',
                            activeTab === tab.id
                                ? 'bg-white/10 text-white shadow-lg ring-1 ring-white/10'
                                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                        )}
                    >
                        <tab.icon size={16} className={clsx('transition-colors', activeTab === tab.id ? tab.color : 'text-current')} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-hidden flex flex-col relative z-10">
                <AnimatePresence mode="wait">
                    {activeTab === 'content' ? (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0, scale: 0.99 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.01 }}
                            className="flex-1 flex flex-col min-h-0"
                        >
                            <div className="bg-white/[0.01] rounded-[1.5rem] border border-white/5 shadow-2xl flex flex-col flex-1 overflow-hidden backdrop-blur-xl">
                                <div className="px-6 py-3 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                                    <h2 className="text-white font-black text-[9px] uppercase tracking-[0.2em] flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                        Interactive Viewport
                                    </h2>
                                    <div className="flex items-center gap-4 text-slate-500 text-[8px] font-black uppercase tracking-widest">
                                        V4.2 READY
                                    </div>
                                </div>

                                <div className="flex-1 bg-black/10 p-4">
                                    <div className="w-full h-full bg-[#1e293b]/50 rounded-xl shadow-inner overflow-hidden border border-white/5 relative group">
                                        <iframe
                                            src={`${fileUrl}#toolbar=1`}
                                            title={documentData.title}
                                            className="w-full h-full border-none invert brightness-90 contrast-110"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="flex-1 overflow-y-auto h-full pr-2 custom-scrollbar"
                        >
                            <div className="bg-white/[0.01] border border-white/5 rounded-[1.5rem] p-6 lg:p-8 min-h-full backdrop-blur-3xl">
                                {activeTab === 'chat' && <ChatTab documentId={id} />}
                                {activeTab === 'summary' && <SummaryTab documentId={id} existingSummary={documentData.summary} />}
                                {activeTab === 'flashcards' && <FlashcardsTab documentId={id} />}
                                {activeTab === 'quiz' && <QuizTab documentId={id} />}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* CSS for custom scrollbar */}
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
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
};

export default DocumentViewer;
