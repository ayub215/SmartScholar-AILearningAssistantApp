import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Mail, Lock, Loader, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const Profile = () => {
    const { user, updateProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [profileError, setProfileError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setProfileError('');
        
        if (username.length > 20) {
            setProfileError('Username must be at most 20 characters long');
            return;
        }

        setLoading(true);
        try {
            await updateProfile({ username });
            toast.success('Username updated successfully!');
        } catch (error) {
            setProfileError(error.response?.data?.message || 'Update failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordError('');

        if (newPassword.length < 6) {
            return setPasswordError('New password must be at least 6 characters long');
        }

        if (newPassword !== confirmPassword) {
            return setPasswordError('Passwords do not match');
        }

        setLoading(true);
        try {
            await updateProfile({ password: newPassword });
            toast.success('Password changed successfully!');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            setPasswordError(error.response?.data?.message || 'Password change failed');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (setter, clearError) => (e) => {
        setter(e.target.value);
        clearError('');
    };

    return (
        <div className="p-6 space-y-8 max-w-5xl mx-auto">
            <div className="space-y-1">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">Profile Settings</h1>
                <p className="text-gray-500 font-medium text-sm">Manage your personal information and security.</p>
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* User Information */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm space-y-6"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-500">
                            <User size={20} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">User Information</h2>
                    </div>

                    <AnimatePresence>
                        {profileError && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-center gap-3 text-red-600 text-sm font-medium"
                            >
                                <AlertCircle size={18} className="shrink-0" />
                                <p>{profileError}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleUpdateProfile} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider ml-1">Username</label>
                                <div className="relative group">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-emerald-500 transition-colors">
                                        <User size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={handleInputChange(setUsername, setProfileError)}
                                        className="w-full pl-12 pr-6 py-3.5 bg-gray-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-900 text-sm"
                                        placeholder="Enter username"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider ml-1">Email Address</label>
                                <div className="relative group opacity-60 cursor-not-allowed">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
                                        <Mail size={18} />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        disabled
                                        className="w-full pl-12 pr-6 py-3.5 bg-gray-50 border-2 border-transparent rounded-xl outline-none font-medium text-gray-900 text-sm cursor-not-allowed"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={loading || username === user?.username}
                                className="px-6 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 shadow-xl shadow-emerald-500/10 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none text-sm"
                            >
                                {loading ? <Loader className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                                Update Profile
                            </button>
                        </div>
                    </form>
                </motion.div>

                {/* Change Password */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm space-y-6"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-amber-50 rounded-xl text-amber-500">
                            <Lock size={20} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Change Password</h2>
                    </div>

                    <AnimatePresence>
                        {passwordError && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-center gap-3 text-red-600 text-sm font-medium"
                            >
                                <AlertCircle size={18} className="shrink-0" />
                                <p>{passwordError}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleChangePassword} className="space-y-5">
                        <div className="space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider ml-1">Current Password</label>
                                <div className="relative group">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-amber-500 transition-colors">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={handleInputChange(setCurrentPassword, setPasswordError)}
                                        className="w-full pl-12 pr-6 py-3.5 bg-gray-50 border-2 border-transparent focus:border-amber-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-900 text-sm"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider ml-1">New Password</label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-amber-500 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={handleInputChange(setNewPassword, setPasswordError)}
                                            className="w-full pl-12 pr-6 py-3.5 bg-gray-50 border-2 border-transparent focus:border-amber-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-900 text-sm"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider ml-1">Confirm New Password</label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-amber-500 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={handleInputChange(setConfirmPassword, setPasswordError)}
                                            className="w-full pl-12 pr-6 py-3.5 bg-gray-50 border-2 border-transparent focus:border-amber-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-900 text-sm"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={loading || !newPassword || !currentPassword}
                                className="px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black shadow-xl shadow-gray-200 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none text-sm"
                            >
                                {loading ? <Loader className="animate-spin" size={18} /> : <Lock size={18} />}
                                Change Password
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
