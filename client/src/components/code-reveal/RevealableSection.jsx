'use client';
// ============================================
// RevealableSection Component
// WHY: Wraps any UI section to make it "revealable" — when Dev Mode is on,
//      clicking this section shows its source code in the Code Reveal Panel.
// This is the glue between the app and the learning engine.
// ============================================

import { useCallback } from 'react';
import { Code2 } from 'lucide-react';
import useStore from '@/lib/store';
import api from '@/lib/api';

export default function RevealableSection({ componentId, children, className = '', label = '' }) {
    const { devMode, openCodeReveal, setComponentData } = useStore();

    const handleReveal = useCallback(async (e) => {
        if (!devMode) return;
        e.stopPropagation();

        openCodeReveal(componentId);

        try {
            const { data } = await api.get(`/code-reveal/${componentId}`);
            setComponentData(data.data);
        } catch (err) {
            // Fallback: show what we know client-side
            setComponentData({
                title: componentId,
                category: 'unknown',
                error: 'Could not fetch from server. Is the backend running?',
                fallback: true,
            });
        }
    }, [devMode, componentId, openCodeReveal, setComponentData]);

    return (
        <div
            onClick={handleReveal}
            className={`relative group ${className} ${devMode
                    ? 'cursor-pointer ring-1 ring-indigo-500/20 hover:ring-indigo-500/60 rounded-xl transition-all'
                    : ''
                }`}
        >
            {/* Dev Mode Indicator */}
            {devMode && (
                <div className="absolute -top-2 -right-2 z-50 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-indigo-600 text-white text-[8px] font-black uppercase tracking-wider px-2 py-1 rounded-md shadow-lg shadow-indigo-500/30 flex items-center gap-1 whitespace-nowrap">
                        <Code2 size={10} />
                        {label || componentId}
                    </div>
                </div>
            )}

            {/* Dev Mode Overlay */}
            {devMode && (
                <div className="absolute inset-0 bg-indigo-500/5 rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10" />
            )}

            {children}
        </div>
    );
}
