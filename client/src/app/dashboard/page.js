'use client';
// ============================================
// Dashboard Page
// COMPONENT ID: dashboard-main
// ============================================

import { useState, useEffect } from 'react';
import {
    BarChart3, Users, FileText, CreditCard, Activity,
    Plus, Eye, Edit, Trash2, ChevronRight, TrendingUp
} from 'lucide-react';
import RevealableSection from '@/components/code-reveal/RevealableSection';
import useStore from '@/lib/store';

export default function DashboardPage() {
    const { user, isAuthenticated, devMode } = useStore();

    const stats = [
        { label: 'Total Users', value: '2,847', change: '+12%', icon: <Users size={18} />, color: '#6366f1' },
        { label: 'Articles', value: '156', change: '+8%', icon: <FileText size={18} />, color: '#10b981' },
        { label: 'Revenue', value: '$42.1k', change: '+23%', icon: <CreditCard size={18} />, color: '#f59e0b' },
        { label: 'Active Now', value: '342', change: '+5%', icon: <Activity size={18} />, color: '#8b5cf6' },
    ];

    const recentArticles = [
        { title: 'Getting Started with JWT Authentication', category: 'beginner', views: 1247, status: 'published' },
        { title: 'Building REST APIs with Express.js', category: 'intermediate', views: 892, status: 'published' },
        { title: 'Stripe Payment Integration Guide', category: 'advanced', views: 634, status: 'draft' },
        { title: 'Docker Deployment Best Practices', category: 'devops', views: 456, status: 'published' },
        { title: 'MongoDB Schema Design Patterns', category: 'intermediate', views: 723, status: 'published' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Header */}
            <div className="mb-10 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black">Dashboard</h1>
                    <p className="text-white/30 text-sm mt-1">
                        Welcome back{user?.name ? `, ${user.name}` : ''}
                    </p>
                </div>
                <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-500/20 transition-all">
                    <Plus size={16} /> New Article
                </button>
            </div>

            {/* Stats Grid */}
            <RevealableSection componentId="dashboard-main" label="Dashboard Stats">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 stagger-children">
                    {stats.map((stat, i) => (
                        <div key={i} className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all animate-slide-up group">
                            <div className="flex items-center justify-between mb-4">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                                    style={{ backgroundColor: stat.color + '15', color: stat.color }}
                                >
                                    {stat.icon}
                                </div>
                                <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                                    <TrendingUp size={12} /> {stat.change}
                                </span>
                            </div>
                            <div className="text-2xl font-black">{stat.value}</div>
                            <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest mt-1">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </RevealableSection>

            {/* Articles Table */}
            <RevealableSection componentId="crud-articles" label="Article CRUD">
                <div className="bg-white/[0.03] border border-white/5 rounded-2xl overflow-hidden">
                    <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                        <h2 className="font-black text-sm uppercase tracking-wider">Recent Articles</h2>
                        <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
                            {recentArticles.length} items
                        </span>
                    </div>

                    <div className="divide-y divide-white/5">
                        {recentArticles.map((article, i) => (
                            <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="font-bold text-sm truncate">{article.title}</h3>
                                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${article.status === 'published' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                                            }`}>
                                            {article.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-[10px] text-white/30 font-bold uppercase tracking-widest">
                                        <span>{article.category}</span>
                                        <span className="flex items-center gap-1"><Eye size={10} /> {article.views}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-2 rounded-lg hover:bg-white/5 text-white/30 hover:text-indigo-400 transition-all">
                                        <Edit size={14} />
                                    </button>
                                    <button className="p-2 rounded-lg hover:bg-white/5 text-white/30 hover:text-red-400 transition-all">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </RevealableSection>
        </div>
    );
}
