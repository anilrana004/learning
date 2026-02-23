'use client';
// Client-side providers wrapper (Navbar, Footer, CodeRevealPanel, Toasts)

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CodeRevealPanel from '@/components/code-reveal/CodeRevealPanel';
import useStore from '@/lib/store';

export default function ClientProviders({ children }) {
    const { toasts } = useStore();

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CodeRevealPanel />

            {/* Toast Container */}
            <div className="fixed bottom-6 right-6 z-[300] space-y-2">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`animate-slide-up px-5 py-3 rounded-xl text-sm font-bold shadow-2xl border ${toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' :
                                toast.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-300' :
                                    'bg-indigo-500/10 border-indigo-500/20 text-indigo-300'
                            }`}
                    >
                        {toast.message}
                    </div>
                ))}
            </div>
        </div>
    );
}
