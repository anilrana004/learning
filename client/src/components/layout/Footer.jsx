'use client';
// ============================================
// Footer Component
// ============================================

import { Activity, Globe, HardDrive, CheckCircle2, Github } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="border-t border-white/5 glass px-6 py-3">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
                <div className="flex items-center gap-6 text-white/30">
                    <span className="flex items-center gap-1.5 text-indigo-400">
                        <Globe size={11} /> NexusCore Platform
                    </span>
                    <span className="flex items-center gap-1.5">
                        <HardDrive size={11} /> v1.0.0
                    </span>
                </div>
                <div className="flex items-center gap-6">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                        <Activity size={11} /> Systems Online
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 size={11} /> All Checks Passing
                    </span>
                </div>
            </div>
        </footer>
    );
}
