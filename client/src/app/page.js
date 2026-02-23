'use client';
// ============================================
// Home Page — Learning Hub
// The main landing page showing learning modules, component gallery,
// and architecture overview. Each section is wrapped in RevealableSection.
// ============================================

import { useState } from 'react';
import Link from 'next/link';
import {
  Cpu, Zap, Code2, Server, Database, Shield, CreditCard,
  Globe, ArrowRight, ChevronRight, Layers, Eye, Terminal,
  BookOpen, Users, BarChart3, Activity, Lock, Play,
  ArrowRightLeft, FileCode, Bug, CheckCircle2, Star,
  Box, Layout, MousePointer2
} from 'lucide-react';
import RevealableSection from '@/components/code-reveal/RevealableSection';
import useStore from '@/lib/store';
import { LEARNING_MODULES, CODE_SECTIONS } from '@/lib/codeRegistry';

export default function HomePage() {
  const { devMode } = useStore();
  const [activeModule, setActiveModule] = useState('beginner');

  return (
    <div className="relative">
      {/* ═══════════════════════════════════════════
          HERO SECTION 
          ═══════════════════════════════════════════ */}
      <section className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-5 py-2 text-indigo-300 text-xs font-bold animate-fade-in">
              <Zap size={14} />
              <span className="uppercase tracking-widest">Full-Stack Learning Engine</span>
            </div>

            {/* Title */}
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black leading-[0.9] tracking-tighter animate-slide-up">
              Learn By <br />
              <span className="gradient-text">Revealing</span>
              <br />The Engine
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-white/40 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
              A real, deployable full-stack app that teaches how it was built.
              <br className="hidden sm:block" />
              <span className="text-white/60 font-semibold">Click any section → see its exact source code.</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link
                href="/login"
                className="group flex items-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all"
              >
                <Play size={18} />
                Start Building
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/api-docs"
                className="group flex items-center gap-3 bg-white/5 hover:bg-white/10 text-white/70 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider border border-white/10 transition-all"
              >
                <Terminal size={18} />
                API Explorer
              </Link>
            </div>

            {/* Dev Mode Hint */}
            {!devMode && (
              <p className="text-[11px] text-white/20 font-bold uppercase tracking-widest animate-fade-in" style={{ animationDelay: '0.4s' }}>
                Toggle <span className="text-indigo-400/50">Reveal Engine</span> in the navbar to inspect any section
              </p>
            )}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-4xl mx-auto stagger-children">
            {[
              { value: '12+', label: 'Modules', icon: <BookOpen size={16} /> },
              { value: '40+', label: 'Components', icon: <Layers size={16} /> },
              { value: '5', label: 'Learning Levels', icon: <BarChart3 size={16} /> },
              { value: 'Full', label: 'Stack Coverage', icon: <Code2 size={16} /> },
            ].map((stat, i) => (
              <div key={i} className="bg-white/[0.03] border border-white/5 rounded-2xl p-5 text-center animate-slide-up">
                <div className="text-indigo-400 mb-2 flex justify-center">{stat.icon}</div>
                <div className="text-2xl font-black">{stat.value}</div>
                <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          LEARNING MODULES SECTION
          ═══════════════════════════════════════════ */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight uppercase">
              Learning <span className="gradient-text">Modules</span>
            </h2>
            <p className="text-white/40 text-lg max-w-2xl mx-auto">
              Structured path from beginner to production-ready DevOps
            </p>
          </div>

          {/* Module Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {LEARNING_MODULES.map(mod => (
              <button
                key={mod.id}
                onClick={() => setActiveModule(mod.id)}
                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeModule === mod.id
                    ? 'text-white shadow-lg'
                    : 'text-white/30 hover:text-white/60 bg-white/[0.02]'
                  }`}
                style={activeModule === mod.id ? {
                  backgroundColor: mod.color + '20',
                  borderColor: mod.color + '40',
                  border: '1px solid',
                  boxShadow: `0 8px 30px ${mod.color}15`
                } : {}}
              >
                {mod.title}
              </button>
            ))}
          </div>

          {/* Active Module Content */}
          {LEARNING_MODULES.filter(m => m.id === activeModule).map(mod => (
            <div key={mod.id} className="animate-fade-in">
              <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                {/* Module Info */}
                <div className="space-y-6">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest mb-2" style={{ color: mod.color }}>
                      {mod.subtitle}
                    </div>
                    <h3 className="text-3xl font-black">{mod.title} Level</h3>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-white/30">Topics Covered</h4>
                    {mod.topics.map((topic, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-white/60">
                        <CheckCircle2 size={14} style={{ color: mod.color }} />
                        {topic}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Module Components */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-white/30">Interactive Components</h4>
                  {mod.components.length > 0 ? (
                    mod.components.map(compId => {
                      const comp = CODE_SECTIONS[compId];
                      return comp ? (
                        <RevealableSection key={compId} componentId={compId} label={comp.title}>
                          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-5 hover:border-indigo-500/30 hover:bg-white/[0.05] transition-all group cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="text-xl">{comp.icon}</span>
                                <div>
                                  <h5 className="font-bold text-sm">{comp.title}</h5>
                                  <p className="text-[11px] text-white/30">{comp.description}</p>
                                </div>
                              </div>
                              <ChevronRight size={16} className="text-white/20 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                            </div>
                          </div>
                        </RevealableSection>
                      ) : null;
                    })
                  ) : (
                    <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-2xl p-8 text-center">
                      <p className="text-white/20 text-sm">Coming in Phase 5</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          INTERACTIVE FEATURE CARDS
          ═══════════════════════════════════════════ */}
      <section className="py-24 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/5 rounded-full blur-[150px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight uppercase">
              Platform <span className="gradient-text">Features</span>
            </h2>
            <p className="text-white/40 text-lg max-w-2xl mx-auto">
              Every feature is revealable. Toggle Dev Mode to see the engine.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {[
              {
                title: 'Authentication',
                desc: 'JWT + bcrypt + refresh tokens + role-based access',
                icon: <Lock size={20} />,
                color: '#6366f1',
                href: '/login',
                componentId: 'auth-login-page',
              },
              {
                title: 'CRUD Operations',
                desc: 'Full Create/Read/Update/Delete with MongoDB + pagination',
                icon: <Database size={20} />,
                color: '#10b981',
                href: '/dashboard',
                componentId: 'crud-articles',
              },
              {
                title: 'Payment Integration',
                desc: 'Stripe checkout with webhook verification',
                icon: <CreditCard size={20} />,
                color: '#f59e0b',
                href: '/payments',
                componentId: 'payment-checkout',
              },
              {
                title: 'API Documentation',
                desc: 'Interactive API explorer with try-it-out',
                icon: <Terminal size={20} />,
                color: '#8b5cf6',
                href: '/api-docs',
                componentId: 'error-handler',
              },
              {
                title: 'Admin Panel',
                desc: 'User management + analytics + role guard',
                icon: <Shield size={20} />,
                color: '#ef4444',
                href: '/admin',
                componentId: 'dashboard-main',
              },
              {
                title: 'Code Reveal Engine',
                desc: 'Click anything → see its exact source code instantly',
                icon: <Eye size={20} />,
                color: '#06b6d4',
                href: '#',
                componentId: 'nav-header',
              },
            ].map((feature, i) => (
              <RevealableSection key={i} componentId={feature.componentId} label={feature.title}>
                <Link href={feature.href}>
                  <div className="group bg-white/[0.03] border border-white/5 rounded-3xl p-8 hover:border-white/10 hover:bg-white/[0.05] transition-all animate-slide-up h-full">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: feature.color + '15', color: feature.color }}
                    >
                      {feature.icon}
                    </div>
                    <h3 className="font-black text-lg mb-2">{feature.title}</h3>
                    <p className="text-sm text-white/40 leading-relaxed mb-4">{feature.desc}</p>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest group-hover:text-indigo-400 text-white/20 transition-colors">
                      Explore <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </RevealableSection>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          ARCHITECTURE OVERVIEW
          ═══════════════════════════════════════════ */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight uppercase">
              System <span className="gradient-text">Architecture</span>
            </h2>
            <p className="text-white/40 text-lg max-w-2xl mx-auto">
              Full request lifecycle from browser to database and back
            </p>
          </div>

          {/* Architecture Flow */}
          <div className="bg-white/[0.02] rounded-[2rem] p-8 sm:p-12 border border-white/5 max-w-5xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 sm:gap-2 items-center">
              {[
                { label: 'Next.js Client', icon: <Globe size={20} />, color: '#6366f1', sub: 'App Router' },
                { label: 'Axios Client', icon: <ArrowRightLeft size={20} />, color: '#8b5cf6', sub: 'JWT Interceptor' },
                { label: 'Express API', icon: <Server size={20} />, color: '#10b981', sub: 'MVC + Middleware' },
                { label: 'Mongoose ODM', icon: <Layers size={20} />, color: '#f59e0b', sub: 'Schema Validation' },
                { label: 'MongoDB', icon: <Database size={20} />, color: '#ef4444', sub: 'Document Store' },
              ].map((node, i) => (
                <div key={i} className="flex flex-col items-center text-center gap-3">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: node.color + '15', color: node.color, boxShadow: `0 8px 30px ${node.color}10` }}
                  >
                    {node.icon}
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase">{node.label}</div>
                    <div className="text-[10px] text-white/30">{node.sub}</div>
                  </div>
                  {i < 4 && (
                    <div className="hidden sm:block absolute">
                      <ChevronRight size={14} className="text-white/10" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Tech Stack Tags */}
            <div className="flex flex-wrap justify-center gap-2 mt-10 pt-8 border-t border-white/5">
              {['Next.js 14', 'Express', 'MongoDB', 'Zustand', 'JWT', 'bcrypt', 'Stripe', 'Tailwind CSS', 'Helmet', 'Docker'].map(tech => (
                <span key={tech} className="bg-white/[0.03] border border-white/5 text-white/40 text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CTA SECTION
          ═══════════════════════════════════════════ */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight">
            Ready to <span className="gradient-text">Build</span>?
          </h2>
          <p className="text-white/40 text-lg">
            Start with the Beginner module and work your way up to Production + DevOps.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="group flex items-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider shadow-xl shadow-indigo-500/20 transition-all"
            >
              Create Account
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/api-docs"
              className="flex items-center gap-3 bg-white/5 hover:bg-white/10 text-white/70 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider border border-white/10 transition-all"
            >
              Browse API
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
