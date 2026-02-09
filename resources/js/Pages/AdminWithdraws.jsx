import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { CheckCircle, XCircle, Search, Clock, ArrowLeft, Camera, DollarSign, Calendar, Save, X, ExternalLink, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminWithdraws() {
    const [withdraws, setWithdraws] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedWithdraw, setSelectedWithdraw] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        status: 'completed',
        transaction_id: '',
        admin_note: '',
        sent_amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_screenshot: null
    });

    useEffect(() => {
        fetchWithdraws();
    }, []);

    const fetchWithdraws = () => {
        const token = localStorage.getItem('auth_token');
        axios.get('/api/admin/withdraws', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setWithdraws(res.data);
            setLoading(false);
        }).catch(err => console.error(err));
    };

    const handleOpenModal = (withdraw) => {
        setSelectedWithdraw(withdraw);
        setFormData({
            status: 'completed',
            transaction_id: '',
            admin_note: '',
            sent_amount: withdraw.amount,
            payment_date: new Date().toISOString().split('T')[0],
            payment_screenshot: null
        });
        setModalOpen(true);
    };

    const handleProcess = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');

        const data = new FormData();
        data.append('status', formData.status);
        data.append('admin_note', formData.admin_note);
        if (formData.status === 'completed') {
            data.append('transaction_id', formData.transaction_id);
            data.append('sent_amount', formData.sent_amount);
            data.append('payment_date', formData.payment_date);
            if (formData.payment_screenshot) {
                data.append('payment_screenshot', formData.payment_screenshot);
            }
        }

        try {
            await axios.post(`/api/admin/withdraws/${selectedWithdraw.id}`, data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setModalOpen(false);
            fetchWithdraws();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error processing request');
        }
    };

    const filtered = withdraws.filter(w => filter === 'all' ? true : w.status === filter);

    return (
        <MobileLayout showNav={false}>
            <div className="p-6 pb-24 min-h-screen bg-gray-50">
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <a href="/admin" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                            <ArrowLeft size={20} className="text-gray-900" />
                        </a>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Payout Center</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{withdraws.length} Total Requests</p>
                        </div>
                    </div>
                </header>

                <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                    {['all', 'pending', 'completed', 'rejected'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${filter === f ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-white text-gray-400 border border-gray-100'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-20 text-gray-400 font-bold uppercase tracking-widest text-xs">Authenticating Requests...</div>
                    ) : (
                        filtered.map((withdraw, idx) => (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                key={withdraw.id}
                                className="bg-white p-5 rounded-[32px] border border-gray-100 shadow-sm relative group"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                                            {withdraw.status === 'pending' ? <Clock size={20} /> : withdraw.status === 'completed' ? <CheckCircle size={20} className="text-green-500" /> : <XCircle size={20} className="text-red-500" />}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-tighter">{withdraw.user?.name}</p>
                                            <p className="text-[8px] font-bold text-gray-400 uppercase">{withdraw.method} • {new Date(withdraw.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-black text-indigo-600 leading-none">-{Math.floor(withdraw.amount)}</p>
                                        <p className="text-[8px] font-black text-gray-300 uppercase">Points</p>
                                    </div>
                                </div>

                                <div className="space-y-2 mb-4">
                                    <div className="bg-gray-50 p-3 rounded-2xl text-[10px] font-bold text-gray-600 border border-gray-100/50">
                                        <span className="text-gray-400 uppercase mr-1">Account:</span> {withdraw.account_info}
                                    </div>
                                    {withdraw.admin_note && (
                                        <div className="bg-amber-50 p-3 rounded-2xl text-[10px] font-bold text-amber-700 border border-amber-100/50 italic">
                                            "{withdraw.admin_note}"
                                        </div>
                                    )}
                                </div>

                                {withdraw.status === 'pending' && (
                                    <button
                                        onClick={() => handleOpenModal(withdraw)}
                                        className="w-full bg-indigo-600 text-white rounded-[22px] py-4 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 active:scale-95 transition-transform"
                                    >
                                        Process Payout
                                    </button>
                                )}

                                {withdraw.payment_screenshot && (
                                    <a
                                        href={`/storage/${withdraw.payment_screenshot}`}
                                        target="_blank"
                                        className="flex items-center justify-center gap-2 py-3 bg-green-50 text-green-700 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-green-100 transition-colors"
                                    >
                                        <Camera size={14} /> View Proof
                                    </a>
                                )}
                            </motion.div>
                        ))
                    )}
                </div>

                <AnimatePresence>
                    {modalOpen && (
                        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="bg-white rounded-t-[40px] sm:rounded-[40px] w-full max-w-lg max-h-[90vh] overflow-hidden relative shadow-2xl flex flex-col">
                                <header className="p-8 border-b border-gray-100 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-black text-gray-900 uppercase italic">Payout Intelligence</h2>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Verify & Authorize</p>
                                    </div>
                                    <button onClick={() => setModalOpen(false)} className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                                        <X size={20} className="text-gray-400" />
                                    </button>
                                </header>

                                <form onSubmit={handleProcess} className="flex-1 overflow-y-auto p-8 space-y-6">
                                    <div className="grid grid-cols-2 gap-3 mb-6">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, status: 'completed' })}
                                            className={`p-4 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.status === 'completed' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'bg-gray-50 text-gray-400'}`}
                                        >
                                            Complete
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, status: 'rejected' })}
                                            className={`p-4 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.status === 'rejected' ? 'bg-red-600 text-white shadow-lg shadow-red-100' : 'bg-gray-50 text-gray-400'}`}
                                        >
                                            Reject
                                        </button>
                                    </div>

                                    {formData.status === 'completed' ? (
                                        <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
                                            <div>
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Transaction ID / Hash</label>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                                    <input
                                                        type="text"
                                                        required={formData.status === 'completed'}
                                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 text-sm font-bold"
                                                        placeholder="TX123456789..."
                                                        value={formData.transaction_id}
                                                        onChange={e => setFormData({ ...formData, transaction_id: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Sent Amount</label>
                                                    <input
                                                        type="number"
                                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold"
                                                        value={formData.sent_amount}
                                                        onChange={e => setFormData({ ...formData, sent_amount: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Payment Date</label>
                                                    <input
                                                        type="date"
                                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold"
                                                        value={formData.payment_date}
                                                        onChange={e => setFormData({ ...formData, payment_date: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Proof of Payment (Image)</label>
                                                <div className="relative group/upload">
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        id="screenshot-upload"
                                                        onChange={e => setFormData({ ...formData, payment_screenshot: e.target.files[0] })}
                                                    />
                                                    <label
                                                        htmlFor="screenshot-upload"
                                                        className="w-full bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer group-hover/upload:border-indigo-400 transition-colors"
                                                    >
                                                        {formData.payment_screenshot ? (
                                                            <>
                                                                <CheckCircle className="text-green-500" size={32} />
                                                                <p className="text-[10px] font-black text-gray-900 uppercase">{formData.payment_screenshot.name}</p>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Camera className="text-gray-300" size={32} />
                                                                <p className="text-[10px] font-black text-gray-400 uppercase">Upload Screenshot</p>
                                                            </>
                                                        )}
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="animate-in slide-in-from-bottom-2 duration-300">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Rejection Reason</label>
                                            <textarea
                                                className="w-full bg-red-50 border-none rounded-2xl p-4 text-sm font-bold text-red-900 placeholder:text-red-200 min-h-[120px]"
                                                placeholder="Explain why this request was denied..."
                                                value={formData.admin_note}
                                                onChange={e => setFormData({ ...formData, admin_note: e.target.value })}
                                            />
                                        </div>
                                    )}

                                    {formData.status === 'completed' && (
                                        <div className="bg-amber-50 p-4 rounded-3xl border border-amber-100 flex gap-3">
                                            <AlertTriangle size={20} className="text-amber-500 shrink-0" />
                                            <p className="text-[9px] font-bold text-amber-700 leading-tight">Proceeding will deduct the points permanently and notify the user of a successful payout.</p>
                                        </div>
                                    )}
                                </form>

                                <footer className="p-8 border-t border-gray-100">
                                    <button
                                        onClick={handleProcess}
                                        className={`w-full text-white rounded-[24px] py-4 font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ${formData.status === 'completed' ? 'bg-indigo-600 shadow-indigo-100' : 'bg-red-600 shadow-red-100'}`}
                                    >
                                        <Save size={20} />
                                        Authorize Change
                                    </button>
                                </footer>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </MobileLayout>
    );
}
