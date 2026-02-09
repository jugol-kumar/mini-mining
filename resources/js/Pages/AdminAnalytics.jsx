import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { Activity, Users, MousePointer2, CheckSquare, TrendingUp, User } from 'lucide-react';
import axios from 'axios';

export default function AdminAnalytics() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        axios.get('/api/admin/analytics', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setData(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    if (loading) return <div className="p-10 text-center text-gray-400 font-bold uppercase tracking-widest animate-pulse">Scanning Bio-Metrics...</div>;

    const getCount = (type) => data?.stats.find(s => s.event_type === type)?.count || 0;

    return (
        <MobileLayout showNav={false}>
            <div className="p-6 space-y-8 pb-20">
                <header className="flex items-center gap-4">
                    <a href="/admin" className="p-3 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors">←</a>
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tighter">ANALYTICS</h1>
                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Real-time Data Stream</p>
                    </div>
                </header>

                {/* Grid Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <AnalyticsCard
                        label="Starts"
                        value={getCount('task_start')}
                        icon={<MousePointer2 size={18} />}
                        color="bg-blue-50 text-blue-600"
                    />
                    <AnalyticsCard
                        label="Completions"
                        value={getCount('task_complete')}
                        icon={<CheckSquare size={18} />}
                        color="bg-green-50 text-green-600"
                    />
                    <AnalyticsCard
                        label="Withdraws"
                        value={getCount('withdraw_request')}
                        icon={<Activity size={18} />}
                        color="bg-amber-50 text-amber-600"
                    />
                    <AnalyticsCard
                        label="Sessions"
                        value={getCount('user_logged_in')}
                        icon={<Users size={18} />}
                        color="bg-purple-50 text-purple-600"
                    />
                </div>

                {/* Recent Activity Feed */}
                <div className="space-y-4">
                    <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest ml-1">Live Activity Feed</h2>
                    <div className="space-y-3">
                        {data?.recent_events.map(event => (
                            <div key={event.id} className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-gray-100 shadow-sm">
                                <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400">
                                    <User size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-gray-900 truncate">
                                        <span className="text-indigo-600">{event.user?.name || 'Guest'}</span>
                                    </p>
                                    <p className="text-[10px] uppercase font-black tracking-wider text-gray-400">
                                        {event.event_type.replace('_', ' ')}
                                    </p>
                                </div>
                                <div className="text-right whitespace-nowrap">
                                    <p className="text-[10px] font-medium text-gray-300">
                                        {new Date(event.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </MobileLayout>
    );
}

function AnalyticsCard({ label, value, icon, color }) {
    return (
        <div className="bg-white p-5 rounded-[32px] border border-gray-100 shadow-sm space-y-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</p>
                <p className="text-2xl font-black text-gray-900">{value}</p>
            </div>
        </div>
    );
}
