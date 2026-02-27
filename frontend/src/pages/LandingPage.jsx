import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { toast } from 'react-toastify';
import {
    Brain,
    Sparkles,
    BookOpen,
    Zap,
    Shield,
    ChevronRight,
    Mail,
    Globe,
    MessageSquare,
    ArrowUpRight,
    Star,
    CheckCircle2,
    Send,
    Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const featuresRef = useRef(null);
    const contactRef = useRef(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const scrollToSection = (ref) => {
        ref.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleGetStarted = () => {
        if (user) {
            navigate('/dashboard');
        } else {
            navigate('/signup');
        }
    };

    const handleDiscoverMore = (target) => {
        if (!user) {
            toast.info('Create an account to access this feature');
            navigate('/signup');
            return;
        }
        navigate(target);
    };

    const handleContactSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            toast.success('Message sent! We will get back to you soon.');
            e.target.reset();
        }, 1500);
    };

    const features = [
        {
            icon: <Sparkles className="text-amber-500" />,
            title: "AI Summarization",
            description: "Transform lengthy research papers into concise, high-impact summaries in seconds.",
            gradient: "from-amber-500/10 to-transparent",
            target: "/dashboard"
        },
        {
            icon: <BookOpen className="text-blue-500" />,
            title: "Smart Flashcards",
            description: "Automatically generate Q&A pairs to master your study material through active recall.",
            gradient: "from-blue-500/10 to-transparent",
            target: "/flashcards"
        },
        {
            icon: <Zap className="text-purple-500" />,
            title: "Interactive Quizzes",
            description: "Test your knowledge with AI-generated practice tests tailored to your documents.",
            gradient: "from-purple-500/10 to-transparent",
            target: "/dashboard"
        }
    ];

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 overflow-x-hidden selection:bg-primary-500/30">
            {/* Premium Header */}
            <nav className="h-20 bg-[#0f172a]/80 backdrop-blur-xl border-b border-white/5 fixed top-0 w-full z-50 flex items-center justify-between px-8 md:px-12">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 text-white font-bold text-2xl tracking-tight cursor-pointer group"
                    onClick={() => navigate('/')}
                >
                    <div className="bg-primary-500 p-1.5 rounded-lg shadow-lg shadow-primary-500/20 group-hover:rotate-12 transition-transform">
                        <Brain size={24} />
                    </div>
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                        SmartScholar
                    </span>
                </motion.div>

                <div className="flex items-center gap-4 md:gap-8">
                    {!user && (
                        <button
                            onClick={() => navigate('/login')}
                            className="text-slate-400 font-medium hover:text-white transition-colors text-sm"
                        >
                            Sign In
                        </button>
                    )}
                    <button
                        onClick={handleGetStarted}
                        className="px-6 py-2.5 bg-white text-slate-900 rounded-xl font-bold hover:bg-primary-50 hover:scale-105 active:scale-95 transition-all text-sm shadow-xl shadow-white/5"
                    >
                        {user ? 'Go to Dashboard' : 'Get Started'}
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-44 pb-32 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary-400 font-medium text-xs mb-8 backdrop-blur-md"
                >
                    <Sparkles size={14} className="animate-pulse" />
                    <span>Next-Generation AI Learning</span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="text-6xl md:text-8xl font-black text-white tracking-tight mb-8 leading-[1.1]"
                >
                    The Future of <br />
                    <span className="relative">
                        Learning
                        <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 358 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M3 9C118.5 2.5 239.5 2.5 355 9" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" />
                        </svg>
                    </span> is Here.
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-slate-400 text-lg md:text-xl max-w-2xl mb-12 leading-relaxed"
                >
                    Stop wasting hours on manual notes. Let SmartScholar's AI transform your PDF documents into actionable study insights, flashcards, and quizzes.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="flex flex-col sm:flex-row gap-5"
                >
                    <button
                        onClick={handleGetStarted}
                        className="group px-10 py-5 bg-primary-600 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-primary-500/40 hover:bg-primary-500 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        Start Learning Free
                        <ArrowUpRight size={20} className="group-hover:rotate-45 transition-transform" />
                    </button>
                    <button
                        onClick={() => scrollToSection(featuresRef)}
                        className="px-10 py-5 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all backdrop-blur-md"
                    >
                        Explore Features
                    </button>
                </motion.div>

                {/* Floating Stats */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-16 border-t border-white/5 pt-12"
                >
                    {[
                        { label: 'Summaries Generated', val: '2M+' },
                        { label: 'Active Learners', val: '50k+' },
                        { label: 'Time Saved', val: '500k hrs' },
                        { label: 'Satisfaction', val: '99.9%' },
                    ].map((stat, i) => (
                        <div key={i} className="flex flex-col gap-1">
                            <span className="text-white text-3xl font-bold">{stat.val}</span>
                            <span className="text-slate-500 text-xs uppercase tracking-widest">{stat.label}</span>
                        </div>
                    ))}
                </motion.div>

                {/* Ambient Light */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] -z-10 pointer-events-none opacity-20">
                    <div className="absolute top-0 right-0 w-full h-full bg-primary-500 blur-[160px] rounded-full animate-pulse"></div>
                    <div className="absolute bottom-0 left-0 w-full h-full bg-purple-500 blur-[160px] rounded-full animate-pulse delay-700"></div>
                </div>
            </section>

            {/* Features Section */}
            <section ref={featuresRef} className="py-32 px-6 relative bg-[#0f172a]">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                        <div className="max-w-xl">
                            <h2 className="text-primary-500 font-bold text-sm uppercase tracking-[0.2em] mb-4">Core Capabilities</h2>
                            <h3 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">Everything you need to master any subject.</h3>
                        </div>
                        <p className="text-slate-400 text-lg max-w-sm">
                            Tailored modules designed by AI to help you achieve academic excellence in record time.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className={`group p-10 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-white/20 transition-all relative overflow-hidden`}
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />
                                <div className="relative z-10">
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 shadow-inner mb-8 inline-block group-hover:scale-110 group-hover:-rotate-3 transition-transform text-white">
                                        {React.cloneElement(feature.icon, { size: 40 })}
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-4 leading-tight">{feature.title}</h3>
                                    <p className="text-slate-400 leading-relaxed mb-8">
                                        {feature.description}
                                    </p>
                                    <div
                                        onClick={() => handleDiscoverMore(feature.target)}
                                        className="flex items-center gap-2 text-primary-400 font-semibold group-hover:translate-x-2 transition-transform cursor-pointer"
                                    >
                                        <span>Discover more</span>
                                        <ChevronRight size={18} />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Premium CTA / Social Proof Section */}
            <section className="py-32 px-6 overflow-hidden bg-slate-900/50">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-20">
                    <div className="flex-1">
                        <div className="flex gap-1 text-amber-500 mb-6">
                            {[...Array(5)].map((_, i) => <Star key={i} size={20} fill="currentColor" />)}
                        </div>
                        <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight">
                            Recommended by professors, loved by students.
                        </h2>
                        <ul className="space-y-5 mb-12">
                            {[
                                "90% faster documentation analysis",
                                "Proven 40% increase in information recall",
                                "Zero hidden fees or subscriptions",
                                "Privacy-first AI implementation"
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-4 text-slate-300">
                                    <CheckCircle2 size={24} className="text-primary-500" />
                                    <span className="text-lg font-medium">{item}</span>
                                </li>
                            ))}
                        </ul>
                        <button
                            onClick={handleGetStarted}
                            className="w-full md:w-auto px-12 py-5 bg-white text-slate-900 rounded-[2rem] font-bold text-xl hover:bg-slate-100 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/5"
                        >
                            Try SmartScholar Now
                        </button>
                    </div>
                    <div className="flex-1 relative">
                        <div className="relative z-10 p-4 bg-[#1e293b] rounded-3xl border border-white/10 shadow-2xl rotate-3 translate-y-10 group hover:rotate-0 transition-transform duration-700">
                            <div className="h-96 rounded-2xl bg-[#0f172a] overflow-hidden p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex gap-2">
                                        {[1, 2, 3].map(i => <div key={i} className="w-2.5 h-2.5 rounded-full bg-white/10" />)}
                                    </div>
                                    <div className="px-3 py-1 bg-primary-500/20 text-primary-400 text-[10px] font-bold rounded-full uppercase tracking-tighter">AI Active</div>
                                </div>
                                <div className="space-y-4">
                                    <div className="h-4 bg-white/10 rounded-full w-3/4 animate-pulse" />
                                    <div className="h-4 bg-white/5 rounded-full w-1/2 animate-pulse" />
                                    <div className="h-4 bg-white/5 rounded-full w-5/6 animate-pulse" />
                                    <div className="h-20 bg-white/5 rounded-2xl w-full flex items-center justify-center border border-white/5">
                                        <Sparkles className="text-primary-500" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 blur-[100px] -rotate-45" />
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section ref={contactRef} className="py-32 px-6">
                <div className="max-w-7xl mx-auto rounded-[3rem] bg-white/[0.02] border border-white/5 p-12 md:p-24 relative overflow-hidden backdrop-blur-3xl">
                    <div className="relative z-10 grid md:grid-cols-2 gap-20">
                        <div>
                            <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 tracking-tight">Let's talk.</h2>
                            <p className="text-slate-400 text-lg mb-12">
                                Have questions about how SmartScholar works? Our team of developers and learning experts is here to help.
                            </p>
                            <div className="space-y-6">
                                <div className="flex items-center gap-4 text-slate-300 transition-colors hover:text-primary-400 cursor-pointer">
                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-primary-500">
                                        <Mail size={24} />
                                    </div>
                                    <span className="text-lg">support@smartscholar.ai</span>
                                </div>
                                <div className="flex items-center gap-4 text-slate-300">
                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-primary-500">
                                        <Globe size={24} />
                                    </div>
                                    <span className="text-lg">www.smartscholar.ai</span>
                                </div>
                                <div className="flex items-center gap-4 text-slate-300">
                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-primary-500">
                                        <MessageSquare size={24} />
                                    </div>
                                    <span className="text-lg">Live chat available 24/7</span>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleContactSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-400 ml-1">Name</label>
                                    <input required type="text" placeholder="John Doe" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-primary-500 focus:bg-white/10 transition-all text-white" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-400 ml-1">Email</label>
                                    <input required type="email" placeholder="john@example.com" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-primary-500 focus:bg-white/10 transition-all text-white" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-400 ml-1">Message</label>
                                <textarea required rows="4" placeholder="How can we help?" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-primary-500 focus:bg-white/10 transition-all text-white resize-none" />
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-5 bg-primary-600 text-white font-bold rounded-2xl hover:bg-primary-500 shadow-xl shadow-primary-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                {isSubmitting ? 'Sending...' : 'Send Message'}
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 px-6 border-t border-white/5 flex flex-col items-center gap-8">
                <div className="flex items-center gap-2 text-white font-bold text-2xl group cursor-pointer" onClick={() => navigate('/')}>
                    <Brain className="text-primary-500" size={32} />
                    <span>SmartScholar</span>
                </div>
                <div className="flex gap-12 text-slate-500 text-sm font-medium uppercase tracking-widest">
                    <button onClick={() => navigate('/')} className="hover:text-primary-400 transition-colors uppercase tracking-widest text-[10px]">Privacy</button>
                    <button onClick={() => navigate('/')} className="hover:text-primary-400 transition-colors uppercase tracking-widest text-[10px]">Terms</button>
                    <button onClick={() => scrollToSection(contactRef)} className="hover:text-primary-400 transition-colors uppercase tracking-widest text-[10px]">Contact</button>
                </div>
                <p className="text-slate-600 text-sm">
                    © 2026 SmartScholar AI. Pioneering the future of educational technology.
                </p>
            </footer>
        </div>
    );
};

export default LandingPage;
