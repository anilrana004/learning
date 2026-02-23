// ============================================
// client/src/lib/store.js — Zustand Global State
// ============================================
// WHY: Lightweight state management without Redux boilerplate.
// Zustand is ~1KB and works with React's concurrent features.
// This store manages: auth state, dev mode, code reveal panel, and toasts.
// ============================================

import { create } from 'zustand';

const useStore = create((set, get) => ({
    // ── Auth State ──
    user: null,
    accessToken: typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null,
    isAuthenticated: false,
    isLoading: true,

    setUser: (user, accessToken) => {
        if (typeof window !== 'undefined' && accessToken) {
            localStorage.setItem('accessToken', accessToken);
        }
        set({ user, accessToken, isAuthenticated: !!user, isLoading: false });
    },

    clearUser: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
        }
        set({ user: null, accessToken: null, isAuthenticated: false });
    },

    // ── Dev Mode ──
    devMode: false,
    toggleDevMode: () => set(state => ({ devMode: !state.devMode })),

    // ── Code Reveal Panel ──
    codeRevealOpen: false,
    activeComponent: null,
    componentData: null,
    codeRevealLoading: false,

    openCodeReveal: (componentId) => {
        set({ codeRevealOpen: true, activeComponent: componentId, codeRevealLoading: true });
    },

    setComponentData: (data) => {
        set({ componentData: data, codeRevealLoading: false });
    },

    closeCodeReveal: () => {
        set({ codeRevealOpen: false, activeComponent: null, componentData: null });
    },

    // ── Active Code Tab ──
    activeCodeTab: 'frontend',
    setActiveCodeTab: (tab) => set({ activeCodeTab: tab }),

    // ── Data Flow Visualizer ──
    showDataFlow: false,
    toggleDataFlow: () => set(state => ({ showDataFlow: !state.showDataFlow })),

    // ── Error Simulation ──
    errorSimMode: false,
    toggleErrorSim: () => set(state => ({ errorSimMode: !state.errorSimMode })),

    // ── Toast Notifications ──
    toasts: [],
    addToast: (message, type = 'info') => {
        const id = Date.now() + Math.random();
        set(state => ({
            toasts: [...state.toasts, { id, message, type }]
        }));
        setTimeout(() => {
            set(state => ({
                toasts: state.toasts.filter(t => t.id !== id)
            }));
        }, 4000);
    },
}));

export default useStore;
