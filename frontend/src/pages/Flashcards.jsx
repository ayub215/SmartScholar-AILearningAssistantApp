import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useSearch } from '../context/SearchContext';
import { BookOpen, Plus, Loader, ChevronLeft, ChevronRight, RotateCcw, Star, Brain, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import DeleteModal from '../components/DeleteModal';

const Flashcards = () => {
    const [sets, setSets] = useState([]);
    const [loading, setLoading] = useState(true);
    const { searchQuery } = useSearch();
    const [activeSet, setActiveSet] = useState(null);

    const filteredSets = sets.filter(set => 
        (set.documentId?.title || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
    const [deleting, setDeleting] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [setToDelete, setSetToDelete] = useState(null);

    useEffect(() => {
        fetchSets();
    }, []);

    const fetchSets = async () => {
        try {
            const { data } = await api.get(`/flashcards`);
            setSets(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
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
            toast.success('Flashcard set deleted');
            setIsDeleteModalOpen(false);
            setSetToDelete(null);
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete set');
        } finally {
            setDeleting(false);
        }
    };

    if (activeSet) {
        return <StudyMode set={activeSet} onExit={() => setActiveSet(null)} />;
    }

    return (
        <div className="p-8 space-y-10 max-w-[1600px] mx-auto">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">All Flashcard Sets</h1>
                    <p className="text-gray-500 font-medium">
                        Manage and study flashcards from all your documents.
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader className="animate-spin text-emerald-500 h-12 w-12" /></div>
            ) : filteredSets.length === 0 ? (
                <div className="flex flex-col items-center text-center space-y-8 bg-white rounded-[3rem] p-20 border border-gray-100 shadow-sm">
                    <div className="w-24 h-24 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center text-emerald-500 shadow-inner">
                        <Brain size={48} />
                    </div>
                    <div className="space-y-2 max-w-sm">
                        <h3 className="text-2xl font-bold text-gray-900">No Flashcards Yet</h3>
                        <p className="text-gray-500 text-sm leading-relaxed font-medium">
                            Flashcards you generate while viewing documents will appear here.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredSets.map((set, idx) => {
                        const reviewedCount = set.cards.filter(c => c.isReviewed).length;
                        const totalCount = set.cards.length;
                        const progress = totalCount > 0 ? (reviewedCount / totalCount) * 100 : 0;

                        return (
                            <motion.div
                                key={set._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="group relative bg-white p-6 rounded-[1.8rem] border-2 border-transparent hover:border-emerald-300 shadow-sm hover:shadow-xl hover:shadow-emerald-50 transition-all flex flex-col gap-5 cursor-pointer"
                                onClick={() => setActiveSet(set)}
                            >
                                <div className="flex items-start gap-4">
                                    <div className="w-11 h-11 bg-emerald-50/50 rounded-xl flex items-center justify-center text-emerald-500 ring-1 ring-emerald-100/50 flex-shrink-0">
                                        <BookOpen size={22} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-base text-gray-900 leading-tight line-clamp-2">
                                            {set.documentId?.title || 'Practice Set'}
                                        </h3>
                                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.05em] mt-1">
                                            CREATED {Math.max(1, Math.floor((new Date() - new Date(set.createdAt)) / 60000))} MINUTES AGO
                                        </p>
                                    </div>
                                    <button
                                        onClick={(e) => handleDeleteSet(e, set)}
                                        className="p-1.5 text-gray-200 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all flex-shrink-0 opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-1 bg-gray-50 text-gray-500 rounded-lg text-[10px] font-bold uppercase tracking-wide border border-gray-100/50">
                                        {totalCount} Cards
                                    </span>
                                    {progress > 0 && (
                                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-bold uppercase tracking-wide border border-emerald-100/50 flex items-center gap-1.5">
                                            <RotateCcw size={10} className="rotate-180" />
                                            {Math.round(progress)}%
                                        </span>
                                    )}
                                </div>

                                <div className="space-y-2.5 mt-auto">
                                    <div className="flex justify-between items-center text-[9px] font-bold text-gray-400 uppercase tracking-widest px-0.5">
                                        <span>Progress</span>
                                        <span className="text-gray-900">{reviewedCount}/{totalCount} reviewed</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progress}%` }}
                                            className="h-full bg-emerald-500 rounded-full"
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={() => setActiveSet(set)}
                                    className="w-full py-2.5 bg-emerald-50/50 text-emerald-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 hover:bg-emerald-100 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-emerald-200"
                                >
                                    <Brain size={16} className={clsx("transition-colors", {
                                        "fill-emerald-600 group-hover:fill-white": progress < 100,
                                        "fill-emerald-500 group-hover:fill-white": progress === 100
                                    })} />
                                    Study Now
                                </button>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Flashcard Set?"
                message="Are you sure you want to delete this flashcard set? This action cannot be undone."
                confirmText="Delete Set"
                loading={deleting}
            />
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
            toast.info('Card marked as reviewed', { autoClose: 1000, position: 'bottom-center' });
        }
        setIsFlipped(!isFlipped);
    };

    const nextCard = () => {
        setIsFlipped(false);
        if (currentCardIndex < localCards.length - 1) {
            setCurrentCardIndex(prev => prev + 1);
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

        toast.success(updatedCards[currentCardIndex].isStarred ? 'Flashcard starred!' : 'Star removed', {
            icon: '⭐',
            position: "top-right",
            autoClose: 2000,
        });
    };

    return (
        <div className="p-8 flex flex-col min-h-screen space-y-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <button
                    onClick={onExit}
                    className="group flex items-center gap-2 text-gray-500 hover:text-gray-900 font-bold transition-all text-sm"
                >
                    <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Back to All Sets
                </button>
                <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-emerald-600 uppercase tracking-widest px-3 py-1 bg-emerald-50 rounded-lg">
                        {Math.round(((currentCardIndex + 1) / localCards.length) * 100)}% Progress
                    </span>
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center -mt-6 gap-10">
                <div
                    className="relative w-full aspect-[16/10] cursor-pointer group/card"
                    style={{ perspective: '2000px' }}
                    onClick={handleFlip}
                >
                    <motion.div
                        initial={false}
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6, type: "spring", stiffness: 200, damping: 25 }}
                        className="w-full h-full relative"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Front Side */}
                        <div
                            className="absolute inset-0 backface-hidden bg-white border border-gray-100 rounded-[3rem] shadow-xl flex flex-col items-center justify-center p-12 text-center"
                            style={{ backfaceVisibility: 'hidden' }}
                        >
                            <div className="absolute top-10 left-10">
                                <span className="inline-flex items-center px-4 py-2 bg-gray-50 text-gray-400 rounded-xl text-[10px] font-black tracking-widest uppercase ring-1 ring-gray-100">
                                    {currentCard.difficulty}
                                </span>
                            </div>

                            <div className="absolute top-10 right-10">
                                <button
                                    onClick={toggleStar}
                                    className={clsx("p-4 rounded-2xl transition-all shadow-lg active:scale-95 group/star", {
                                        'bg-amber-500 text-white shadow-amber-200': currentCard.isStarred,
                                        'bg-white text-gray-300 hover:text-gray-900 border border-gray-100': !currentCard.isStarred
                                    })}
                                >
                                    <Star size={20} className={clsx({ 'fill-white': currentCard.isStarred })} />
                                </button>
                            </div>

                            <div className="space-y-6 max-w-xl">
                                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Flashcard No. {currentCardIndex + 1}</p>
                                <h2 className="text-4xl font-bold text-gray-900 leading-tight">
                                    {currentCard.question}
                                </h2>
                            </div>

                            <div className="absolute bottom-10 flex items-center gap-2 text-gray-300 font-black text-[9px] uppercase tracking-[0.25em]">
                                <RotateCcw size={12} className="animate-spin-slow" />
                                Click card to reveal answer
                            </div>
                        </div>

                        {/* Back Side */}
                        <div
                            className="absolute inset-0 backface-hidden bg-emerald-500 text-white rounded-[3rem] shadow-2xl flex items-center justify-center p-12 text-center"
                            style={{
                                backfaceVisibility: 'hidden',
                                transform: 'rotateY(180deg)'
                            }}
                        >
                            <div className="max-w-xl space-y-6">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl">
                                    <Brain size={16} className="fill-white" />
                                    <span className="text-[10px] font-black tracking-widest uppercase">The Answer</span>
                                </div>
                                <h3 className="text-3xl font-bold leading-tight">
                                    {currentCard.answer}
                                </h3>
                            </div>

                            <div className="absolute bottom-10 text-white/40 font-black text-[9px] uppercase tracking-[0.25em]">
                                Click to flip back
                            </div>
                        </div>
                    </motion.div>
                </div>

                <div className="flex flex-col items-center gap-6 w-full max-w-xl">
                    <div className="flex items-center justify-between w-full">
                        <button
                            onClick={prevCard}
                            disabled={currentCardIndex === 0}
                            className="p-5 bg-white border border-gray-100 text-gray-400 hover:text-gray-900 rounded-3xl font-bold transition-all disabled:opacity-0 active:scale-95 shadow-sm"
                        >
                            <ChevronLeft size={28} />
                        </button>

                        <div className="flex flex-col items-center gap-3 flex-1 px-10">
                            <div className="flex justify-between w-full text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                <span>Progress</span>
                                <span>{currentCardIndex + 1} / {localCards.length} Cards</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${((currentCardIndex + 1) / localCards.length) * 100}%` }}
                                    className="h-full bg-emerald-500 rounded-full shadow-sm"
                                />
                            </div>
                        </div>

                        <button
                            onClick={nextCard}
                            disabled={currentCardIndex === localCards.length - 1}
                            className="p-5 bg-white border border-gray-100 text-gray-400 hover:text-gray-900 rounded-3xl font-bold transition-all disabled:opacity-0 active:scale-95 shadow-sm"
                        >
                            <ChevronRight size={28} />
                        </button>
                    </div>

                    <div className="w-full flex gap-4">
                        <button
                            onClick={onExit}
                            className="flex-1 py-5 px-8 bg-gray-50 text-gray-500 font-bold rounded-3xl hover:bg-gray-100 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            Finish Studying
                        </button>
                        {currentCardIndex < localCards.length - 1 && (
                            <button
                                onClick={nextCard}
                                className="flex-[1.5] py-5 px-8 bg-emerald-500 text-white font-bold rounded-3xl hover:bg-emerald-600 shadow-xl shadow-emerald-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                Next Card
                                <ChevronRight size={24} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Flashcards;
