'use client';
// ============================================
// Payments Page
// COMPONENT ID: payment-checkout
// ============================================

import { useState } from 'react';
import { CreditCard, ShieldCheck, Zap, CheckCircle2, ArrowRight, Lock } from 'lucide-react';
import RevealableSection from '@/components/code-reveal/RevealableSection';
import useStore from '@/lib/store';

const PLANS = [
    {
        name: 'Starter',
        price: 0,
        period: 'free',
        features: ['5 Learning Modules', 'Code Reveal (Basic)', 'Community Support'],
        cta: 'Current Plan',
        popular: false,
    },
    {
        name: 'Pro',
        price: 29,
        period: '/month',
        features: ['All Learning Modules', 'Code Reveal (Full)', 'Data Flow Viz', 'Error Simulator', 'Priority Support'],
        cta: 'Upgrade to Pro',
        popular: true,
    },
    {
        name: 'Enterprise',
        price: 99,
        period: '/month',
        features: ['Everything in Pro', 'Team Access (10 seats)', 'Custom Modules', 'White Label', 'Dedicated Support'],
        cta: 'Contact Sales',
        popular: false,
    },
];

export default function PaymentsPage() {
    const { addToast } = useStore();
    const [processing, setProcessing] = useState(null);

    const handleCheckout = async (plan) => {
        if (plan.price === 0) return;
        setProcessing(plan.name);

        // Simulate checkout
        setTimeout(() => {
            addToast('Stripe checkout would open here. Configure STRIPE_SECRET_KEY to enable.', 'info');
            setProcessing(null);
        }, 1500);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-16 space-y-4">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight uppercase">
                    Choose Your <span className="gradient-text">Plan</span>
                </h1>
                <p className="text-white/40 text-lg max-w-xl mx-auto">
                    Unlock the full learning engine with Pro access
                </p>
            </div>

            <RevealableSection componentId="payment-checkout" label="Stripe Payment">
                <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto stagger-children">
                    {PLANS.map((plan, i) => (
                        <div
                            key={i}
                            className={`relative bg-white/[0.03] border rounded-3xl p-8 transition-all animate-slide-up ${plan.popular
                                    ? 'border-indigo-500/50 shadow-xl shadow-indigo-500/5 scale-[1.02]'
                                    : 'border-white/5 hover:border-white/10'
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest px-4 py-1 rounded-full">
                                    Most Popular
                                </div>
                            )}

                            <h3 className="font-black text-lg mb-1">{plan.name}</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-black">${plan.price}</span>
                                <span className="text-white/30 text-sm">{plan.period}</span>
                            </div>

                            <div className="space-y-3 mb-8">
                                {plan.features.map((f, j) => (
                                    <div key={j} className="flex items-center gap-3 text-sm text-white/50">
                                        <CheckCircle2 size={14} className={plan.popular ? 'text-indigo-400' : 'text-white/20'} />
                                        {f}
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => handleCheckout(plan)}
                                disabled={processing === plan.name || plan.price === 0}
                                className={`w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${plan.popular
                                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                                        : plan.price === 0
                                            ? 'bg-white/5 text-white/30 cursor-default'
                                            : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/10'
                                    }`}
                            >
                                {processing === plan.name ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        {plan.cta}
                                        {plan.price > 0 && <ArrowRight size={14} />}
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            </RevealableSection>

            {/* Security Badge */}
            <div className="flex items-center justify-center gap-6 mt-12 text-white/20 text-[10px] font-bold uppercase tracking-widest">
                <span className="flex items-center gap-2"><Lock size={12} /> SSL Encrypted</span>
                <span className="flex items-center gap-2"><ShieldCheck size={12} /> PCI Compliant</span>
                <span className="flex items-center gap-2"><CreditCard size={12} /> Stripe Powered</span>
            </div>
        </div>
    );
}
