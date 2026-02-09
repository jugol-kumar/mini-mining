import React, { useState, useEffect } from 'react';
import MobileLayout from '../Layouts/MobileLayout';
import { Save, DollarSign, ArrowLeft, Loader2, Settings as SettingsIcon, Shield } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function AdminSettings() {
    const [settings, setSettings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = () => {
        const token = localStorage.getItem('auth_token');
        axios.get('/api/admin/settings', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setSettings(res.data);
            setLoading(false);
        }).catch(err => console.error(err));
    };

    const handleValueChange = (key, value) => {
        setSettings(settings.map(s => s.key === key ? { ...s, value } : s));
    };

    const handleSave = async () => {
        setSaving(true);
        const token = localStorage.getItem('auth_token');
        try {
            await axios.post('/api/admin/settings', { settings }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Settings updated successfully');
        } catch (err) {
            toast.error('Failed to update settings');
        } finally {
            setSaving(false);
        }
    };

    const groupedSettings = settings.reduce((acc, s) => {
        if (!acc[s.group]) acc[s.group] = [];
        acc[s.group].push(s);
        return acc;
    }, {});

    if (loading) return <div className="p-10 text-center uppercase tracking-widest font-black text-xs text-gray-400">Decrypting Config...</div>;

    const groupMeta = {
        general: { label: 'Financial Controls', icon: <DollarSign size={18} />, sub: 'Rates & Limits' },
        system: { label: 'Service Toggles', icon: <Shield size={18} />, sub: 'Maintenance & Access' },
    };

    return (
        <MobileLayout>
            <div className="p-6 pb-24 min-h-screen bg-gray-50">
                <header className="flex items-center justify-between mb-8 sticky top-0 bg-gray-50 py-4 z-10">
                    <div className="flex items-center gap-4">
                        <button onClick={() => window.history.back()} className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                            <ArrowLeft size={20} className="text-gray-900" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">System Core</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Global Parameters</p>
                        </div>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-indigo-600 text-white rounded-2xl px-6 py-3 font-black uppercase tracking-widest text-xs shadow-lg shadow-indigo-100 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                        Save
                    </button>
                </header>

                <div className="space-y-8">
                    {Object.keys(groupedSettings).map((group, gIdx) => (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: gIdx * 0.1 }}
                            key={group}
                            className="space-y-4"
                        >
                            <div className="flex items-center gap-3 ml-2">
                                <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                                    {groupMeta[group]?.icon || <Globe size={18} />}
                                </div>
                                <div>
                                    <h2 className="text-xs font-black text-gray-900 uppercase tracking-widest">{groupMeta[group]?.label || group}</h2>
                                    <p className="text-[8px] font-bold text-gray-400 uppercase">{groupMeta[group]?.sub || 'System settings'}</p>
                                </div>
                            </div>

                            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-50">
                                {groupedSettings[group].map(s => (
                                    <div key={s.key} className="p-6 flex items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{s.key.replace(/_/g, ' ')}</p>
                                            {group === 'system' ? (
                                                <div className="flex items-center gap-3">
                                                    <label className="flex items-center gap-3 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            className="hidden"
                                                            checked={s.value === '1'}
                                                            onChange={e => handleValueChange(s.key, e.target.checked ? '1' : '0')}
                                                        />
                                                        <div className={`w-10 h-5 rounded-full relative transition-colors ${s.value === '1' ? 'bg-indigo-600' : 'bg-gray-200'}`}>
                                                            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${s.value === '1' ? 'left-5' : 'left-1'}`} />
                                                        </div>
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase">{s.value === '1' ? 'Enabled' : 'Disabled'}</span>
                                                    </label>
                                                </div>
                                            ) : (
                                                <input
                                                    type="text"
                                                    className="w-full bg-gray-50 border-none rounded-xl p-3 text-sm font-black text-indigo-600 focus:ring-2 focus:ring-indigo-600/10 transition-all"
                                                    value={s.value || ''}
                                                    onChange={e => handleValueChange(s.key, e.target.value)}
                                                />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </MobileLayout>
    );
}
