import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { Wallet, TrendingUp, Clock, CheckCircle2, AlertCircle, PlayCircle, ExternalLink, Timer, Trophy, Star, ArrowRight, User as UserIcon, LogOut, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export default function Home() {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTask, setSelectedTask] = useState(null);
    const [selectedLink, setSelectedLink] = useState(null);
    const [iframeUrl, setIframeUrl] = useState(null);
    const [timer, setTimer] = useState(0);
    const [taskStatus, setTaskStatus] = useState('idle'); // idle, running, completed, error
    const [errorMsg, setErrorMsg] = useState('');
    const [stats, setStats] = useState({ pending: 0, withdrawn: 0 });

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('auth_token');

        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchDashboard();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchDashboard = async () => {
        try {
            const [userRes, tasksRes, withdrawsRes] = await Promise.all([
                axios.get('/api/user'),
                axios.get('/api/tasks'),
                axios.get('/api/withdraws')
            ]);
            setUser(userRes.data);
            setTasks(tasksRes.data);

            // Calculate detailed stats
            const pending = withdrawsRes.data
                .filter(w => w.status === 'pending')
                .reduce((sum, w) => sum + parseFloat(w.amount), 0);
            const withdrawn = withdrawsRes.data
                .filter(w => w.status === 'completed')
                .reduce((sum, w) => sum + parseFloat(w.amount), 0);

            setStats({ pending, withdrawn });
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const startTask = async (link) => {
        try {
            await axios.post(`/api/tasks/links/${link.id}/start`);
            setSelectedLink(link);
            setTaskStatus('running');
            setTimer(10); // Default 10s
            setIframeUrl(link.url); // Open in iframe instead of new tab
            const interval = setInterval(() => {
                setTimer(prev => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Failed to start task');
            setTaskStatus('error');
        }
    };

    const closeIframe = () => {
        setIframeUrl(null);
    };

    const completeTask = async () => {
        try {
            const res = await axios.post(`/api/tasks/links/${selectedLink.id}/complete`);
            setTaskStatus('completed');
            setUser({ ...user, wallet: { ...user.wallet, balance: res.data.new_balance } });
            setTimeout(() => {
                setSelectedTask(null);
                setSelectedLink(null);
                setTaskStatus('idle');
                fetchDashboard();
            }, 2000);
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Verification failed');
            setTaskStatus('error');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
        window.location.href = '/login';
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white gap-4">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Syncing Rewards...</p>
        </div>
    );

    // Redirect admin users to admin panel
    if (user && user.role === 'admin') {
        window.location.href = '/admin';
        return null;
    }

    if (!user) {
        return (
            <MobileLayout>
                <div className="p-8 pt-20 text-center space-y-8">
                    <div className="w-24 h-24 bg-indigo-50 rounded-[40px] flex items-center justify-center mx-auto shadow-xl shadow-indigo-100/50">
                        <Trophy className="text-indigo-600" size={40} />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-4xl font-black text-gray-900 tracking-tighter italic uppercase leading-none">Turn Time<br />Into Wealth</h1>
                        <p className="text-sm font-medium text-gray-500">The premier terminal for digital asset acquisition.</p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <a href="/register" className="bg-indigo-600 text-white rounded-[24px] py-5 font-black uppercase tracking-widest shadow-2xl shadow-indigo-200 active:scale-95 transition-transform">Initialize Access</a>
                        <a href="/login" className="bg-white text-gray-900 border border-gray-100 rounded-[24px] py-5 font-black uppercase tracking-widest shadow-sm active:scale-95 transition-transform">Existing Agent</a>
                    </div>
                </div>
            </MobileLayout>
        );
    }

    return (
        <MobileLayout>
            <div className="p-6 pb-24 space-y-10 bg-gray-50 min-h-screen">
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                            <UserIcon size={20} className="text-indigo-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Welcome Back,</p>
                            <h2 className="text-lg font-black text-gray-900 tracking-tight leading-none italic uppercase">{user.name}</h2>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {user.role === 'admin' && (
                            <a href="/admin" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100">HQ</a>
                        )}
                        <button
                            onClick={handleLogout}
                            className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>

                {/* Enhanced Wallet Card */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-indigo-600 rounded-[40px] p-8 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden"
                >
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                    <div className="relative z-10 flex flex-col gap-6">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-2">Available Assets</p>
                            <h3 className="text-5xl font-black italic tracking-tighter leading-none mb-1">
                                {Math.floor(user.wallet?.balance || 0)} <span className="text-xl">PTS</span>
                            </h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                            <div>
                                <p className="text-[8px] font-black uppercase tracking-widest opacity-50 mb-1">Pending approval</p>
                                <p className="font-black text-sm italic">{stats.pending} PTS</p>
                            </div>
                            <div>
                                <p className="text-[8px] font-black uppercase tracking-widest opacity-50 mb-1">Total Withdrawn</p>
                                <p className="font-black text-sm italic">{stats.withdrawn} PTS</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Dashboard Navigation */}
                <div className="grid grid-cols-2 gap-4">
                    <a href="/withdraw" className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between group active:scale-95 transition-transform">
                        <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Liquidate</p>
                            <p className="text-sm font-black text-gray-900 italic uppercase leading-none">Withdraw</p>
                        </div>
                        <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-colors">
                            <ArrowRight size={18} />
                        </div>
                    </a>
                    <a href="/transactions" className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between group active:scale-95 transition-transform">
                        <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Ledger</p>
                            <p className="text-sm font-black text-gray-900 italic uppercase leading-none">History</p>
                        </div>
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <Clock size={18} />
                        </div>
                    </a>
                </div>

                <section className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <div>
                            <h4 className="font-black text-gray-900 uppercase italic leading-none">Missions</h4>
                            <p className="text-[9px] font-black text-gray-400 uppercase">Daily Objectives</p>
                        </div>
                        <div className="px-3 py-1 bg-gray-100 rounded-full">
                            <span className="text-[9px] font-black text-gray-500 uppercase">{tasks.length} Active</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {tasks.map((task, idx) => (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                key={task.id}
                                className="bg-white p-6 rounded-[36px] shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group"
                                onClick={() => setSelectedTask(task)}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                            <PlayCircle size={24} />
                                        </div>
                                        <div>
                                            <h5 className="font-black text-gray-900 uppercase tracking-tight leading-none mb-1">{task.title}</h5>
                                            <p className="text-[9px] font-bold text-gray-400 uppercase leading-none">{task.links?.length} Objectives</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="px-2 py-0.5 bg-yellow-400 rounded-md">
                                            <span className="text-[9px] font-black text-white italic">HOT</span>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-[11px] text-gray-500 font-medium line-clamp-2 leading-relaxed">{task.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                <AnimatePresence>
                    {selectedTask && (
                        <div className="fixed inset-0 z-50 flex items-end justify-center">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedTask(null)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 20 }} className="bg-white w-full rounded-t-[40px] max-h-[90vh] overflow-hidden relative shadow-2xl flex flex-col">
                                <header className="p-8 border-b border-gray-100 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none mb-1">{selectedTask.title}</h3>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select Mission Link</p>
                                    </div>
                                    <button onClick={() => setSelectedTask(null)} className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                                        <X size={24} />
                                    </button>
                                </header>
                                <div className="p-8 flex-1 overflow-y-auto space-y-4">
                                    {selectedTask.links?.map((link, j) => (
                                        <button
                                            key={link.id}
                                            onClick={() => startTask(link)}
                                            className="w-full bg-gray-50 p-6 rounded-[28px] border border-gray-100/50 flex items-center justify-between hover:border-indigo-200 transition-colors group"
                                        >
                                            <div className="flex items-center gap-4 text-left">
                                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-gray-400 group-hover:text-indigo-600 group-hover:shadow-md transition-all">
                                                    {link.type === 'video' ? <Star size={20} /> : <ExternalLink size={20} />}
                                                </div>
                                                <div>
                                                    <p className="font-black text-gray-900 text-sm leading-none mb-1">Objective #{j + 1}</p>
                                                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest capitalize">{link.type} link</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-lg font-black text-indigo-600">+{link.points}</p>
                                                <p className="text-[8px] font-black text-gray-300 uppercase">PTS</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    )}

                    {taskStatus !== 'idle' && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-indigo-900/90 backdrop-blur-xl" />
                            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[40px] w-full max-w-sm p-10 text-center relative shadow-2xl space-y-8">
                                {taskStatus === 'running' && (
                                    <>
                                        <div className="relative w-32 h-32 mx-auto">
                                            <div className="absolute inset-0 border-4 border-gray-100 rounded-full" />
                                            <svg className="absolute inset-0 w-32 h-32 -rotate-90">
                                                <circle
                                                    cx="64" cy="64" r="62" fill="none" stroke="#4f46e5" strokeWidth="4"
                                                    strokeDasharray={390} strokeDashoffset={390 - (timer / 10) * 390}
                                                    className="transition-all duration-1000"
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <span className="text-4xl font-black italic text-gray-900">{timer}s</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="text-xl font-black italic uppercase tracking-tighter">Verification Active</h4>
                                            <p className="text-sm text-gray-500 font-medium">Keep the mission page open for data validation.</p>
                                        </div>
                                        {timer === 0 && (
                                            <button
                                                onClick={completeTask}
                                                className="w-full bg-indigo-600 text-white rounded-[24px] py-4 font-black uppercase tracking-widest shadow-xl shadow-indigo-100 active:scale-95 transition-transform"
                                            >
                                                Claim Reward
                                            </button>
                                        )}
                                    </>
                                )}
                                {taskStatus === 'completed' && (
                                    <div className="py-10 space-y-4 animate-in zoom-in duration-300">
                                        <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto">
                                            <CheckCircle2 size={40} />
                                        </div>
                                        <h4 className="text-2xl font-black italic uppercase italic">Mission Success!</h4>
                                        <p className="text-sm text-gray-500">Points have been added to your vault.</p>
                                    </div>
                                )}
                                {taskStatus === 'error' && (
                                    <div className="py-10 space-y-6">
                                        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
                                            <AlertCircle size={40} />
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="text-xl font-black italic uppercase">Mission Failed</h4>
                                            <p className="text-xs text-red-500 font-bold uppercase tracking-wider">{errorMsg}</p>
                                        </div>
                                        <button onClick={() => setTaskStatus('idle')} className="w-full bg-gray-900 text-white rounded-[24px] py-4 font-black uppercase tracking-widest">Abort & Retry</button>
                                    </div>
                                )}
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Iframe Viewer Overlay */}
                <AnimatePresence>
                    {iframeUrl && (
                        <div className="fixed inset-0 z-50 bg-gray-900">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="relative w-full h-full"
                            >
                                <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-gray-900/90 to-transparent">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                                                <Timer size={24} className="text-white" />
                                            </div>
                                            <div>
                                                <p className="text-white font-black text-lg">{timer}s</p>
                                                <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Remaining</p>
                                            </div>
                                        </div>
                                        {timer === 0 && (
                                            <motion.button
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                onClick={closeIframe}
                                                className="bg-white text-gray-900 rounded-2xl px-6 py-3 font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all flex items-center gap-2"
                                            >
                                                <X size={18} />
                                                Skip
                                            </motion.button>
                                        )}
                                    </div>
                                </div>
                                <iframe
                                    src={iframeUrl}
                                    className="w-full h-full border-none"
                                    title="Task Link"
                                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                />
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </MobileLayout>
    );
}
