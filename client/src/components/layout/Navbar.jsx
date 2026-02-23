'use client';
// ============================================
// Navbar Component
// COMPONENT ID: nav-header
// WHY: Responsive navigation with auth state, dev mode toggle, and mobile menu
// ============================================

import { useState } from 'react';
import Link from 'next/link';
import {
    Cpu, Eye, EyeOff, Menu, X, ChevronRight,
    Layout, Code2, CreditCard, BookOpen, Shield,
    LogOut, User, Activity, Zap, Terminal, Bug
} from 'lucide-react';
import useStore from '@/lib/store';

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const {
        devMode, toggleDevMode,
        user, isAuthenticated, clearUser,
        errorSimMode, toggleErrorSim
    } = useStore();

    const navLinks = [
        { href: '/', label: 'Learn', icon: <BookOpen size={14} /> },
        { href: '/dashboard', label: 'Dashboard', icon: <Layout size={14} /> },
        { href: '/api-docs', label: 'API Docs', icon: <Code2 size={14} /> },
        { href: '/payments', label: 'Payments', icon: <CreditCard size={14} /> },
    ];

    return (
        <header className="sticky top-0 z-[100] glass border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
                            <Cpu size={22} />
                        </div>
                        <div className="leading-tight">
                            <h1 className="font-black text-lg tracking-tighter uppercase">
                                Nexus<span className="text-indigo-400">Core</span>
                            </h1>
                            <p className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">
                                Learning Platform
                            </p>
                        </div>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden lg:flex items-center gap-1">
                        {navLinks.map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-white/50 hover:text-white hover:bg-white/5 transition-all"
                            >
                                {link.icon}
                                {link.label}
                            </Link>
                        ))}
                        {isAuthenticated && user?.role === 'admin' && (
                            <Link
                                href="/admin"
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-amber-400/70 hover:text-amber-400 hover:bg-amber-500/5 transition-all"
                            >
                                <Shield size={14} />
                                Admin
                            </Link>
                        )}
                    </nav>

                    {/* Right Controls */}
                    <div className="flex items-center gap-2">
                        {/* Error Sim Toggle */}
                        <button
                            onClick={toggleErrorSim}
                            className={`hidden md:flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${errorSimMode
                                    ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                    : 'text-white/30 hover:text-white/50 hover:bg-white/5'
                                }`}
                            title="Error Simulation Mode"
                        >
                            <Bug size={14} />
                            {errorSimMode && <span>Errors ON</span>}
                        </button>

                        {/* Dev Mode Toggle */}
                        <button
                            onClick={toggleDevMode}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${devMode
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 animate-pulse-glow'
                                    : 'bg-white/5 text-white/60 hover:bg-white/10 border border-white/10'
                                }`}
                        >
                            {devMode ? <Eye size={16} /> : <EyeOff size={16} />}
                            <span className="hidden sm:inline">{devMode ? 'Engine ON' : 'Reveal'}</span>
                        </button>

                        {/* Auth Buttons */}
                        {isAuthenticated ? (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/dashboard"
                                    className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-xs font-bold"
                                >
                                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </Link>
                                <button
                                    onClick={clearUser}
                                    className="p-2 text-white/30 hover:text-red-400 transition-colors"
                                    title="Logout"
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white/5 text-white/70 hover:bg-white/10 border border-white/10 transition-all"
                            >
                                <User size={14} />
                                Sign In
                            </Link>
                        )}

                        {/* Mobile Menu */}
                        <button
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="lg:hidden p-2 text-white/50 hover:text-white"
                        >
                            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Dropdown */}
            {mobileOpen && (
                <div className="lg:hidden glass border-t border-white/5 animate-slide-up">
                    <div className="px-4 py-4 space-y-1">
                        {navLinks.map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-white/60 hover:text-white hover:bg-white/5 transition-all"
                            >
                                {link.icon}
                                {link.label}
                                <ChevronRight size={14} className="ml-auto opacity-30" />
                            </Link>
                        ))}
                        {!isAuthenticated && (
                            <Link
                                href="/login"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-indigo-400 bg-indigo-500/5 transition-all"
                            >
                                <User size={14} />
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
