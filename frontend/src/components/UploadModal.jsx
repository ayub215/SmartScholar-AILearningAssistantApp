import React, { useState, useRef } from 'react';
import { X, Upload, FileText, Loader, CheckCircle2, Wand2, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { toast } from 'react-toastify';

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
    const [title, setTitle] = useState('');
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type === 'application/pdf') {
            setFile(selectedFile);
            if (!title) {
                // Auto-fill title with filename (without extension)
                setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
            }
        } else {
            toast.error('Only high-quality PDF files are accepted');
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile.type === 'application/pdf') {
                setFile(droppedFile);
                if (!title) {
                    setTitle(droppedFile.name.replace(/\.[^/.]+$/, ""));
                }
            } else {
                toast.error('The library only accepts PDF formats');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            toast.error('A file is required for ingestion');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);

        setUploading(true);
        try {
            await api.post('/documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            // Log activity
            try {
                await api.post('/activities', {
                    type: 'UPLOAD',
                    title: `Uploaded Document: ${title}`,
                });
            } catch (err) {
                console.error('Failed to log activity:', err);
            }

            toast.success('Document ingested successfully!');
            onUploadSuccess();
            handleClose();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Ingestion failed');
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        setTitle('');
        setFile(null);
        setUploading(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                {/* Backdrop with aggressive blur */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={handleClose}
                    className="absolute inset-0 bg-[#020617]/80 backdrop-blur-2xl"
                />

                {/* Modal Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="relative w-full max-w-xl bg-white/[0.02] border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden backdrop-blur-3xl"
                >
                    {/* Decorative ambient flare */}
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 blur-[60px] rounded-full pointer-events-none" />

                    <div className="p-10 relative z-10">
                        <div className="flex items-center justify-between mb-10">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500 shadow-inner">
                                    <ShieldCheck size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-white tracking-tight">Ingest Knowledge</h2>
                                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Expansion Module alpha</p>
                                </div>
                            </div>
                            <button
                                onClick={handleClose}
                                className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all active:scale-90"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Title Input */}
                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">
                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                    Knowledge Tag
                                </label>
                                <input
                                    type="text"
                                    placeholder="Give this knowledge a title..."
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl focus:border-emerald-500/50 focus:bg-white/[0.08] outline-none transition-all font-bold text-white placeholder:text-slate-600 text-sm ring-1 ring-white/5"
                                    required
                                />
                            </div>

                            {/* File Upload Area */}
                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">
                                    <div className="w-1 h-1 rounded-full bg-primary-500" />
                                    Source Artifact (PDF)
                                </label>
                                <div
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`relative cursor-pointer border-2 border-dashed rounded-[2.5rem] p-12 transition-all duration-500 flex flex-col items-center justify-center group overflow-hidden ${dragActive
                                        ? 'border-emerald-500 bg-emerald-500/5'
                                        : file
                                            ? 'border-emerald-500/50 bg-emerald-500/[0.02]'
                                            : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20'
                                        }`}
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        className="hidden"
                                        accept="application/pdf"
                                        onChange={handleFileChange}
                                    />

                                    <div className={`w-20 h-20 rounded-3xl mb-6 transition-all duration-500 flex items-center justify-center ${file ? 'bg-emerald-500 text-white shadow-2xl shadow-emerald-500/20 rotate-12 scale-110' : 'bg-white/5 text-slate-600 group-hover:text-emerald-500 group-hover:scale-110'
                                        }`}>
                                        {file ? <CheckCircle2 size={40} /> : <Upload size={40} />}
                                    </div>

                                    {file ? (
                                        <div className="text-center relative z-10">
                                            <p className="text-white font-black text-sm mb-2 max-w-[280px] break-all">{file.name}</p>
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-lg text-[10px] font-black uppercase tracking-wider border border-emerald-500/20">
                                                Verification Complete
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center relative z-10">
                                            <p className="text-white font-bold text-sm mb-2 group-hover:text-emerald-400 transition-colors">Transfer Knowledge Base</p>
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Supports PDF up to 10MB</p>
                                        </div>
                                    )}

                                    {/* Animated grid effect for upload area */}
                                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="flex-1 px-8 py-4 rounded-2xl border border-white/5 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-white/5 hover:text-white transition-all active:scale-95"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading || !file}
                                    className="flex-[1.5] px-8 py-4 rounded-2xl bg-emerald-600 text-white font-black text-xs uppercase tracking-widest hover:bg-emerald-500 shadow-2xl shadow-emerald-500/20 disabled:opacity-30 disabled:shadow-none transition-all active:scale-95 flex items-center justify-center gap-3 group/btn relative overflow-hidden"
                                >
                                    {uploading ? (
                                        <>
                                            <Loader className="animate-spin h-5 w-5" />
                                            <span>Processing...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Wand2 size={18} className="group-hover:rotate-12 transition-transform" />
                                            <span>Initiate Ingestion</span>
                                        </>
                                    )}
                                    {/* Button shine effect */}
                                    <div className="absolute inset-0 w-full h-full bg-white/10 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 skew-x-12" />
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default UploadModal;
