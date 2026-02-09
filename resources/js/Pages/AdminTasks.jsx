import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { Plus, Trash2, Edit3, Save, X, Link as LinkIcon, Video, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function AdminTasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 0,
        status: true,
        links: [{ url: '', type: 'website', points: 10 }]
    });

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = () => {
        const token = localStorage.getItem('auth_token');
        axios.get('/api/admin/tasks', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setTasks(res.data);
            setLoading(false);
        }).catch(err => console.error(err));
    };

    const handleOpenModal = (task = null) => {
        if (task) {
            setEditingTask(task);
            setFormData({
                title: task.title,
                description: task.description || '',
                priority: task.priority || 0,
                status: !!task.status,
                links: task.links.map(l => ({ id: l.id, url: l.url, type: l.type, points: l.points }))
            });
        } else {
            setEditingTask(null);
            setFormData({
                title: '',
                description: '',
                priority: 0,
                status: true,
                links: [{ url: '', type: 'website', points: 10 }]
            });
        }
        setModalOpen(true);
    };

    const handleAddLink = () => {
        setFormData({
            ...formData,
            links: [...formData.links, { url: '', type: 'website', points: 10 }]
        });
    };

    const handleRemoveLink = (index) => {
        const newLinks = [...formData.links];
        newLinks.splice(index, 1);
        setFormData({ ...formData, links: newLinks });
    };

    const handleLinkChange = (index, field, value) => {
        const newLinks = [...formData.links];
        newLinks[index][field] = value;
        setFormData({ ...formData, links: newLinks });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        try {
            if (editingTask) {
                await axios.put(`/api/admin/tasks/${editingTask.id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/admin/tasks', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setModalOpen(false);
            fetchTasks();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving task');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Permanent delete?')) return;
        const token = localStorage.getItem('auth_token');
        await axios.delete(`/api/admin/tasks/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        fetchTasks();
    };

    return (
        <MobileLayout showNav={false}>
            <div className="p-6 pb-24 min-h-screen bg-gray-50">
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <a href="/admin" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                            <AlertCircle size={20} className="text-gray-400" />
                        </a>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Mission Control</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{tasks.length} Active Modules</p>
                        </div>
                    </div>
                    <button
                        onClick={() => handleOpenModal()}
                        className="w-14 h-14 bg-indigo-600 text-white rounded-[22px] flex items-center justify-center shadow-lg shadow-indigo-100 active:scale-90 transition-transform"
                    >
                        <Plus size={24} />
                    </button>
                </header>

                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-20 text-gray-400 font-bold uppercase tracking-widest text-xs">Syncing Missions...</div>
                    ) : (
                        tasks.map((task, idx) => (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={task.id}
                                className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group"
                            >
                                <div className="absolute top-0 right-0 p-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleOpenModal(task)} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Edit3 size={16} /></button>
                                    <button onClick={() => handleDelete(task.id)} className="p-2 bg-red-50 text-red-600 rounded-xl"><Trash2 size={16} /></button>
                                </div>

                                <div className="mb-4">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-black text-gray-900 uppercase tracking-tight">{task.title}</h3>
                                        <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase ${task.status ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                            {task.status ? 'Active' : 'Offline'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium line-clamp-2">{task.description}</p>
                                </div>

                                <div className="space-y-2">
                                    {task.links?.map(link => (
                                        <div key={link.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100/50">
                                            <div className="flex items-center gap-3">
                                                {link.type === 'video' ? <Video size={16} className="text-red-500" /> : <LinkIcon size={16} className="text-indigo-500" />}
                                                <span className="text-[10px] font-bold text-gray-600 truncate max-w-[150px]">{link.url}</span>
                                            </div>
                                            <div className="bg-white px-2 py-1 rounded-lg shadow-sm border border-gray-100">
                                                <span className="text-[10px] font-black text-indigo-600">{link.points} PTS</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* CRUD Modal */}
                <AnimatePresence>
                    {modalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setModalOpen(false)}
                                className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                                className="bg-white rounded-[40px] w-full max-w-lg max-h-[90vh] overflow-hidden relative shadow-2xl flex flex-col"
                            >
                                <header className="p-8 border-b border-gray-100 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-black text-gray-900 uppercase italic tracking-tighter">
                                            {editingTask ? 'Edit Mission' : 'New Mission'}
                                        </h2>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Configure Objectives</p>
                                    </div>
                                    <button onClick={() => setModalOpen(false)} className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                                        <X size={20} className="text-gray-400" />
                                    </button>
                                </header>

                                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Mission Title</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold text-gray-900 placeholder:text-gray-300 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                                                placeholder="e.g. YouTube Surfing Beta"
                                                value={formData.title}
                                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Briefing</label>
                                            <textarea
                                                className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold text-gray-900 placeholder:text-gray-300 focus:ring-2 focus:ring-indigo-600/20 transition-all min-h-[100px]"
                                                placeholder="What should users do?"
                                                value={formData.description}
                                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Priority</label>
                                                <input
                                                    type="number"
                                                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-indigo-600/20"
                                                    value={formData.priority}
                                                    onChange={e => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                                                />
                                            </div>
                                            <div className="flex flex-col justify-end pb-1 px-1">
                                                <label className="flex items-center gap-3 cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        className="hidden"
                                                        checked={formData.status}
                                                        onChange={e => setFormData({ ...formData, status: e.target.checked })}
                                                    />
                                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${formData.status ? 'bg-indigo-600' : 'bg-gray-200'}`}>
                                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.status ? 'left-7' : 'left-1'}`} />
                                                    </div>
                                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Target Links</label>
                                            <button
                                                type="button"
                                                onClick={handleAddLink}
                                                className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1 hover:underline"
                                            >
                                                <Plus size={12} /> Add Objective
                                            </button>
                                        </div>

                                        {formData.links.map((link, index) => (
                                            <div key={index} className="p-5 bg-gray-50 rounded-[28px] space-y-4 border border-gray-100 relative group/link">
                                                {formData.links.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveLink(index)}
                                                        className="absolute -top-2 -right-2 w-8 h-8 bg-white text-red-500 rounded-full shadow-md border border-gray-100 flex items-center justify-center opacity-0 group-hover/link:opacity-100 transition-opacity"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                                <div className="grid grid-cols-2 gap-3">
                                                    <select
                                                        className="bg-white border-none rounded-xl p-3 text-xs font-bold text-gray-900 shadow-sm"
                                                        value={link.type}
                                                        onChange={e => handleLinkChange(index, 'type', e.target.value)}
                                                    >
                                                        <option value="website">Website</option>
                                                        <option value="video">Video</option>
                                                    </select>
                                                    <input
                                                        type="number"
                                                        placeholder="Points"
                                                        className="bg-white border-none rounded-xl p-3 text-xs font-bold text-gray-900 shadow-sm"
                                                        value={link.points}
                                                        onChange={e => handleLinkChange(index, 'points', parseInt(e.target.value))}
                                                    />
                                                </div>
                                                <input
                                                    type="url"
                                                    required
                                                    placeholder="https://..."
                                                    className="w-full bg-white border-none rounded-xl p-3 text-xs font-bold text-gray-900 shadow-sm"
                                                    value={link.url}
                                                    onChange={e => handleLinkChange(index, 'url', e.target.value)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </form>

                                <footer className="p-8 border-t border-gray-100">
                                    <button
                                        onClick={handleSubmit}
                                        className="w-full bg-indigo-600 text-white rounded-[24px] py-4 font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Save size={20} />
                                        Deploy Mission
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
