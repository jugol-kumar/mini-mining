import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { ArrowUpRight, ArrowDownLeft, Star, ArrowLeft, Loader2, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchTransactions();
        }
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await axios.get('/api/transactions');
            // Laravel paginated response has data in .data.data
            setTransactions(response.data.data || []);
        } catch (err) {
            console.error('Failed to fetch transactions:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <MobileLayout>
            <div className="p-6 pb-24 min-h-screen bg-gray-50">
                <header className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => window.history.back()}
                            className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100 active:scale-90 transition-transform"
                        >
                            <ArrowLeft size={20} className="text-gray-900" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">History</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Your Financial Log</p>
                        </div>
                    </div>
                    <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
                        <Wallet size={20} className="text-white" />
                    </div>
                </header>

                <div className="space-y-4">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="animate-spin text-indigo-600" size={32} />
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Accessing Ledger...</p>
                        </div>
                    ) : (
                        transactions.map((txn, index) => (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                key={txn.id}
                                className="bg-white p-5 rounded-[28px] border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${txn.type === 'credit'
                                            ? 'bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white'
                                            : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'
                                        }`}>
                                        {txn.type === 'credit' ? <ArrowUpRight size={24} /> : <ArrowDownLeft size={24} />}
                                    </div>
                                    <div className="text-left">
                                        <p className="font-black text-gray-900 text-sm leading-tight mb-0.5">
                                            {txn.description || (txn.type === 'credit' ? 'Reward Earned' : 'Withdrawal')}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${txn.type === 'credit' ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'
                                                }`}>
                                                {txn.type}
                                            </span>
                                            <p className="text-[9px] font-bold text-gray-400 uppercase">
                                                {new Date(txn.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`font-black text-lg leading-none mb-1 ${txn.type === 'credit' ? 'text-green-600' : 'text-gray-900'
                                        }`}>
                                        {txn.type === 'credit' ? '+' : '-'}{Math.floor(txn.amount)}
                                    </p>
                                    <p className="text-[8px] font-black text-gray-300 uppercase tracking-tighter">POINTS</p>
                                </div>
                            </motion.div>
                        ))
                    )}

                    {!loading && transactions.length === 0 && (
                        <div className="text-center py-24 space-y-4">
                            <div className="w-20 h-20 bg-gray-100 rounded-[30px] flex items-center justify-center mx-auto opacity-50">
                                <Star className="text-gray-400" size={32} />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Silence in the Vault</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Complete missions to start earning.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </MobileLayout>
    );
}
