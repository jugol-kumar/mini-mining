import React, { useState, useEffect } from 'react';
import { X, Clock, ExternalLink, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export default function TaskExecutionModal({ link, onClose, onComplete }) {
    const [timeLeft, setTimeLeft] = useState(10);
    const [isCounting, setIsCounting] = useState(false);
    const [error, setError] = useState(null);
    const [isSuccess, setIsSuccess] = useState(false);

    const startTask = () => {
        const token = localStorage.getItem('auth_token');
        axios.post(`/api/tasks/links/${link.id}/start`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(() => {
            setIsCounting(true);
            window.open(link.url, '_blank');
        }).catch(err => {
            setError(err.response?.data?.message || 'Failed to start task');
        });
    };

    useEffect(() => {
        let timer;
        if (isCounting && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (isCounting && timeLeft === 0) {
            setIsCounting(false);
            completeTask();
        }
        return () => clearInterval(timer);
    }, [isCounting, timeLeft]);

    const completeTask = () => {
        const token = localStorage.getItem('auth_token');
        axios.post(`/api/tasks/links/${link.id}/complete`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setIsSuccess(true);
            onComplete(res.data);
            setTimeout(onClose, 2000);
        }).catch(err => {
            setError(err.response?.data?.message || 'Failed to verify task completion');
        });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white w-full max-w-[340px] rounded-[40px] p-8 shadow-2xl relative overflow-hidden"
            >
                {!isSuccess && (
                    <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={24} />
                    </button>
                )}

                <AnimatePresence mode="wait">
                    {isSuccess ? (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-4 space-y-4"
                        >
                            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner shadow-green-200/50">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: [0, 1.2, 1] }}
                                    transition={{ duration: 0.5 }}
                                >
                                    <CheckCircle size={48} />
                                </motion.div>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Task Completed!</h2>
                            <p className="text-gray-500 font-medium">Points added to your wallet.</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-6"
                        >
                            <div className="text-center space-y-2 pt-2">
                                <h2 className="text-2xl font-black text-gray-900">Task Info</h2>
                                <p className="text-sm text-gray-500 leading-relaxed px-4">
                                    Visit the link and stay active for at least
                                    <span className="font-bold text-indigo-600"> 10 seconds</span>.
                                </p>
                            </div>

                            {!isCounting ? (
                                <button
                                    onClick={startTask}
                                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 active:scale-95 transition-all hover:bg-indigo-700"
                                >
                                    <ExternalLink size={20} />
                                    Visit & Start
                                </button>
                            ) : (
                                <div className="text-center space-y-6">
                                    <div className="relative w-32 h-32 mx-auto">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle
                                                cx="64" cy="64" r="58"
                                                stroke="currentColor"
                                                strokeWidth="8"
                                                fill="transparent"
                                                className="text-gray-100"
                                            />
                                            <motion.circle
                                                cx="64" cy="64" r="58"
                                                stroke="currentColor"
                                                strokeWidth="8"
                                                fill="transparent"
                                                strokeDasharray="364.4"
                                                initial={{ strokeDashoffset: 364.4 }}
                                                animate={{ strokeDashoffset: 364.4 * (timeLeft / 10) }}
                                                className="text-indigo-600"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-4xl font-black text-gray-900 font-mono">
                                                {timeLeft}s
                                            </span>
                                        </div>
                                    </div>

                                    <motion.div
                                        animate={{ opacity: [0.5, 1, 0.5] }}
                                        transition={{ repeat: Infinity, duration: 1.5 }}
                                        className="flex items-center justify-center gap-2 text-amber-600 font-bold bg-amber-50 py-3 rounded-2xl px-4"
                                    >
                                        <Clock size={16} />
                                        <span>Don't close this tab!</span>
                                    </motion.div>
                                </div>
                            )}

                            {error && (
                                <motion.p
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-red-500 text-sm text-center bg-red-50 p-4 rounded-2xl font-medium border border-red-100"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
