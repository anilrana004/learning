'use client';
// ============================================
// API Documentation Page
// Interactive API explorer showing all endpoints
// ============================================

import { useState, useEffect } from 'react';
import { Server, ChevronDown, ChevronRight, Play, Copy, Check, Globe } from 'lucide-react';
import RevealableSection from '@/components/code-reveal/RevealableSection';
import api from '@/lib/api';

const METHOD_COLORS = {
    GET: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    POST: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    PUT: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    DELETE: 'bg-red-500/10 text-red-400 border-red-500/20',
};

const API_ENDPOINTS = [
    {
        group: 'Authentication',
        endpoints: [
            { method: 'POST', path: '/api/auth/register', desc: 'Register new user', body: '{ "name": "John", "email": "john@mail.com", "password": "Admin123!" }' },
            { method: 'POST', path: '/api/auth/login', desc: 'Login user', body: '{ "email": "john@mail.com", "password": "Admin123!" }' },
            { method: 'POST', path: '/api/auth/refresh', desc: 'Refresh access token', body: '{ "refreshToken": "..." }' },
            { method: 'GET', path: '/api/auth/me', desc: 'Get current user profile', auth: true },
            { method: 'POST', path: '/api/auth/logout', desc: 'Logout user', auth: true },
        ]
    },
    {
        group: 'Articles',
        endpoints: [
            { method: 'GET', path: '/api/articles', desc: 'List articles (paginated)', query: '?page=1&limit=10&category=beginner' },
            { method: 'GET', path: '/api/articles/:slug', desc: 'Get article by slug' },
            { method: 'POST', path: '/api/articles', desc: 'Create article', auth: true, body: '{ "title": "My Article", "content": "...", "category": "beginner" }' },
            { method: 'PUT', path: '/api/articles/:id', desc: 'Update article', auth: true },
            { method: 'DELETE', path: '/api/articles/:id', desc: 'Delete article', auth: true },
        ]
    },
    {
        group: 'Users (Admin)',
        endpoints: [
            { method: 'GET', path: '/api/users', desc: 'List all users', auth: true, admin: true },
            { method: 'GET', path: '/api/users/:id', desc: 'Get user by ID', auth: true, admin: true },
            { method: 'PUT', path: '/api/users/:id', desc: 'Update user', auth: true, admin: true },
            { method: 'DELETE', path: '/api/users/:id', desc: 'Delete user', auth: true, admin: true },
        ]
    },
    {
        group: 'Payments',
        endpoints: [
            { method: 'POST', path: '/api/payments/create-session', desc: 'Create Stripe checkout', auth: true },
            { method: 'POST', path: '/api/payments/webhook', desc: 'Stripe webhook handler' },
            { method: 'GET', path: '/api/payments/orders', desc: 'Get user orders', auth: true },
        ]
    },
    {
        group: 'Code Reveal',
        endpoints: [
            { method: 'GET', path: '/api/code-reveal', desc: 'List all components' },
            { method: 'GET', path: '/api/code-reveal/registry', desc: 'Full code registry' },
            { method: 'GET', path: '/api/code-reveal/:componentId', desc: 'Get component code + metadata' },
        ]
    },
];

export default function ApiDocsPage() {
    const [expandedGroup, setExpandedGroup] = useState('Authentication');
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const tryEndpoint = async (endpoint) => {
        setLoading(true);
        setResponse(null);

        try {
            const { data } = await api({
                method: endpoint.method.toLowerCase(),
                url: endpoint.path.replace(':slug', 'test').replace(':id', '000000000000'),
                ...(endpoint.body && endpoint.method !== 'GET' ? { data: JSON.parse(endpoint.body) } : {}),
            });
            setResponse({ status: 200, data });
        } catch (err) {
            setResponse({
                status: err.response?.status || 500,
                data: err.response?.data || { message: 'Server not running. Start with: cd server && npm run dev' },
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-10 space-y-2">
                <h1 className="text-3xl font-black flex items-center gap-3">
                    <Server size={28} className="text-indigo-400" />
                    API Documentation
                </h1>
                <p className="text-white/30 text-sm">Interactive endpoints with try-it-out functionality</p>
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest font-mono">
                    Base URL: http://localhost:5000/api
                </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Endpoints List */}
                <div className="lg:col-span-2 space-y-4">
                    {API_ENDPOINTS.map(group => (
                        <div key={group.group} className="bg-white/[0.03] border border-white/5 rounded-2xl overflow-hidden">
                            <button
                                onClick={() => setExpandedGroup(expandedGroup === group.group ? null : group.group)}
                                className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                            >
                                <span className="font-black text-sm uppercase tracking-wider">{group.group}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-white/20 font-bold">{group.endpoints.length} endpoints</span>
                                    <ChevronDown size={16} className={`text-white/20 transition-transform ${expandedGroup === group.group ? 'rotate-180' : ''}`} />
                                </div>
                            </button>

                            {expandedGroup === group.group && (
                                <div className="border-t border-white/5 divide-y divide-white/5">
                                    {group.endpoints.map((ep, i) => (
                                        <div key={i} className="px-6 py-4 hover:bg-white/[0.02] transition-colors">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-3">
                                                    <span className={`text-[10px] font-black px-2 py-1 rounded-md border ${METHOD_COLORS[ep.method]}`}>
                                                        {ep.method}
                                                    </span>
                                                    <code className="text-sm font-mono text-white/60">{ep.path}</code>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {ep.auth && (
                                                        <span className="text-[8px] font-black uppercase tracking-widest text-amber-400/60 bg-amber-500/5 px-2 py-0.5 rounded">
                                                            Auth
                                                        </span>
                                                    )}
                                                    {ep.admin && (
                                                        <span className="text-[8px] font-black uppercase tracking-widest text-red-400/60 bg-red-500/5 px-2 py-0.5 rounded">
                                                            Admin
                                                        </span>
                                                    )}
                                                    <button
                                                        onClick={() => tryEndpoint(ep)}
                                                        className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-indigo-400 hover:text-indigo-300 transition-colors"
                                                    >
                                                        <Play size={10} /> Try
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="text-xs text-white/30">{ep.desc}</p>
                                            {ep.body && (
                                                <pre className="mt-2 text-[11px] font-mono text-white/20 bg-white/[0.02] rounded-lg p-2 overflow-x-auto">
                                                    {ep.body}
                                                </pre>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Response Panel */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-white/[0.03] border border-white/5 rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                            <h3 className="font-black text-xs uppercase tracking-widest">Response</h3>
                            {response && (
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded ${response.status < 300 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                                    }`}>
                                    {response.status}
                                </span>
                            )}
                        </div>
                        <div className="p-4 max-h-[60vh] overflow-y-auto">
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : response ? (
                                <pre className="code-block text-[11px] text-slate-300 whitespace-pre-wrap">
                                    {JSON.stringify(response.data, null, 2)}
                                </pre>
                            ) : (
                                <p className="text-center text-white/20 text-sm py-12">
                                    Click &quot;Try&quot; on any endpoint to see the response
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
