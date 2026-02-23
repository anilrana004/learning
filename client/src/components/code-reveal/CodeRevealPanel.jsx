'use client';
// ============================================
// CodeRevealPanel — The main code inspection panel
// ⭐ CORE FEATURE: Shows frontend code, backend code, schema,
//    data flow, env vars, common mistakes, and best practices
//    for whatever section the user clicked.
// ============================================

import { useState } from 'react';
import {
    X, Code2, Server, Database, ArrowRightLeft,
    AlertTriangle, CheckCircle2, Key, FileCode,
    ChevronRight, Layers, Zap, Eye, Copy, Check
} from 'lucide-react';
import useStore from '@/lib/store';
import MonacoCodeViewer from '@/components/editor/MonacoCodeViewer';

const TAB_CONFIG = [
    { id: 'frontend', label: 'Frontend', icon: <Code2 size={13} />, color: 'text-indigo-400' },
    { id: 'backend', label: 'Backend', icon: <Server size={13} />, color: 'text-emerald-400' },
    { id: 'schema', label: 'Schema', icon: <Database size={13} />, color: 'text-amber-400' },
    { id: 'dataflow', label: 'Data Flow', icon: <ArrowRightLeft size={13} />, color: 'text-purple-400' },
    { id: 'errors', label: 'Pitfalls', icon: <AlertTriangle size={13} />, color: 'text-red-400' },
];

export default function CodeRevealPanel() {
    const {
        codeRevealOpen, componentData, codeRevealLoading,
        closeCodeReveal, activeCodeTab, setActiveCodeTab
    } = useStore();
    const [copied, setCopied] = useState(false);

    if (!codeRevealOpen) return null;

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const renderCodeBlock = (code, language = 'javascript') => (
        <div className="relative group/code">
            <button
                onClick={() => handleCopy(code)}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/30 hover:text-white/60 transition-all opacity-0 group-hover/code:opacity-100"
            >
                {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
            <pre className="code-block p-6 bg-[#0d0d14] rounded-2xl border border-white/5 overflow-x-auto">
                <code className="text-slate-300">
                    {code?.split('\n').map((line, i) => (
                        <div key={i} className="flex hover:bg-white/[0.02] -mx-2 px-2 rounded">
                            <span className="w-8 text-right mr-6 text-white/15 select-none text-[11px]">{i + 1}</span>
                            <span className="flex-1 whitespace-pre-wrap break-all">{line}</span>
                        </div>
                    ))}
                </code>
            </pre>
        </div>
    );

    return (
        <div className="fixed inset-0 z-[200] flex">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={closeCodeReveal}
            />

            {/* Panel */}
            <div className="relative ml-auto w-full max-w-3xl bg-[#0a0a12] border-l border-white/5 flex flex-col animate-slide-up shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                            <Eye size={16} />
                        </div>
                        <div>
                            <h3 className="font-black text-sm uppercase tracking-wider">
                                {componentData?.title || 'Loading...'}
                            </h3>
                            <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-0.5">
                                {componentData?.category} • {componentData?.level}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={closeCodeReveal}
                        className="p-2 rounded-lg hover:bg-white/5 text-white/30 hover:text-white transition-all"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex px-4 pt-3 gap-1 border-b border-white/5">
                    {TAB_CONFIG.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveCodeTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCodeTab === tab.id
                                ? `${tab.color} bg-white/5 border-b-2 border-current`
                                : 'text-white/30 hover:text-white/50'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {codeRevealLoading ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-4">
                            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                            <p className="text-white/30 text-sm font-bold">Loading source code...</p>
                        </div>
                    ) : componentData?.error ? (
                        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="text-amber-400 mt-0.5" size={18} />
                                <div>
                                    <h4 className="font-bold text-amber-300 text-sm mb-1">Backend Not Connected</h4>
                                    <p className="text-amber-200/60 text-sm">{componentData.error}</p>
                                    <p className="text-amber-200/40 text-xs mt-2">
                                        Start the server: <code className="bg-amber-500/10 px-2 py-0.5 rounded">cd server && npm run dev</code>
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Frontend Tab */}
                            {activeCodeTab === 'frontend' && (
                                <div className="space-y-4 animate-fade-in">
                                    {componentData?.frontend && (
                                        <>
                                            <div className="flex items-center gap-2 text-indigo-400">
                                                <FileCode size={14} />
                                                <span className="text-[11px] font-mono font-bold">{componentData.frontend.path}</span>
                                            </div>
                                            <p className="text-white/50 text-sm">{componentData.frontend.description}</p>
                                            {componentData?.sourceCode?.frontend && (
                                                <MonacoCodeViewer
                                                    code={componentData.sourceCode.frontend}
                                                    filePath={componentData.frontend.path}
                                                    height="400px"
                                                />
                                            )}
                                        </>
                                    )}

                                    {/* Route Info */}
                                    {componentData?.route && (
                                        <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/5">
                                            <h5 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                <Zap size={12} /> API Endpoint
                                            </h5>
                                            <div className="font-mono text-sm">
                                                <span className="text-indigo-400 font-bold">{componentData.route.method}</span>
                                                {' '}
                                                <span className="text-white/70">{componentData.route.endpoint}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Backend Tab */}
                            {activeCodeTab === 'backend' && (
                                <div className="space-y-4 animate-fade-in">
                                    {componentData?.backend && (
                                        <>
                                            <div className="flex items-center gap-2 text-emerald-400">
                                                <Server size={14} />
                                                <span className="text-[11px] font-mono font-bold">{componentData.backend.path}</span>
                                            </div>
                                            <p className="text-white/50 text-sm">{componentData.backend.description}</p>
                                            {componentData?.sourceCode?.backend && (
                                                <MonacoCodeViewer
                                                    code={componentData.sourceCode.backend}
                                                    filePath={componentData.backend.path}
                                                    height="400px"
                                                />
                                            )}
                                        </>
                                    )}

                                    {/* Middleware */}
                                    {componentData?.middleware?.length > 0 && (
                                        <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/5">
                                            <h5 className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                <Layers size={12} /> Middleware Chain
                                            </h5>
                                            <div className="space-y-2">
                                                {componentData.middleware.map((mw, i) => (
                                                    <div key={i} className="flex items-center gap-2 text-sm text-white/50">
                                                        <ChevronRight size={12} className="text-purple-400" />
                                                        <code className="font-mono text-xs">{mw}</code>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Env Vars */}
                                    {componentData?.envVars?.length > 0 && (
                                        <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/5">
                                            <h5 className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                <Key size={12} /> Environment Variables
                                            </h5>
                                            <div className="flex flex-wrap gap-2">
                                                {componentData.envVars.map((env, i) => (
                                                    <span key={i} className="bg-amber-500/5 text-amber-300/70 text-[11px] font-mono px-3 py-1.5 rounded-lg border border-amber-500/10">
                                                        {env}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Schema Tab */}
                            {activeCodeTab === 'schema' && (
                                <div className="space-y-4 animate-fade-in">
                                    {componentData?.schema && (
                                        <>
                                            <div className="flex items-center gap-2 text-amber-400">
                                                <Database size={14} />
                                                <span className="text-[11px] font-mono font-bold">{componentData.schema.path}</span>
                                            </div>
                                            <p className="text-white/50 text-sm">{componentData.schema.description}</p>
                                            {componentData?.sourceCode?.schema && (
                                                <MonacoCodeViewer
                                                    code={componentData.sourceCode.schema}
                                                    filePath={componentData.schema.path}
                                                    height="400px"
                                                />
                                            )}
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Data Flow Tab */}
                            {activeCodeTab === 'dataflow' && (
                                <div className="space-y-4 animate-fade-in">
                                    <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-widest flex items-center gap-2">
                                        <ArrowRightLeft size={14} /> Request → Response Pipeline
                                    </h4>
                                    {componentData?.dataFlow?.map((step, i) => (
                                        <div key={i} className="flex items-start gap-4 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
                                            <div className="flex flex-col items-center">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${i === 0 ? 'bg-indigo-500 text-white' :
                                                    i === (componentData.dataFlow.length - 1) ? 'bg-emerald-500 text-white' :
                                                        'bg-white/5 text-white/50 border border-white/10'
                                                    }`}>
                                                    {i + 1}
                                                </div>
                                                {i < componentData.dataFlow.length - 1 && (
                                                    <div className="w-px h-8 bg-gradient-to-b from-white/10 to-transparent" />
                                                )}
                                            </div>
                                            <p className="text-sm text-white/60 pt-1.5 leading-relaxed">{step}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Pitfalls Tab */}
                            {activeCodeTab === 'errors' && (
                                <div className="space-y-6 animate-fade-in">
                                    {/* Common Mistakes */}
                                    {componentData?.commonMistakes?.length > 0 && (
                                        <div>
                                            <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                                                <AlertTriangle size={14} /> Common Mistakes
                                            </h4>
                                            <div className="space-y-3">
                                                {componentData.commonMistakes.map((mistake, i) => (
                                                    <div key={i} className="flex items-start gap-3 bg-red-500/5 border border-red-500/10 rounded-xl p-4">
                                                        <X size={14} className="text-red-400 mt-0.5 shrink-0" />
                                                        <p className="text-sm text-red-200/70">{mistake}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Best Practices */}
                                    {componentData?.bestPractices?.length > 0 && (
                                        <div>
                                            <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                                                <CheckCircle2 size={14} /> Best Practices
                                            </h4>
                                            <div className="space-y-3">
                                                {componentData.bestPractices.map((practice, i) => (
                                                    <div key={i} className="flex items-start gap-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4">
                                                        <CheckCircle2 size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                                                        <p className="text-sm text-emerald-200/70">{practice}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
