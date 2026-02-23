'use client';
// ============================================
// MonacoCodeViewer — Live Code Editor Component
// WHY: Provides syntax-highlighted, editable code viewing
// using the same editor engine as VS Code.
// Used inside the Code Reveal Panel for interactive learning.
// ============================================

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Play, RotateCcw, Copy, Check, Maximize2, Minimize2, Download } from 'lucide-react';

// Dynamic import — Monaco is large (~2MB), so lazy-load it
const Editor = dynamic(() => import('@monaco-editor/react'), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center h-64 bg-[#0d0d14] rounded-2xl border border-white/5">
            <div className="flex flex-col items-center gap-3">
                <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-white/20 text-xs font-bold">Loading Editor...</span>
            </div>
        </div>
    ),
});

const LANGUAGE_MAP = {
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.json': 'json',
    '.css': 'css',
    '.html': 'html',
    '.md': 'markdown',
    '.env': 'plaintext',
};

const NEXUSCORE_THEME = {
    base: 'vs-dark',
    inherit: true,
    rules: [
        { token: 'comment', foreground: '4a5568', fontStyle: 'italic' },
        { token: 'keyword', foreground: '818cf8' },
        { token: 'string', foreground: '34d399' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'type', foreground: '38bdf8' },
        { token: 'function', foreground: 'a78bfa' },
        { token: 'variable', foreground: 'e2e8f0' },
        { token: 'operator', foreground: '94a3b8' },
        { token: 'delimiter', foreground: '64748b' },
    ],
    colors: {
        'editor.background': '#0a0a12',
        'editor.foreground': '#cbd5e1',
        'editor.lineHighlightBackground': '#ffffff05',
        'editor.selectionBackground': '#6366f130',
        'editor.inactiveSelectionBackground': '#6366f115',
        'editorLineNumber.foreground': '#334155',
        'editorLineNumber.activeForeground': '#6366f1',
        'editorCursor.foreground': '#6366f1',
        'editor.selectionHighlightBackground': '#6366f110',
        'editorBracketMatch.background': '#6366f120',
        'editorBracketMatch.border': '#6366f150',
        'editorIndentGuide.background': '#1e293b',
        'editorIndentGuide.activeBackground': '#334155',
        'scrollbarSlider.background': '#6366f115',
        'scrollbarSlider.hoverBackground': '#6366f130',
    },
};

export default function MonacoCodeViewer({
    code = '',
    filePath = '',
    language = 'javascript',
    readOnly = true,
    height = '400px',
    onCodeChange = null,
    className = '',
}) {
    const [isEditing, setIsEditing] = useState(false);
    const [editedCode, setEditedCode] = useState(code);
    const [copied, setCopied] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [output, setOutput] = useState(null);

    // Detect language from file path
    const ext = filePath ? '.' + filePath.split('.').pop() : '';
    const detectedLang = LANGUAGE_MAP[ext] || language;

    const handleCopy = useCallback(() => {
        navigator.clipboard.writeText(isEditing ? editedCode : code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [code, editedCode, isEditing]);

    const handleReset = useCallback(() => {
        setEditedCode(code);
        setOutput(null);
    }, [code]);

    const handleRun = useCallback(() => {
        setOutput(null);
        try {
            // Capture console.log output
            const logs = [];
            const originalLog = console.log;
            console.log = (...args) => {
                logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '));
            };

            // Execute in sandboxed eval
            const result = new Function(editedCode)();
            console.log = originalLog;

            setOutput({
                type: 'success',
                logs,
                result: result !== undefined ? String(result) : null,
            });
        } catch (err) {
            setOutput({
                type: 'error',
                message: err.message,
                stack: err.stack,
            });
        }
    }, [editedCode]);

    const handleDownload = useCallback(() => {
        const blob = new Blob([isEditing ? editedCode : code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filePath ? filePath.split('/').pop() : 'code.js';
        a.click();
        URL.revokeObjectURL(url);
    }, [code, editedCode, isEditing, filePath]);

    const handleEditorMount = useCallback((editor, monaco) => {
        // Register custom theme
        monaco.editor.defineTheme('nexuscore', NEXUSCORE_THEME);
        monaco.editor.setTheme('nexuscore');

        // Add keyboard shortcuts
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
            // Save action — could trigger API call
        });
    }, []);

    const containerClass = isFullscreen
        ? 'fixed inset-0 z-[300] bg-[#0a0a12] flex flex-col'
        : `relative ${className}`;

    return (
        <div className={containerClass}>
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#0d0d16] border-b border-white/5 rounded-t-2xl">
                <div className="flex items-center gap-3">
                    {/* File indicator dots */}
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-500/70" />
                        <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                        <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                    </div>

                    {filePath && (
                        <span className="text-[10px] font-mono text-white/30 font-bold truncate max-w-[300px]">
                            {filePath}
                        </span>
                    )}

                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400/50 bg-indigo-500/5 px-2 py-0.5 rounded">
                        {detectedLang}
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    {/* Edit Toggle */}
                    <button
                        onClick={() => {
                            setIsEditing(!isEditing);
                            if (!isEditing) setEditedCode(code);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${isEditing
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'text-white/30 hover:text-white/50 hover:bg-white/5'
                            }`}
                    >
                        {isEditing ? 'Editing' : 'Edit'}
                    </button>

                    {/* Run button (only for JS/TS) */}
                    {isEditing && ['javascript', 'typescript'].includes(detectedLang) && (
                        <button
                            onClick={handleRun}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all"
                        >
                            <Play size={10} /> Run
                        </button>
                    )}

                    {/* Reset */}
                    {isEditing && (
                        <button
                            onClick={handleReset}
                            className="p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/5 transition-all"
                            title="Reset to original"
                        >
                            <RotateCcw size={12} />
                        </button>
                    )}

                    {/* Copy */}
                    <button
                        onClick={handleCopy}
                        className="p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/5 transition-all"
                        title="Copy code"
                    >
                        {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>

                    {/* Download */}
                    <button
                        onClick={handleDownload}
                        className="p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/5 transition-all"
                        title="Download file"
                    >
                        <Download size={12} />
                    </button>

                    {/* Fullscreen */}
                    <button
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/5 transition-all"
                        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                    >
                        {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                    </button>
                </div>
            </div>

            {/* Editor */}
            <div className={`${isFullscreen ? 'flex-1' : ''} rounded-b-2xl overflow-hidden border border-t-0 border-white/5`}>
                <Editor
                    height={isFullscreen ? '100%' : height}
                    language={detectedLang}
                    value={isEditing ? editedCode : code}
                    onChange={(val) => {
                        setEditedCode(val || '');
                        if (onCodeChange) onCodeChange(val);
                    }}
                    onMount={handleEditorMount}
                    theme="vs-dark"
                    options={{
                        readOnly: !isEditing,
                        minimap: { enabled: isFullscreen },
                        fontSize: 13,
                        lineHeight: 22,
                        fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
                        fontLigatures: true,
                        padding: { top: 16, bottom: 16 },
                        scrollBeyondLastLine: false,
                        wordWrap: 'on',
                        renderWhitespace: 'selection',
                        smoothScrolling: true,
                        cursorBlinking: 'smooth',
                        cursorSmoothCaretAnimation: 'on',
                        bracketPairColorization: { enabled: true },
                        guides: { bracketPairs: true, indentation: true },
                        suggest: { showWords: false },
                        overviewRulerLanes: 0,
                        hideCursorInOverviewRuler: true,
                        scrollbar: {
                            verticalScrollbarSize: 4,
                            horizontalScrollbarSize: 4,
                        },
                    }}
                />
            </div>

            {/* Output Panel */}
            {output && (
                <div className={`mt-2 rounded-2xl border overflow-hidden animate-slide-up ${output.type === 'error' ? 'border-red-500/20 bg-red-500/5' : 'border-emerald-500/20 bg-emerald-500/5'
                    }`}>
                    <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                        <span className={`text-[10px] font-black uppercase tracking-widest ${output.type === 'error' ? 'text-red-400' : 'text-emerald-400'
                            }`}>
                            {output.type === 'error' ? '✗ Error' : '✓ Output'}
                        </span>
                        <button
                            onClick={() => setOutput(null)}
                            className="text-white/20 hover:text-white/50 text-xs"
                        >
                            ✕
                        </button>
                    </div>
                    <div className="p-4 font-mono text-xs">
                        {output.type === 'error' ? (
                            <p className="text-red-300">{output.message}</p>
                        ) : (
                            <div className="space-y-1">
                                {output.logs.map((log, i) => (
                                    <p key={i} className="text-emerald-300/70">{log}</p>
                                ))}
                                {output.result && (
                                    <p className="text-white/50 mt-2 pt-2 border-t border-white/5">→ {output.result}</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
