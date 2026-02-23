'use client';
// ============================================
// Admin Panel
// Requires admin role
// ============================================

import { useState } from 'react';
import { Shield, Users, FileText, BarChart3, Activity, Search, Edit, Trash2, ChevronDown } from 'lucide-react';
import RevealableSection from '@/components/code-reveal/RevealableSection';
import useStore from '@/lib/store';

export default function AdminPage() {
    const { user } = useStore();
    const [activeTab, setActiveTab] = useState('users');

    const mockUsers = [
        { name: 'John Doe', email: 'john@mail.com', role: 'admin', status: 'active', joined: '2024-01-15' },
        { name: 'Jane Smith', email: 'jane@mail.com', role: 'user', status: 'active', joined: '2024-02-20' },
        { name: 'Bob Wilson', email: 'bob@mail.com', role: 'moderator', status: 'active', joined: '2024-03-10' },
        { name: 'Alice Brown', email: 'alice@mail.com', role: 'user', status: 'inactive', joined: '2024-04-05' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-10 flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400">
                    <Shield size={20} />
                </div>
                <div>
                    <h1 className="text-2xl font-black">Admin Panel</h1>
                    <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Role: {user?.role || 'admin'} • Protected Route</p>
                </div>
            </div>

            {/* Admin Tabs */}
            <div className="flex gap-2 mb-8">
                {[
                    { id: 'users', label: 'Users', icon: <Users size={14} /> },
                    { id: 'articles', label: 'Articles', icon: <FileText size={14} /> },
                    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={14} /> },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeTab === tab.id
                                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                                : 'text-white/30 hover:text-white/50 bg-white/[0.02]'
                            }`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'users' && (
                <RevealableSection componentId="dashboard-main" label="Admin User Management">
                    <div className="bg-white/[0.03] border border-white/5 rounded-2xl overflow-hidden">
                        {/* Search */}
                        <div className="px-6 py-4 border-b border-white/5 flex items-center gap-4">
                            <div className="relative flex-1 max-w-sm">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                                <input
                                    placeholder="Search users..."
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder:text-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                />
                            </div>
                            <select className="bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-xs text-white/50 focus:outline-none">
                                <option>All Roles</option>
                                <option>Admin</option>
                                <option>Moderator</option>
                                <option>User</option>
                            </select>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="text-left px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white/30">User</th>
                                        <th className="text-left px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white/30">Role</th>
                                        <th className="text-left px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white/30">Status</th>
                                        <th className="text-left px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white/30">Joined</th>
                                        <th className="text-right px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white/30">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {mockUsers.map((u, i) => (
                                        <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-xs font-bold">
                                                        {u.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-sm">{u.name}</div>
                                                        <div className="text-[11px] text-white/30">{u.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${u.role === 'admin' ? 'bg-amber-500/10 text-amber-400' :
                                                        u.role === 'moderator' ? 'bg-purple-500/10 text-purple-400' :
                                                            'bg-white/5 text-white/40'
                                                    }`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[9px] font-black uppercase tracking-widest ${u.status === 'active' ? 'text-emerald-400' : 'text-white/20'
                                                    }`}>
                                                    {u.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-white/30">{u.joined}</td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button className="p-2 rounded-lg hover:bg-white/5 text-white/20 hover:text-indigo-400 transition-all">
                                                        <Edit size={14} />
                                                    </button>
                                                    <button className="p-2 rounded-lg hover:bg-white/5 text-white/20 hover:text-red-400 transition-all">
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </RevealableSection>
            )}

            {activeTab === 'analytics' && (
                <div className="grid md:grid-cols-2 gap-6">
                    {[
                        { label: 'Total Revenue', value: '$12,459', change: '+23% vs last month' },
                        { label: 'Active Users', value: '2,847', change: '+12% vs last month' },
                        { label: 'Articles Published', value: '156', change: '+8 this week' },
                        { label: 'Avg Session Time', value: '4m 32s', change: '+15% vs last month' },
                    ].map((metric, i) => (
                        <div key={i} className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
                            <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">{metric.label}</div>
                            <div className="text-3xl font-black mb-1">{metric.value}</div>
                            <div className="text-xs text-emerald-400">{metric.change}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
