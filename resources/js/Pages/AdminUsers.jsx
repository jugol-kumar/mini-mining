import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { UserX, UserCheck, Search, Plus, X, Eye, Ban, CheckCircle, Loader2, ShieldAlert, Globe, Wallet, History, Smartphone, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        fetchUsers();
    }, [search]);

    const fetchUsers = () => {
        const token = localStorage.getItem('auth_token');
        axios.get(`/api/admin/users?search=${search}`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setUsers(res.data);
            setLoading(false);
        }).catch(err => console.error(err));
    };

    const toggleBlock = (user) => {
        const token = localStorage.getItem('auth_token');
        axios.post(`/api/admin/users/${user.id}/toggle-block`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(() => {
            fetchUsers();
            if (selectedUser?.id === user.id) handleViewDetails(user.id);
        }).catch(err => console.error(err));
    };

    const handleViewDetails = async (userId) => {
        const token = localStorage.getItem('auth_token');
        const res = await axios.get(`/api/admin/users/${userId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        setSelectedUser(res.data);
        setModalOpen(true);
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        try {
            await axios.post('/api/admin/users', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFormOpen(false);
            setFormData({ name: '', email: '', password: '' });
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error creating user');
        }
    };

    return (
        <MobileLayout showNav={false}>
            <div className="p-6 pb-24 min-h-screen bg-gray-50">
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <a href="/admin" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                            <Clock size={20} className="text-gray-400" />
                        </a>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">User Vault</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{users.length} Registered Agents</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setFormOpen(true)}
                        className="w-14 h-14 bg-indigo-600 text-white rounded-[22px] flex items-center justify-center shadow-lg shadow-indigo-100 active:scale-90 transition-transform"
                    >
                        <Plus size={24} />
                    </button>
                </header>

                <div className="relative mb-6">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        className="w-full bg-white border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-gray-900 shadow-sm border border-gray-100/50 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="space-y-3">
                    {loading ? (
                        <div className="text-center py-20 text-gray-400 font-bold uppercase tracking-widest text-xs">Scanning Database...</div>
                    ) : (
                        users.map((user, idx) => (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.03 }}
                                key={user.id}
                                onClick={() => handleViewDetails(user.id)}
                                className="bg-white p-4 rounded-[28px] border border-gray-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${user.is_blocked ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
                                        {user.is_blocked ? <ShieldAlert size={20} /> : <UserCheck size={20} />}
                                    </div>
                                    <div>
                                        <h4 className="font-black text-gray-900 text-sm">{user.name}</h4>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{user.email}</p>
                                    </div>
                                </div>
                                <div className="text-right flex items-center gap-3">
                                    <div className="hidden sm:block">
                                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{user.wallet?.balance || 0} PTS</p>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                        <History size={14} />
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Create User Modal */}
                <AnimatePresence>
                    {formOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFormOpen(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-[40px] w-full max-w-sm p-8 relative shadow-2xl">
                                <h2 className="text-xl font-black text-gray-900 uppercase italic mb-6">New User Account</h2>
                                <form onSubmit={handleCreateUser} className="space-y-4">
                                    <input type="text" placeholder="Full Name" required className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                    <input type="email" placeholder="Email Address" required className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                    <input type="password" placeholder="Password" required className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                                    <button className="w-full bg-indigo-600 text-white rounded-[24px] py-4 font-black uppercase tracking-widest shadow-xl shadow-indigo-100">Create Account</button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Profile Details Modal */}
                <AnimatePresence>
                    {modalOpen && selectedUser && (
                        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="bg-white rounded-t-[40px] sm:rounded-[40px] w-full max-w-lg max-h-[90vh] overflow-hidden relative shadow-2xl flex flex-col">
                                <header className="p-8 bg-indigo-600 text-white relative">
                                    <button onClick={() => setModalOpen(false)} className="absolute top-6 right-6 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md">
                                        <X size={20} />
                                    </button>
                                    <div className="flex gap-6 items-center">
                                        <div className="w-20 h-20 bg-white/20 rounded-[28px] flex items-center justify-center backdrop-blur-md relative">
                                            <Globe size={32} />
                                            <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-indigo-600 ${selectedUser.is_blocked ? 'bg-red-500' : 'bg-green-500'}`} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black italic uppercase tracking-tighter leading-none mb-1">{selectedUser.name}</h2>
                                            <p className="text-xs font-bold text-white/60 tracking-widest uppercase">{selectedUser.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-8">
                                        {['profile', 'activity', 'security'].map(tab => (
                                            <button
                                                key={tab}
                                                onClick={() => setActiveTab(tab)}
                                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-indigo-600' : 'bg-white/10 text-white'}`}
                                            >
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                </header>

                                <div className="flex-1 overflow-y-auto p-8">
                                    {activeTab === 'profile' && (
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100">
                                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Available Balance</p>
                                                    <p className="text-xl font-black text-indigo-600 tracking-tighter">{selectedUser.wallet?.balance || 0} <span className="text-[10px]">PTS</span></p>
                                                </div>
                                                <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100">
                                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Earned</p>
                                                    <p className="text-xl font-black text-green-600 tracking-tighter">{selectedUser.wallet?.total_earned || 0} <span className="text-[10px]">PTS</span></p>
                                                </div>
                                            </div>
                                            <div className="space-y-4">
                                                <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest ml-1">Recent Ledger Entries</h4>
                                                {selectedUser.wallet_transactions?.map(txn => (
                                                    <div key={txn.id} className="flex justify-between items-center bg-gray-50/50 p-3 rounded-2xl">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${txn.type === 'credit' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                                <Wallet size={14} />
                                                            </div>
                                                            <p className="text-[10px] font-bold text-gray-700">{txn.description}</p>
                                                        </div>
                                                        <p className={`text-xs font-black ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>{txn.type === 'credit' ? '+' : '-'}{Math.floor(txn.amount)}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'security' && (
                                        <div className="space-y-6">
                                            <div className="space-y-4">
                                                <div className="flex gap-4 p-4 bg-gray-50 rounded-3xl">
                                                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-gray-400"><Globe size={18} /></div>
                                                    <div>
                                                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Last IP Address</p>
                                                        <p className="text-sm font-bold text-gray-900">{selectedUser.last_ip || 'N/A'}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-4 p-4 bg-gray-50 rounded-3xl">
                                                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-gray-400"><Clock size={18} /></div>
                                                    <div>
                                                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Last Login Time</p>
                                                        <p className="text-sm font-bold text-gray-900">{selectedUser.last_login_at ? new Date(selectedUser.last_login_at).toLocaleString() : 'N/A'}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-4 p-4 bg-gray-50 rounded-3xl">
                                                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-gray-400"><Smartphone size={18} /></div>
                                                    <div>
                                                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Device Information</p>
                                                        <p className="text-xs font-bold text-gray-900 line-clamp-2">{selectedUser.device_info || 'N/A'}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => toggleBlock(selectedUser)}
                                                className={`w-full py-4 rounded-[24px] font-black uppercase tracking-widest transition-colors ${selectedUser.is_blocked ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                                            >
                                                {selectedUser.is_blocked ? 'Unblock Access' : 'Suspend Account'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </MobileLayout>
    );
}
