import React, { useState } from 'react';
import api from '../../services/api';
import { Send, User, Bot, Loader, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const ChatTab = ({ documentId }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { role: 'user', content: input };
        setMessages([...messages, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const { data } = await api.post('/ai/chat', { documentId, message: userMessage.content });
            const botMessage = { role: 'bot', content: data.reply };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error(error);
            toast.error('Connection to neural network lost');
            setMessages(prev => [...prev, { role: 'bot', content: 'Connection error. Please retry your request.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[550px] overflow-hidden">
            {/* Header info - Condensed */}
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                    <div className="w-1 h-1 rounded-full bg-blue-500" />
                    <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">Cognitive Assistant</span>
                </div>
                <h2 className="text-xl font-black text-white tracking-tight">AI Dialogue</h2>
                <p className="text-slate-500 text-xs font-medium">Inquisitive analysis of your document artifacts.</p>
            </div>

            {/* Chat Area - Condensed */}
            <div className="flex-1 flex flex-col bg-white/[0.01] border border-white/5 rounded-[1.8rem] overflow-hidden backdrop-blur-3xl">
                <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                    {messages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                            <div className="w-16 h-16 bg-blue-500/10 rounded-[1.5rem] flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-xl shadow-blue-500/5">
                                <Bot size={32} />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="text-lg font-black text-white">Ask anything</h3>
                                <p className="text-slate-500 text-xs max-w-[200px] font-medium leading-relaxed">
                                    Our AI has indexed this document. It's ready to answer your queries.
                                </p>
                            </div>
                        </div>
                    )}

                    <AnimatePresence initial={false}>
                        {messages.map((msg, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                            >
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-transform duration-500 hover:rotate-6 ${msg.role === 'user'
                                    ? 'bg-primary-500/10 text-primary-400 border-primary-500/20'
                                    : 'bg-white/5 text-blue-400 border-white/10'
                                    }`}>
                                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>
                                <div className={`px-5 py-3 rounded-2xl text-[13px] leading-relaxed max-w-[85%] font-medium ${msg.role === 'user'
                                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/10'
                                    : 'bg-white/5 border border-white/10 text-slate-300'
                                    }`}>
                                    {msg.content}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {loading && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex gap-3"
                        >
                            <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                <Bot size={16} className="text-blue-400" />
                            </div>
                            <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-2xl flex items-center gap-2">
                                <div className="flex gap-1">
                                    <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                    <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                    <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Input Area - Condensed */}
                <form onSubmit={handleSend} className="p-4 bg-white/[0.01] border-t border-white/5 flex gap-3">
                    <div className="flex-1 relative group">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your query..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-blue-500/50 focus:bg-white/[0.08] transition-all font-bold text-white placeholder:text-slate-600 text-[13px]"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700">
                            <Sparkles size={14} />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="bg-blue-600 text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-blue-500 shadow-xl shadow-blue-500/10 disabled:opacity-30 transition-all active:scale-90"
                    >
                        <Send size={18} />
                    </button>
                </form>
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

export default ChatTab;
