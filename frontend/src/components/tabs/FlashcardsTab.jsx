import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { BookOpen, Plus, Loader, ChevronLeft, ChevronRight, RotateCcw, Star, Brain, Trash2, Zap, Play, Layers } from 'lucide-react';
import { toast } from 'react-toastify';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import DeleteModal from '../DeleteModal';

const FlashcardsTab = ({ documentId }) => {
    const [sets, setSets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [activeSet, setActiveSet] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [setToDelete, setSetToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchSets();
    }, [documentId]);

    const fetchSets = async () => {
        try {
            const { data } = await api.get(`/flashcards`, { params: { documentId } });
            setSets(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const { data } = await api.post('/ai/flashcards', { documentId, amount: 10 });
            setSets([data, ...sets]);
            toast.success('Neural mapping complete: Flashcards generated');
        } catch (error) {
            console.error(error);
            toast.error('Flashcard generation failed');
        } finally {
            setGenerating(false);
        }
    };

    const handleDeleteSet = (e, set) => {
        e.stopPropagation();
        setSetToDelete(set);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!setToDelete) return;
        setDeleting(true);
        try {
            await api.delete(`/flashcards/${setToDelete._id}`);
            setSets(sets.filter(s => s._id !== setToDelete._id));
            toast.success('Knowledge set purged');
            setIsDeleteModalOpen(false);
        } catch (error) {
            console.error(error);
        } finally {
            setDeleting(false);
        }
    };

    if (activeSet) {
        return <StudyMode set={activeSet} onExit={() => setActiveSet(null)} />;
    }

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-1 h-1 rounded-full bg-purple-500" />
                        <span className="text-[9px] font-black text-purple-500 uppercase tracking-widest">Rote Learning Modality</span>
                    </div>
                    <h2 className="text-xl font-black text-white tracking-tight">Active Flashcards</h2>
                    <p className="text-slate-500 text-xs font-medium">{sets.length} specialized knowledge sets available.</p>
                </div>
                <button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-500 transition-all flex items-center gap-2 disabled:opacity-30 shadow-xl shadow-purple-500/10 font-black text-[10px] uppercase tracking-widest active:scale-95 group"
                >
                    {generating ? <Loader className="animate-spin h-4 w-4" /> : <Plus size={16} className="group-hover:rotate-90 transition-transform" />}
                    <span>Generate New Set</span>
                </button>
            </div>

            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-3">
                    <div className="h-10 w-10 rounded-full border-t-2 border-purple-500 animate-spin"></div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest animate-pulse">Syncing Flashcards...</p>
                </div>
            ) : sets.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-10 bg-white/[0.01] border border-white/5 rounded-[2.5rem] space-y-6 backdrop-blur-3xl text-center">
                    <div className="w-20 h-20 bg-purple-500/10 rounded-[1.8rem] flex items-center justify-center text-purple-500 shadow-inner border border-purple-500/20">
                        <Layers size={40} />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-black text-white">No knowledge sets found</h3>
                        <p className="text-slate-500 text-xs max-w-xs mx-auto font-medium">Generate your first set of flashcards to begin intensive study.</p>
                    </div>
                    <button
                        onClick={handleGenerate}
                        className="bg-purple-600 text-white px-8 py-4 rounded-2xl hover:bg-purple-500 shadow-xl shadow-purple-500/10 transition-all font-black text-[10px] uppercase tracking-widest active:scale-95 flex items-center gap-2"
                    >
                        <Zap size={16} />
                        Initialize Synthesis
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pr-2 custom-scrollbar pb-10">
                    {sets.map((set, idx) => (
                        <motion.div
                            key={set._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.04 }}
                            onClick={() => setActiveSet(set)}
                            className="group bg-white/[0.01] p-6 rounded-[2rem] border border-white/5 hover:border-purple-500/30 hover:bg-white/[0.03] shadow-sm hover:shadow-2xl transition-all cursor-pointer flex flex-col gap-8 overflow-hidden relative backdrop-blur-xl"
                        >
                            {/* Card Decoration */}
                            <div className="absolute -top-8 -right-8 w-24 h-24 bg-purple-500/5 blur-[40px] rounded-full group-hover:bg-purple-500/10 transition-colors" />

                            <div className="flex justify-between items-start relative z-10">
                                <div className="w-10 h-10 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center border border-purple-500/20 shadow-inner group-hover:scale-110 group-hover:-rotate-6 transition-transform">
                                    <BookOpen size={20} />
                                </div>
                                <button
                                    onClick={(e) => handleDeleteSet(e, set)}
                                    className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="space-y-2 relative z-10">
                                <h4 className="text-lg font-black text-white group-hover:text-purple-400 transition-colors">Study Set {idx + 1}</h4>
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5">
                                        {set.cards.length} Cards
                                    </span>
                                    <div className="h-0.5 w-0.5 rounded-full bg-slate-700" />
                                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                                        Active
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-[9px] font-black text-purple-400 bg-purple-500/5 w-fit px-4 py-2 rounded-lg border border-purple-500/10 active:scale-95 group/btn transition-all relative z-10">
                                <Play size={12} fill="currentColor" className="group-hover/btn:scale-125 transition-transform" />
                                INITIATE STUDY
                                <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Purge Knowledge Set"
                message="This will permanently remove these neural mappings. Proceed with deletion?"
                confirmText="Confirm Purge"
                loading={deleting}
            />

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

const StudyMode = ({ set, onExit }) => {
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [localCards, setLocalCards] = useState(set.cards);

    const currentCard = localCards[currentCardIndex];

    const saveProgress = async (updatedCards) => {
        try {
            await api.put(`/flashcards/${set._id}`, { cards: updatedCards });
        } catch (error) {
            console.error('Failed to save progress', error);
        }
    };

    const handleFlip = () => {
        if (!isFlipped && !currentCard.isReviewed) {
            const updatedCards = [...localCards];
            updatedCards[currentCardIndex].isReviewed = true;
            setLocalCards(updatedCards);
            saveProgress(updatedCards);
            toast.info('Neural pathway strengthened', { autoClose: 1000, position: 'bottom-center' });
        }
        setIsFlipped(!isFlipped);
    };

    const nextCard = () => {
        setIsFlipped(false);
        if (currentCardIndex < localCards.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const setCurrentIndex = (val) => {
        if (typeof val === 'function') {
            setCurrentCardIndex(val);
        } else {
            setCurrentCardIndex(val);
        }
    };

    const prevCard = () => {
        setIsFlipped(false);
        if (currentCardIndex > 0) {
            setCurrentCardIndex(prev => prev - 1);
        }
    };

    const toggleStar = async (e) => {
        e.stopPropagation();
        const updatedCards = [...localCards];
        updatedCards[currentCardIndex].isStarred = !updatedCards[currentCardIndex].isStarred;
        setLocalCards(updatedCards);
        saveProgress(updatedCards);
        toast.success(updatedCards[currentCardIndex].isStarred ? 'Marked as Critical' : 'Critical mark removed', {
            icon: '⭐',
            position: "top-right",
            autoClose: 2000,
        });
    };

    return (
        <div className="flex flex-col items-center h-full">
            <div className="w-full flex items-center justify-between mb-8">
                <button
                    onClick={onExit}
                    className="flex items-center gap-2 text-[9px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-all group"
                >
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                        <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                    </div>
                    Terminal Session
                </button>
                <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
                    <div className="flex gap-1">
                        {localCards.map((_, i) => (
                            <div
                                key={i}
                                className={clsx("h-1 rounded-full transition-all", {
                                    'w-3 bg-purple-500': i === currentCardIndex,
                                    'w-1 bg-white/10': i !== currentCardIndex && !localCards[i].isReviewed,
                                    'w-1 bg-emerald-500/40': i !== currentCardIndex && localCards[i].isReviewed
                                })}
                            />
                        ))}
                    </div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{currentCardIndex + 1} / {localCards.length}</span>
                </div>
            </div>

            <div className="flex-1 w-full max-w-xl flex flex-col items-center justify-center gap-10">
                <div
                    className="relative w-full aspect-[16/10] cursor-pointer group"
                    style={{ perspective: '1500px' }}
                    onClick={handleFlip}
                >
                    <motion.div
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                        className="w-full h-full relative"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Front Side */}
                        <div
                            className="absolute inset-0 backface-hidden bg-white/[0.01] border border-white/5 rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center p-8 text-center backdrop-blur-3xl overflow-hidden"
                            style={{ backfaceVisibility: 'hidden' }}
                        >
                            <div className="absolute top-6 left-6">
                                <span className="inline-flex items-center px-3 py-1.5 bg-white/5 text-slate-400 rounded-lg text-[8px] font-black tracking-widest uppercase border border-white/5">
                                    {currentCard.difficulty || 'Normal'} Intensity
                                </span>
                            </div>

                            <button
                                onClick={toggleStar}
                                className={clsx("absolute top-5 right-5 p-3 rounded-xl transition-all active:scale-95 group-hover:rotate-12", {
                                    'bg-amber-500 text-white shadow-lg shadow-amber-500/20': currentCard.isStarred,
                                    'bg-white/5 text-slate-600 hover:text-slate-400': !currentCard.isStarred
                                })}
                            >
                                <Star size={16} className={clsx({ 'fill-white': currentCard.isStarred })} />
                            </button>

                            {/* Background decoration */}
                            <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-purple-500/5 blur-[50px] rounded-full pointer-events-none" />

                            <h3 className="text-xl font-black text-white leading-tight tracking-tight relative z-10 px-4">{currentCard.question}</h3>
                            <div className="mt-8 flex flex-col items-center gap-2">
                                <div className="p-2 bg-white/5 rounded-full text-slate-500 group-hover:text-purple-400 transition-colors animate-bounce">
                                    <RotateCcw size={14} />
                                </div>
                                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Click to reveal</span>
                            </div>
                        </div>

                        {/* Back Side */}
                        <div
                            className="absolute inset-0 backface-hidden bg-gradient-to-br from-purple-600 to-indigo-700 text-white rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center p-8 text-center overflow-hidden"
                            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                        >
                            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />

                            <div className="flex flex-col items-center space-y-6 relative z-10">
                                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                                    <Brain size={24} />
                                </div>
                                <p className="text-lg font-black leading-relaxed tracking-tight px-4">{currentCard.answer}</p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                <div className="flex items-center gap-6">
                    <button
                        onClick={prevCard}
                        disabled={currentCardIndex === 0}
                        className="w-12 h-12 flex items-center justify-center bg-white/5 border border-white/10 rounded-xl disabled:opacity-0 hover:bg-white/10 text-white transition-all active:scale-90"
                    >
                        <ChevronLeft size={24} />
                    </button>

                    <div className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.2em] shadow-lg">
                        {Math.round(((currentCardIndex + 1) / localCards.length) * 100)}% COMPLETE
                    </div>

                    <button
                        onClick={nextCard}
                        disabled={currentCardIndex === localCards.length - 1}
                        className="w-12 h-12 flex items-center justify-center bg-purple-600 border border-purple-500/50 rounded-xl disabled:opacity-0 hover:bg-purple-500 text-white shadow-xl shadow-purple-500/10 transition-all active:scale-95"
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FlashcardsTab;
