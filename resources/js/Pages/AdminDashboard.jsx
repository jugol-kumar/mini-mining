import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { Users, BookOpen, Layers, IndianRupee, Activity, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight, CheckCircle, PieChart, BarChart3, Settings, LogOut } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import axios from 'axios';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [charts, setCharts] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        axios.get('/api/admin/dashboard', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setStats(res.data.stats);
            setCharts(res.data.charts);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 uppercase tracking-widest font-black text-xs text-gray-400 gap-4">
            <Activity className="animate-spin text-indigo-600" size={32} />
            Booting System...
        </div>
    );

    const cards = [
        { label: 'Total Agents', value: stats.total_users, sub: `${stats.active_users_24h} Active (24h)`, icon: <Users className="text-blue-500" />, color: 'bg-blue-50' },
        { label: 'Live Missions', value: stats.total_tasks, sub: `${stats.total_links} Reward Links`, icon: <BookOpen className="text-indigo-500" />, color: 'bg-indigo-50' },
        { label: 'Pending Payouts', value: stats.pending_withdrawals, sub: 'Needs Attention', icon: <Layers className="text-amber-500" />, color: 'bg-amber-50' },
        { label: 'Points Issued', value: stats.total_distributed_points, sub: 'Lifetime Earnings', icon: <TrendingUp className="text-green-500" />, color: 'bg-green-50' },
    ];

    const clickStats = [
        { label: 'Valid Clicks', value: stats.valid_clicks, icon: <CheckCircle size={14} />, color: 'text-green-600' },
        { label: 'Fraud Blocked', value: stats.fraud_blocked, icon: <AlertTriangle size={14} />, color: 'text-red-600' },
    ];

    return (
        <MobileLayout showNav={false}>
            <div className="p-6 pb-24 min-h-screen bg-gray-50">
                <header className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">HQ Dashboard</h1>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Real-time Intelligence</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handleLogout}
                            className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <LogOut size={20} />
                        </button>
                        <a href="/admin/settings" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                            <Settings size={20} className="text-gray-400" />
                        </a>
                        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
                            <Activity size={20} className="text-white" />
                        </div>
                    </div>
                </header>

                {/* Primary Stats */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    {cards.map((card, idx) => (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            key={idx}
                            className="bg-white p-5 rounded-[32px] shadow-sm border border-gray-100"
                        >
                            <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center mb-4`}>
                                {card.icon}
                            </div>
                            <h3 className="text-2xl font-black text-gray-900 tracking-tighter">{card.value}</h3>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
                            <p className="text-[8px] font-bold text-gray-300 uppercase">{card.sub}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Main Graph */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-[40px] shadow-sm border border-gray-100 mb-8"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h4 className="text-sm font-black text-gray-900 uppercase italic">Network Activity</h4>
                            <p className="text-[8px] font-bold text-gray-400 uppercase">Traffic patterns (Last 7 Days)</p>
                        </div>
                        <div className="bg-indigo-50 px-3 py-1 rounded-full">
                            <span className="text-[9px] font-black text-indigo-600 uppercase">Pulse Active</span>
                        </div>
                    </div>
                    <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={charts.activity}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="date" hide />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Click Performance */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Click Integrity</h4>
                        <div className="space-y-4">
                            {clickStats.map((s, idx) => (
                                <div key={idx} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className={s.color}>{s.icon}</span>
                                        <p className="text-[9px] font-bold text-gray-500 uppercase">{s.label}</p>
                                    </div>
                                    <p className="text-xs font-black text-gray-900">{s.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex flex-col justify-center">
                        <p className="text-[24px] font-black text-green-600 leading-none mb-1">
                            {stats.valid_clicks > 0 ? Math.round((stats.valid_clicks / stats.total_clicks) * 100) : 100}%
                        </p>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Efficiency Rate</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-3 gap-3">
                    <a href="/admin/tasks" className="bg-white p-4 rounded-3xl border border-gray-100 flex flex-col items-center justify-center gap-2 group">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <BarChart3 size={18} />
                        </div>
                        <span className="text-[8px] font-black text-gray-400 uppercase">Missions</span>
                    </a>
                    <a href="/admin/users" className="bg-white p-4 rounded-3xl border border-gray-100 flex flex-col items-center justify-center gap-2 group">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <Users size={18} />
                        </div>
                        <span className="text-[8px] font-black text-gray-400 uppercase">Agents</span>
                    </a>
                    <a href="/admin/withdraws" className="bg-white p-4 rounded-3xl border border-gray-100 flex flex-col items-center justify-center gap-2 group">
                        <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                            <Layers size={18} />
                        </div>
                        <span className="text-[8px] font-black text-gray-400 uppercase">Payouts</span>
                    </a>
                </div>
            </div>
        </MobileLayout>
    );
}
