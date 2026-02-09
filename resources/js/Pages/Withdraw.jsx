import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { IndianRupee, History, Send, CheckCircle2, AlertCircle, Clock, ArrowRight, Wallet, Info, Camera, ExternalLink, X } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function Withdraw() {
    const [user, setUser] = useState(null);
    const [history, setHistory] = useState([]);
    const [method, setMethod] = useState('bkash');
    const [account, setAccount] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [publicSettings, setPublicSettings] = useState({ conversion_rate: 100, min_withdraw_points: 1000 });
    const [selectedHistory, setSelectedHistory] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        try {
            const [userRes, historyRes, settingsRes] = await Promise.all([
                axios.get('/api/user', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get('/api/withdraws', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get('/api/settings/public')
            ]);
            setUser(userRes.data);
            setHistory(historyRes.data);
            setPublicSettings(settingsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleWithdraw = async (e) => {
        e.preventDefault();
        if (amount < publicSettings.min_withdraw_points) {
            toast.error(`Minimum withdrawal is ${publicSettings.min_withdraw_points} points`);
            return;
        }

        setSubmitting(true);
        const token = localStorage.getItem('auth_token');
        try {
            await axios.post('/api/withdraws', {
                amount,
                method,
                account_info: account
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAmount('');
            setAccount('');
            fetchData();
            toast.success('Withdrawal request submitted!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Withdrawal failed');
        } finally {
            setSubmitting(false);
        }
    };

    const conversionRate = parseFloat(publicSettings.conversion_rate) || 100;
    const estimatedAmount = amount ? (amount / conversionRate).toFixed(2) : '0.00';

    if (loading) return <div className="p-10 text-center uppercase tracking-widest font-black text-xs text-gray-400">Loading Vault...</div>;

    const methods = [
        { id: 'bkash', label: 'bKash', color: 'bg-[#e2136e]' },
        { id: 'nagad', label: 'Nagad', color: 'bg-[#f7941d]' },
        { id: 'rocket', label: 'Rocket', color: 'bg-[#8c3494]' },
    ];

    return (
        <MobileLayout>
            <div className="p-6 pb-24 min-h-screen bg-gray-50">
                <header className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Liquidation</h1>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Convert Assets to Cash</p>
                    </div>
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                        <IndianRupee size={20} className="text-indigo-600" />
                    </div>
                </header>

                {/* Balance Card */}
                <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 mb-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Wallet size={80} />
                    </div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Withdrawable Balance</p>
                    <h3 className="text-4xl font-black text-indigo-600 tracking-tighter italic">
                        {Math.floor(user?.wallet?.balance || 0)} <span className="text-sm">PTS</span>
                    </h3>
                    <div className="flex items-center gap-2 mt-4 text-[10px] font-bold text-gray-500">
                        <Info size={12} className="text-amber-500" />
                        <span>Rate: {conversionRate} PTS = 1.00 Unit</span>
                    </div>
                </div>

                {/* Withdraw Form */}
                <section className="space-y-6 mb-12">
                    <div className="flex items-center justify-between px-2">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">New Request</h4>
                    </div>

                    <form onSubmit={handleWithdraw} className="space-y-8">
                        <div className="grid grid-cols-3 gap-3">
                            {methods.map(m => (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setMethod(m.id)}
                                    className={`p-4 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all ${method === m.id ? 'bg-gray-900 text-white shadow-xl' : 'bg-white text-gray-400 border border-gray-100 shadow-sm'}`}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-4">
                            <div className="relative">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-2 left-4 bg-gray-50 px-2 z-10">Point Amount</label>
                                <input
                                    type="number"
                                    required
                                    min={publicSettings.min_withdraw_points}
                                    placeholder={`Min: ${publicSettings.min_withdraw_points}`}
                                    className="w-full bg-white border border-gray-100 rounded-[24px] p-5 text-lg font-black text-gray-900 placeholder:text-gray-200 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none"
                                    value={amount}
                                    onChange={e => setAmount(e.target.value)}
                                />
                                <div className="absolute right-6 top-1/2 -translate-y-1/2">
                                    <p className="text-[10px] font-black text-green-600 uppercase">≈ {estimatedAmount} Units</p>
                                </div>
                            </div>

                            <div className="relative">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-2 left-4 bg-gray-50 px-2 z-10">{method.toUpperCase()} Account / Number</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter details..."
                                    className="w-full bg-white border border-gray-100 rounded-[24px] p-5 text-lg font-black text-gray-900 placeholder:text-gray-200 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none"
                                    value={account}
                                    onChange={e => setAccount(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            disabled={submitting}
                            className="w-full bg-indigo-600 text-white rounded-[24px] py-6 font-black uppercase tracking-widest shadow-2xl shadow-indigo-100 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            <Send size={20} />
                            Deploy Request
                        </button>
                    </form>
                </section>

                {/* History Section */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Transaction Registry</h4>
                    </div>

                    <div className="space-y-4">
                        {history.map((item, idx) => (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={item.id}
                                onClick={() => setSelectedHistory(item)}
                                className="bg-white p-5 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.status === 'completed' ? 'bg-green-50 text-green-500' : item.status === 'rejected' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-500'}`}>
                                        {item.status === 'completed' ? <CheckCircle2 size={24} /> : item.status === 'rejected' ? <AlertCircle size={24} /> : <Clock size={24} />}
                                    </div>
                                    <div>
                                        <h4 className="font-black text-gray-900 text-sm uppercase tracking-tight">{item.method}</h4>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">{new Date(item.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-black text-gray-900 leading-none">-{Math.floor(item.amount)}</p>
                                    <p className={`text-[8px] font-black uppercase tracking-widest ${item.status === 'completed' ? 'text-green-500' : item.status === 'rejected' ? 'text-red-500' : 'text-amber-500'}`}>{item.status}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Detailed History View */}
                <AnimatePresence>
                    {selectedHistory && (
                        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedHistory(null)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="bg-white rounded-t-[40px] sm:rounded-[40px] w-full max-w-lg max-h-[90vh] overflow-hidden relative shadow-2xl flex flex-col">
                                <header className="p-8 border-b border-gray-100 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-black text-gray-900 uppercase italic">Transaction Detail</h2>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">#{selectedHistory.id.toString().padStart(6, '0')}</p>
                                    </div>
                                    <button onClick={() => setSelectedHistory(null)} className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                                        <X size={20} className="text-gray-400" />
                                    </button>
                                </header>
                                <div className="p-8 space-y-8 overflow-y-auto">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-3xl">
                                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</p>
                                            <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${selectedHistory.status === 'completed' ? 'bg-green-100 text-green-700' : selectedHistory.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {selectedHistory.status}
                                            </span>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-3xl">
                                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Amount</p>
                                            <p className="text-sm font-black text-indigo-600">{selectedHistory.amount} PTS</p>
                                        </div>
                                    </div>

                                    {selectedHistory.payment_screenshot && (
                                        <div className="space-y-4">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Payment Proof</p>
                                            <div className="bg-gray-50 p-2 rounded-[32px] overflow-hidden border border-gray-100">
                                                <img src={`/storage/${selectedHistory.payment_screenshot}`} alt="Payment Proof" className="w-full h-auto rounded-[24px]" />
                                            </div>
                                            <a
                                                href={`/storage/${selectedHistory.payment_screenshot}`}
                                                target="_blank"
                                                className="w-full flex items-center justify-center gap-2 py-4 bg-white border border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-600"
                                            >
                                                <ExternalLink size={14} /> View Full Resolution
                                            </a>
                                        </div>
                                    )}

                                    {selectedHistory.admin_note && (
                                        <div className="space-y-4">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Admin Feedback</p>
                                            <div className="bg-amber-50 p-6 rounded-[32px] border border-amber-100/50">
                                                <p className="text-sm font-bold text-amber-700 italic">"{selectedHistory.admin_note}"</p>
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Metadata</p>
                                        <div className="bg-gray-50 p-6 rounded-[32px] space-y-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">Method</span>
                                                <span className="text-[10px] font-black text-gray-900 uppercase">{selectedHistory.method}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-left">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">Account</span>
                                                <span className="text-[10px] font-black text-gray-900 break-all">{selectedHistory.account_info}</span>
                                            </div>
                                            {selectedHistory.transaction_id && (
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase">TXID</span>
                                                    <span className="text-[10px] font-black text-indigo-600">{selectedHistory.transaction_id}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </MobileLayout>
    );
}
