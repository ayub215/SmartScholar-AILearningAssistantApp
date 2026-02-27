import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { HelpCircle, Plus, Loader, ChevronLeft, Trash2, X, Play, BarChart3, Trophy, CheckCircle2, XCircle, Sparkles, Wand2, ShieldCheck, Timer } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import DeleteModal from '../DeleteModal';

const GenerateQuizModal = ({ isOpen, onClose, onConfirm, loading }) => {
    const [amount, setAmount] = useState(5);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-[#020617]/80 backdrop-blur-2xl"
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="relative w-full max-w-lg bg-white/[0.02] border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden backdrop-blur-3xl"
                >
                    <div className="p-10">
                        <div className="flex items-start justify-between mb-10">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                    <Sparkles size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-white tracking-tight">Configure Quiz</h2>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Assessment Parameters</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">
                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                    Complexity Scale (Questions)
                                </label>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(Math.min(20, Math.max(1, parseInt(e.target.value) || 1)))}
                                    className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl focus:border-emerald-500/50 outline-none transition-all font-bold text-white text-lg placeholder:text-slate-600 ring-1 ring-white/5"
                                    min="1"
                                    max="20"
                                />
                                <p className="mt-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center">Neural network optimized for 5-15 artifacts</p>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-4 rounded-2xl border border-white/5 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-white/5 hover:text-white transition-all active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => onConfirm(amount)}
                                    disabled={loading}
                                    className="flex-[1.5] py-4 rounded-2xl bg-emerald-600 text-white font-black text-xs uppercase tracking-widest hover:bg-emerald-500 shadow-2xl shadow-emerald-500/20 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-30 group"
                                >
                                    {loading ? (
                                        <Loader className="animate-spin h-5 w-5" />
                                    ) : (
                                        <>
                                            <Wand2 size={18} className="group-hover:rotate-12 transition-transform" />
                                            <span>Generate</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

const QuizTab = ({ documentId }) => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [activeQuiz, setActiveQuiz] = useState(null);
    const [activeAttempt, setActiveAttempt] = useState(null);
    const [fetchingResults, setFetchingResults] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
    const [quizToDelete, setQuizToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchQuizzes();
    }, [documentId]);

    const fetchQuizzes = async () => {
        try {
            const { data } = await api.get(`/quizzes`, { params: { documentId } });
            setQuizzes(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewResults = async (quiz) => {
        setFetchingResults(true);
        const toastId = toast.loading("Accessing encrypted results...");
        try {
            const { data } = await api.get(`/quizzes/${quiz._id}/attempts`);
            if (data && data.length > 0) {
                setActiveAttempt(data[0]);
                setActiveQuiz(quiz);
                toast.update(toastId, { render: "Results Decrypted", type: "success", isLoading: false, autoClose: 2000 });
            } else {
                toast.update(toastId, { render: "No attempt records found.", type: "info", isLoading: false, autoClose: 2000 });
            }
        } catch (error) {
            console.error(error);
            toast.update(toastId, { render: "Decryption failed.", type: "error", isLoading: false, autoClose: 2000 });
        } finally {
            setFetchingResults(false);
        }
    };

    const handleGenerate = async (amount) => {
        setGenerating(true);
        try {
            const { data } = await api.post('/ai/quiz', { documentId, amount });
            setQuizzes([{ ...data, latestScore: null }, ...quizzes]);
            toast.success('Assessment Module: Quiz Ingested');
            setIsGenerateModalOpen(false);
        } catch (error) {
            console.error(error);
            toast.error('Synthesis failed: Neural overload');
        } finally {
            setGenerating(false);
        }
    };

    const handleDeleteQuiz = (e, quiz) => {
        e.stopPropagation();
        setQuizToDelete(quiz);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!quizToDelete) return;
        setDeleting(true);
        try {
            await api.delete(`/quizzes/${quizToDelete._id}`);
            setQuizzes(quizzes.filter(q => q._id !== quizToDelete._id));
            toast.success('Record permanently purged');
            setIsDeleteModalOpen(false);
            setQuizToDelete(null);
        } catch (error) {
            console.error(error);
            toast.error('Purge failed');
        } finally {
            setDeleting(false);
        }
    };

    if (activeQuiz) {
        return (
            <QuizRunner
                quiz={activeQuiz}
                initialAttempt={activeAttempt}
                onExit={() => {
                    setActiveQuiz(null);
                    setActiveAttempt(null);
                    fetchQuizzes();
                }}
            />
        );
    }

    return (
        <div className="flex flex-col h-full bg-transparent overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-1 h-1 rounded-full bg-rose-500" />
                        <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Quantified Evaluation</span>
                    </div>
                    <h2 className="text-xl font-black text-white tracking-tight">Quiz Center</h2>
                    <p className="text-slate-500 text-xs font-medium">Verify your mastery through AI-driven assessments.</p>
                </div>
                <button
                    onClick={() => setIsGenerateModalOpen(true)}
                    className="bg-rose-600 text-white px-6 py-3 rounded-xl hover:bg-rose-500 transition-all flex items-center gap-2 shadow-xl shadow-rose-500/10 font-black text-[10px] uppercase tracking-widest active:scale-95 group"
                >
                    <Plus size={16} className="group-hover:scale-125 transition-transform" />
                    Generate Assessment
                </button>
            </div>

            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-3">
                    <div className="h-10 w-10 rounded-full border-t-2 border-rose-500 animate-spin"></div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest animate-pulse">Scanning...</p>
                </div>
            ) : quizzes.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 bg-white/[0.01] border border-white/5 rounded-[2.5rem] space-y-6 backdrop-blur-3xl text-center">
                    <div className="w-20 h-20 bg-rose-500/10 rounded-[1.8rem] flex items-center justify-center text-rose-500 border border-rose-500/20 shadow-inner">
                        <HelpCircle size={36} />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-black text-white">No assessments generated</h3>
                        <p className="text-slate-500 text-xs max-w-xs mx-auto font-medium">Challenge yourself by creating a quiz from your study materials.</p>
                    </div>

                    <button
                        onClick={() => setIsGenerateModalOpen(true)}
                        className="bg-rose-600 text-white px-8 py-4 rounded-2xl hover:bg-rose-500 shadow-xl shadow-rose-500/10 transition-all font-black text-[10px] uppercase tracking-widest active:scale-95 flex items-center gap-2"
                    >
                        <Wand2 size={16} />
                        Initialize Evaluation
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pr-2 custom-scrollbar pb-10">
                    {quizzes.map((quiz, idx) => (
                        <motion.div
                            key={quiz._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.04 }}
                            className="group bg-white/[0.01] p-6 rounded-[2rem] border border-white/5 hover:border-rose-500/30 hover:bg-white/[0.03] shadow-sm hover:shadow-2xl transition-all flex flex-col gap-8 overflow-hidden relative backdrop-blur-3xl"
                        >
                            <div className="absolute -top-8 -right-8 w-24 h-24 bg-rose-500/5 blur-[40px] rounded-full group-hover:bg-rose-500/10 transition-colors" />

                            <div className="flex justify-between items-start relative z-10">
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 text-rose-400 rounded-lg text-[9px] font-black tracking-widest border border-rose-500/20">
                                    <Trophy size={12} className="text-rose-500" />
                                    MAX: {quiz.latestScore !== null ? quiz.latestScore : '0'}%
                                </div>
                                <button
                                    onClick={(e) => handleDeleteQuiz(e, quiz)}
                                    className="p-1.5 text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="space-y-2 relative z-10">
                                <h3 className="font-black text-lg text-white group-hover:text-rose-400 transition-colors">Neural Assessment {idx + 1}</h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5">
                                        {quiz.questions.length} Logical Nodes
                                    </span>
                                    <div className="h-0.5 w-0.5 rounded-full bg-slate-700" />
                                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                                        {new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit' }).format(new Date(quiz.createdAt))}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    if (quiz.latestScore !== null) {
                                        handleViewResults(quiz);
                                    } else {
                                        toast.info("Initializing active session...", { position: "top-center" });
                                        setActiveQuiz(quiz);
                                    }
                                }}
                                disabled={fetchingResults}
                                className={clsx(
                                    "w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 active:scale-[0.98] relative z-10",
                                    quiz.latestScore !== null
                                        ? "bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10"
                                        : "bg-rose-600 text-white hover:bg-rose-500 shadow-xl shadow-rose-500/10"
                                )}
                            >
                                {fetchingResults ? (
                                    <Loader className="animate-spin h-4 w-4" />
                                ) : quiz.latestScore !== null ? (
                                    <>
                                        <BarChart3 size={16} />
                                        Review Analytics
                                    </>
                                ) : (
                                    <>
                                        <Play size={16} fill="currentColor" className="group-hover:scale-125 transition-transform" />
                                        Enter Session
                                    </>
                                )}
                            </button>
                        </motion.div>
                    ))}
                </div>
            )}

            <GenerateQuizModal
                isOpen={isGenerateModalOpen}
                onClose={() => setIsGenerateModalOpen(false)}
                onConfirm={handleGenerate}
                loading={generating}
            />

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Purge Assessment Artifact"
                message="Purging this record will permanently remove all attempt analytics associated with it. Process permanent deletion?"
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

const QuizRunner = ({ quiz, onExit, initialAttempt }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState(() => {
        if (initialAttempt) {
            const mapped = {};
            initialAttempt.answers.forEach(a => {
                mapped[a.questionIndex] = a.selectedOptionIndex;
            });
            return mapped;
        }
        return {};
    });
    const [submitted, setSubmitted] = useState(!!initialAttempt);
    const [score, setScore] = useState(initialAttempt ? initialAttempt.score : null);
    const [direction, setDirection] = useState(0);

    const currentQuestion = quiz.questions[currentIndex];

    const handleOptionSelect = (oIndex) => {
        if (submitted) return;
        setAnswers(prev => ({ ...prev, [currentIndex]: oIndex }));
    };

    const handleNext = () => {
        if (currentIndex < quiz.questions.length - 1) {
            setDirection(1);
            setCurrentIndex(currentIndex + 1);
        } else {
            handleSubmit();
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            setDirection(-1);
            setCurrentIndex(currentIndex - 1);
        }
    };

    const handleSubmit = async () => {
        if (Object.keys(answers).length !== quiz.questions.length) {
            toast.warn('Neural Inconsistency: Complete all nodes');
            return;
        }

        let correctCount = 0;
        const attemptAnswers = quiz.questions.map((q, idx) => {
            const isCorrect = answers[idx] === q.correctIndex;
            if (isCorrect) correctCount++;
            return {
                questionIndex: idx,
                selectedOptionIndex: answers[idx],
                isCorrect
            };
        });

        const calculatedScore = Math.round((correctCount / quiz.questions.length) * 100);
        setScore(calculatedScore);
        setSubmitted(true);

        try {
            await api.post('/activities', {
                type: 'ATTEMPT',
                title: `Assessment Completed: ${calculatedScore}% Score`,
                relatedId: quiz._id,
                metadata: { score: calculatedScore }
            });
        } catch (err) {
            console.error('Activity log failed', err);
        }

        try {
            await api.post(`/quizzes/${quiz._id}/attempt`, {
                score: calculatedScore,
                totalQuestions: quiz.questions.length,
                answers: attemptAnswers
            });
            toast.success('Neural Mapping Results Synchronized');
        } catch (error) {
            console.error(error);
        }
    };

    const progress = ((currentIndex + 1) / quiz.questions.length) * 100;

    const variants = {
        enter: (direction) => ({
            x: direction > 0 ? 50 : -50,
            opacity: 0,
            scale: 0.95
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
            scale: 1
        },
        exit: (direction) => ({
            zIndex: 0,
            x: direction < 0 ? 50 : -50,
            opacity: 0,
            scale: 1.05
        })
    };

    if (submitted) {
        const correctCount = quiz.questions.filter((q, idx) => answers[idx] === q.correctIndex).length;
        const incorrectCount = quiz.questions.length - correctCount;

        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-12 max-w-5xl mx-auto pb-20"
            >
                {/* Results Summary Card */}
                <div className="bg-white/[0.01] rounded-[2.5rem] p-10 border border-white/5 shadow-2xl flex flex-col items-center text-center relative overflow-hidden backdrop-blur-3xl">
                    {/* Ambient flare */}
                    <div className={clsx(
                        "absolute -top-24 -left-24 w-48 h-48 blur-[80px] rounded-full pointer-events-none opacity-20",
                        score >= 70 ? "bg-emerald-500" : score >= 40 ? "bg-amber-500" : "bg-rose-500"
                    )} />

                    <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            className={clsx(
                                "h-full transition-all duration-1000",
                                score >= 70 ? "bg-emerald-500" : score >= 40 ? "bg-amber-500" : "bg-rose-500"
                            )}
                        />
                    </div>

                    <div className={clsx(
                        "w-20 h-20 rounded-2xl flex items-center justify-center mb-6 border shadow-inner transition-transform duration-700 hover:rotate-12 hover:scale-110",
                        score >= 70 ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                            score >= 40 ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                                "bg-rose-500/10 text-rose-500 border-rose-500/20"
                    )}>
                        <Trophy size={40} />
                    </div>

                    <div className="space-y-3 mb-8">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">Knowledge Quotient</p>
                        <h2 className={clsx(
                            "text-6xl font-black tracking-tighter",
                            score >= 70 ? "text-emerald-500" : score >= 40 ? "text-amber-500" : "text-rose-500"
                        )}>
                            {score}%
                        </h2>
                        <h3 className="text-lg font-bold text-white uppercase tracking-widest max-w-sm mx-auto leading-relaxed">
                            {score >= 70 ? "Optimization Successful" : score >= 40 ? "Steady Refinement Required" : "Critical Knowledge Gap"}
                        </h3>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <div className="flex flex-col items-center gap-1.5 px-6 py-4 bg-white/5 rounded-2xl border border-white/5 min-w-[120px]">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Total Nodes</span>
                            <span className="text-xl font-black text-white">{quiz.questions.length}</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 px-6 py-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 min-w-[120px]">
                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Verified</span>
                            <span className="text-xl font-black text-emerald-500">{correctCount}</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 px-6 py-4 bg-rose-500/5 rounded-2xl border border-rose-500/10 min-w-[120px]">
                            <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Compromised</span>
                            <span className="text-xl font-black text-rose-500">{incorrectCount}</span>
                        </div>
                    </div>
                </div>

                {/* Analytical Review */}
                <div className="space-y-8">
                    <div className="flex items-center gap-4 px-4">
                        <div className="w-10 h-10 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center text-white">
                            <ShieldCheck size={24} />
                        </div>
                        <h3 className="text-2xl font-black text-white tracking-tight">Post-Session Analytics</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-6 pr-2 custom-scrollbar">
                        {quiz.questions.map((q, idx) => {
                            const isCorrect = answers[idx] === q.correctIndex;
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-white/[0.01] rounded-[2.5rem] p-10 border border-white/5 shadow-inner space-y-8 backdrop-blur-3xl group hover:bg-white/[0.03] transition-all"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className={clsx(
                                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm",
                                            isCorrect ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                        )}>
                                            NODE {idx + 1}: {isCorrect ? "SYNCHRONIZED" : "DISRUPTED"}
                                        </div>
                                    </div>

                                    <h4 className="text-2xl font-black text-white leading-tight tracking-tight group-hover:text-amber-500 transition-colors">{q.text}</h4>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                        {q.options.map((option, oIdx) => {
                                            const isSelected = answers[idx] === oIdx;
                                            const isCorrectOption = oIdx === q.correctIndex;

                                            return (
                                                <div
                                                    key={oIdx}
                                                    className={clsx(
                                                        "p-6 rounded-2xl text-sm font-bold border-2 transition-all flex items-center justify-between",
                                                        isCorrectOption
                                                            ? "bg-emerald-500/10 border-emerald-500 text-white"
                                                            : isSelected
                                                                ? "bg-rose-500/10 border-rose-500 text-rose-400"
                                                                : "bg-white/5 border-transparent text-slate-500"
                                                    )}
                                                >
                                                    <span>{option}</span>
                                                    {isCorrectOption && <CheckCircle2 size={18} className="text-emerald-500" />}
                                                    {isSelected && !isCorrectOption && <XCircle size={18} className="text-rose-500" />}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="p-8 bg-blue-500/5 rounded-3xl border border-blue-500/10 relative overflow-hidden group/exp">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/exp:opacity-20 transition-opacity">
                                            <Sparkles size={40} className="text-blue-500" />
                                        </div>
                                        <p className="text-sm text-slate-300 leading-relaxed relative z-10">
                                            <span className="font-black uppercase tracking-widest mr-4 text-blue-400 text-[10px]">AI Insight:</span>
                                            {q.explanation}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    <button
                        onClick={onExit}
                        className="w-full py-6 rounded-[2.5rem] bg-emerald-600 text-white font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-500 shadow-2xl shadow-emerald-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        Back to Terminal
                    </button>
                </div>
            </motion.div>
        );
    }

    return (
        <div className="flex flex-col h-full max-w-4xl mx-auto">
            <div className="flex flex-col gap-6 mb-8">
                <div className="flex items-center justify-between">
                    <button
                        onClick={onExit}
                        className="flex items-center gap-2 text-slate-500 hover:text-white font-black uppercase tracking-widest group text-[9px] transition-all"
                    >
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10">
                            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        </div>
                        Abort Session
                    </button>
                    <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
                        <Timer size={14} className="text-rose-500" />
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                            PROGRESS: {currentIndex + 1} / {quiz.questions.length}
                        </span>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between items-end mb-1">
                        <h2 className="text-lg font-black text-white tracking-tight uppercase tracking-widest">Active Evaluation</h2>
                        <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">High Integrity Mode</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 shadow-inner">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full"
                        />
                    </div>
                </div>
            </div>

            <div className="flex-1 relative mb-8 min-h-[350px]">
                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={currentIndex}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            x: { type: "spring", stiffness: 300, damping: 30 },
                            opacity: { duration: 0.3 }
                        }}
                        className="bg-white/[0.01] rounded-[2.5rem] p-10 border border-white/5 shadow-2xl space-y-10 backdrop-blur-3xl relative overflow-hidden flex flex-col h-full"
                    >
                        {/* Decorative background grid */}
                        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

                        <div className="flex items-center gap-3 relative z-10">
                            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 font-black text-base">
                                {currentIndex + 1}
                            </div>
                            <div className="h-0.5 w-6 bg-rose-500/20 rounded-full" />
                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Intelligence Node</span>
                        </div>

                        <h3 className="text-2xl font-black text-white leading-tight tracking-tight relative z-10 px-2">
                            {currentQuestion.text}
                        </h3>

                        <div className="grid grid-cols-1 gap-3 relative z-10 flex-1">
                            {currentQuestion.options.map((option, oIdx) => {
                                const isSelected = answers[currentIndex] === oIdx;
                                return (
                                    <button
                                        key={oIdx}
                                        onClick={() => handleOptionSelect(oIdx)}
                                        className={clsx(
                                            "w-full text-left p-6 rounded-2xl border-2 transition-all flex items-center justify-between group/opt",
                                            isSelected
                                                ? "bg-rose-500/10 border-rose-600 text-white shadow-xl shadow-rose-500/10"
                                                : "bg-white/5 border-white/5 hover:border-white/20 text-slate-400 hover:text-white"
                                        )}
                                    >
                                        <span className="text-sm font-bold tracking-tight">{option}</span>
                                        <div className={clsx(
                                            "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 group-hover/opt:scale-125",
                                            isSelected
                                                ? "border-rose-500 bg-rose-500"
                                                : "border-white/10 group-hover/opt:border-rose-500/50"
                                        )}>
                                            {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full shadow-lg" />}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="flex items-center justify-between pb-8">
                <button
                    onClick={handlePrevious}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-2 px-8 py-4 rounded-2xl text-slate-500 font-black text-[10px] uppercase tracking-widest hover:bg-white/5 hover:text-white disabled:opacity-0 transition-all active:scale-90"
                >
                    <ChevronLeft size={16} />
                    Previous Node
                </button>
                <button
                    onClick={handleNext}
                    className="flex items-center gap-3 px-10 py-4 rounded-2xl bg-rose-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-rose-500 shadow-xl shadow-rose-500/10 transition-all active:scale-95 group"
                >
                    {currentIndex === quiz.questions.length - 1 ? (
                        <>
                            Finalize Evaluation
                            <Play size={16} fill="currentColor" className="group-hover:scale-125 transition-transform" />
                        </>
                    ) : (
                        <>
                            Step Forward
                            <ChevronLeft size={16} className="rotate-180 group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </button>
            </div>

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

export default QuizTab;
