'use client';
// ============================================
// Login Page
// COMPONENT ID: auth-login-page
// DATA FLOW: Form → POST /api/auth/login → JWT tokens → Zustand store → redirect
// ============================================

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, LogIn, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import RevealableSection from '@/components/code-reveal/RevealableSection';
import useStore from '@/lib/store';
import api from '@/lib/api';

export default function LoginPage() {
    const router = useRouter();
    const { setUser, addToast } = useStore();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { data } = await api.post('/auth/login', form);

            // Store tokens
            localStorage.setItem('refreshToken', data.data.refreshToken);
            setUser(data.data.user, data.data.accessToken);

            addToast('Welcome back! 🎉', 'success');
            router.push('/dashboard');
        } catch (err) {
            const message = err.response?.data?.message || 'Login failed. Please try again.';
            setError(message);
            addToast(message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-16">
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-indigo-600/5 rounded-full blur-[150px]" />
            </div>

            <RevealableSection componentId="auth-login-page" label="Login System" className="w-full max-w-md relative z-10">
                <div className="bg-white/[0.03] border border-white/5 rounded-3xl p-8 sm:p-10 shadow-2xl">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <LogIn size={24} className="text-indigo-400" />
                        </div>
                        <h1 className="text-2xl font-black">Welcome Back</h1>
                        <p className="text-sm text-white/30 mt-1">Sign in to your account</p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 mb-6 flex items-start gap-3 animate-slide-up">
                            <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
                            <p className="text-sm text-red-300">{error}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/30 transition-all"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40">
                                Password
                            </label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    placeholder="••••••••"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder:text-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/30 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={16} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <p className="text-sm text-white/30">
                            Don&apos;t have an account?{' '}
                            <Link href="/register" className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">
                                Create one
                            </Link>
                        </p>
                    </div>

                    {/* Demo Credentials */}
                    <div className="mt-6 bg-white/[0.02] border border-white/5 rounded-xl p-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2">Demo Credentials</p>
                        <p className="text-xs text-white/40 font-mono">admin@nexuscore.dev / Admin123!</p>
                    </div>
                </div>
            </RevealableSection>
        </div>
    );
}
