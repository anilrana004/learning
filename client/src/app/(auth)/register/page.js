'use client';
// ============================================
// Register Page
// COMPONENT ID: auth-register-page
// ============================================

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, UserPlus, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import RevealableSection from '@/components/code-reveal/RevealableSection';
import useStore from '@/lib/store';
import api from '@/lib/api';

export default function RegisterPage() {
    const router = useRouter();
    const { setUser, addToast } = useStore();
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const passwordStrength = () => {
        const p = form.password;
        let score = 0;
        if (p.length >= 8) score++;
        if (/[A-Z]/.test(p)) score++;
        if (/[0-9]/.test(p)) score++;
        if (/[^A-Za-z0-9]/.test(p)) score++;
        return score;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { data } = await api.post('/auth/register', form);
            localStorage.setItem('refreshToken', data.data.refreshToken);
            setUser(data.data.user, data.data.accessToken);
            addToast('Account created! 🎉', 'success');
            router.push('/dashboard');
        } catch (err) {
            const message = err.response?.data?.message || 'Registration failed.';
            const details = err.response?.data?.details;
            setError(details ? details.map(d => d.message).join(', ') : message);
            addToast(message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const strength = passwordStrength();
    const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-emerald-500'];
    const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];

    return (
        <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-16">
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-purple-600/5 rounded-full blur-[150px]" />
            </div>

            <RevealableSection componentId="auth-register-page" label="Registration Flow" className="w-full max-w-md relative z-10">
                <div className="bg-white/[0.03] border border-white/5 rounded-3xl p-8 sm:p-10 shadow-2xl">
                    <div className="text-center mb-8">
                        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <UserPlus size={24} className="text-emerald-400" />
                        </div>
                        <h1 className="text-2xl font-black">Create Account</h1>
                        <p className="text-sm text-white/30 mt-1">Start your full-stack journey</p>
                    </div>

                    {error && (
                        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 mb-6 flex items-start gap-3 animate-slide-up">
                            <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
                            <p className="text-sm text-red-300">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Full Name</label>
                            <div className="relative">
                                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    placeholder="John Doe"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Email Address</label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Password</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    placeholder="••••••••"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder:text-white/15 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>

                            {/* Password Strength */}
                            {form.password && (
                                <div className="space-y-2 animate-fade-in">
                                    <div className="flex gap-1">
                                        {[0, 1, 2, 3].map(i => (
                                            <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < strength ? strengthColors[strength - 1] : 'bg-white/5'}`} />
                                        ))}
                                    </div>
                                    <div className="flex justify-between text-[10px]">
                                        <span className={`font-bold ${strength >= 3 ? 'text-emerald-400' : 'text-white/30'}`}>
                                            {strength > 0 ? strengthLabels[strength - 1] : 'Too weak'}
                                        </span>
                                        <div className="flex gap-3 text-white/20">
                                            <span className={form.password.length >= 8 ? 'text-emerald-400' : ''}>8+ chars</span>
                                            <span className={/[A-Z]/.test(form.password) ? 'text-emerald-400' : ''}>A-Z</span>
                                            <span className={/[0-9]/.test(form.password) ? 'text-emerald-400' : ''}>0-9</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || strength < 2}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>Create Account <ArrowRight size={16} /></>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-white/30">
                            Already have an account?{' '}
                            <Link href="/login" className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </RevealableSection>
        </div>
    );
}
