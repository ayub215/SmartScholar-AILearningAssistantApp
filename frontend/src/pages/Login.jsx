import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Loader, Brain, ArrowLeft, Sparkles, ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const { addNotification } = useNotifications();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(email, password);
            toast.success('Welcome back to SmartScholar!');
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (setter) => (e) => {
        setter(e.target.value);
        if (error) setError('');
    };

    return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden selection:bg-primary-500/30">
            {/* Ambient Background Lights */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-500/10 blur-[120px] rounded-full -z-10 animate-pulse" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full -z-10 animate-pulse delay-700" />

            <Link
                to="/"
                className="absolute top-10 left-10 flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
            >
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                <span className="font-bold text-sm tracking-wide">Back to Home</span>
            </Link>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-[480px] w-full bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-12 shadow-2xl relative overflow-hidden"
            >
                {/* Decorative border glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent pointer-events-none" />

                <div className="text-center mb-10 relative z-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/5 border border-white/10 text-primary-500 mb-6 shadow-inner group transition-transform hover:rotate-6">
                        <Brain size={32} />
                    </div>
                    <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em] mb-2">Registering</p>
                    <h1 className="text-3xl font-black text-white mb-2 leading-tight">Login</h1>
                    <p className="text-slate-500 text-sm font-medium">Continue your intelligent learning journey</p>
                </div>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 text-sm font-medium relative z-10"
                        >
                            <AlertCircle size={18} className="shrink-0" />
                            <p>{error}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-primary-500 transition-colors">
                                <Mail size={20} />
                            </div>
                            <input
                                type="email"
                                required
                                className="block w-full pl-14 pr-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 outline-none focus:border-primary-500/50 focus:bg-white/[0.08] transition-all text-sm font-medium"
                                placeholder="name@domain.com"
                                value={email}
                                onChange={handleInputChange(setEmail)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Secure Password</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-primary-500 transition-colors">
                                <Lock size={20} />
                            </div>
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                className="block w-full pl-14 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 outline-none focus:border-primary-500/50 focus:bg-white/[0.08] transition-all text-sm font-medium"
                                placeholder="••••••••"
                                value={password}
                                onChange={handleInputChange(setPassword)}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-500 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-2 cursor-pointer group">
                            <div className="w-4 h-4 rounded border border-white/10 flex items-center justify-center group-hover:border-primary-500 transition-colors">
                                <ShieldCheck size={10} className="text-primary-500" />
                            </div>
                            <span className="text-xs text-slate-500 font-medium group-hover:text-slate-300 transition-colors">Remember device</span>
                        </div>
                        <a href="#" className="text-xs font-bold text-primary-500 hover:text-primary-400 transition-colors">Forgot Password?</a>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex justify-center items-center py-4 px-6 bg-primary-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary-500/20 hover:bg-primary-500 active:scale-[0.98] disabled:opacity-70 transition-all group"
                    >
                        {isLoading ? (
                            <Loader size={20} className="animate-spin" />
                        ) : (
                            <span className="flex items-center gap-2">
                                Login <Sparkles size={16} />
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-10 text-center relative z-10">
                    <p className="text-sm text-slate-500 font-medium">
                        New to SmartScholar?{' '}
                        <Link to="/signup" className="text-white font-bold hover:text-primary-400 border-b border-primary-500/30 transition-all">
                            Signup
                        </Link>
                    </p>
                </div>
            </motion.div>

            {/* Background elements */}
            <div className="fixed bottom-10 w-full text-center">
                <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.3em] opacity-50">
                    Secured by Enterprise JWT & Google AI
                </p>
            </div>
        </div>
    );
};

export default Login;
