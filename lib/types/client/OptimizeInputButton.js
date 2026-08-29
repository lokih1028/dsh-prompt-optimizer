import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Tooltip } from '@deepseek-ai/dsh-client-ui-primitives';
import { useState, useCallback, useEffect, useRef } from 'react';
import css from './OptimizeInputButton.module.css';
export function OptimizeInputButton({ session, useInput, inputActions, t, }) {
    const input = useInput(s => s);
    const draft = input?.draft ?? '';
    const sessionId = session?.sessionId;
    const [optimizing, setOptimizing] = useState(false);
    const [lastOriginalDraft, setLastOriginalDraft] = useState(null);
    const [justOptimized, setJustOptimized] = useState(false);
    const abortControllerRef = useRef(null);
    // Clear revert badge after 15 seconds
    useEffect(() => {
        if (justOptimized) {
            const timer = setTimeout(() => {
                setJustOptimized(false);
            }, 15000);
            return () => clearTimeout(timer);
        }
    }, [justOptimized]);
    const handleRevert = useCallback(() => {
        if (lastOriginalDraft !== null && inputActions) {
            inputActions.setDraft(lastOriginalDraft);
            setLastOriginalDraft(null);
            setJustOptimized(false);
        }
    }, [lastOriginalDraft, inputActions]);
    const handleOptimize = useCallback(async () => {
        if (optimizing)
            return;
        const currentText = draft.trim();
        if (!currentText)
            return;
        setOptimizing(true);
        const originalText = draft;
        const controller = new AbortController();
        abortControllerRef.current = controller;
        try {
            const res = await fetch('/api/prompt-optimizer/optimize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: currentText,
                    sessionId: sessionId || undefined,
                }),
                signal: controller.signal,
            });
            if (!res.ok) {
                const errorData = await res.json().catch(() => null);
                throw new Error(errorData?.error || `HTTP ${res.status}`);
            }
            const data = await res.json();
            if (data.ok && data.optimized && data.optimized !== originalText && inputActions) {
                setLastOriginalDraft(originalText);
                inputActions.setDraft(data.optimized);
                setJustOptimized(true);
            }
        }
        catch (err) {
            if (!controller.signal.aborted) {
                console.error('[prompt-optimizer] Optimization request failed:', err);
            }
        }
        finally {
            setOptimizing(false);
            abortControllerRef.current = null;
        }
    }, [draft, optimizing, sessionId, inputActions]);
    // Support Alt+O shortcut globally within composer
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.altKey && (e.key === 'o' || e.key === 'O')) {
                e.preventDefault();
                if (justOptimized && lastOriginalDraft !== null) {
                    handleRevert();
                }
                else {
                    void handleOptimize();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleOptimize, handleRevert, justOptimized, lastOriginalDraft]);
    const tooltipLabel = optimizing
        ? (t?.('button.optimizing') ?? '正在优化提示词...')
        : justOptimized && lastOriginalDraft !== null
            ? (t?.('button.undo') ?? '撤销并还原上次输入')
            : (t?.('button.optimize') ?? '优化输入 (Alt+O)');
    return (_jsx(Tooltip, { label: tooltipLabel, side: "top", delayMs: 300, children: _jsxs("button", { type: "button", className: `${css.button} ${optimizing ? css.optimizing : ''}`, "aria-label": tooltipLabel, disabled: optimizing || (!draft.trim() && !justOptimized), onClick: justOptimized && lastOriginalDraft !== null ? handleRevert : handleOptimize, children: [_jsxs("svg", { viewBox: "0 0 16 16", className: css.sparkleIcon, fill: "none", xmlns: "http://www.w3.org/2000/svg", "aria-hidden": true, children: [_jsx("path", { d: "M8 0.5C8.2 4.2 11.8 7.8 15.5 8C11.8 8.2 8.2 11.8 8 15.5C7.8 11.8 4.2 8.2 0.5 8C4.2 7.8 7.8 4.2 8 0.5Z", fill: "currentColor" }), _jsx("path", { d: "M12.5 1.5C12.6 2.8 13.7 3.9 15 4C13.7 4.1 12.6 5.2 12.5 6.5C12.4 5.2 11.3 4.1 10 4C11.3 3.9 12.4 2.8 12.5 1.5Z", fill: "currentColor", opacity: "0.8" })] }), justOptimized && _jsx("span", { className: css.badgeRevert })] }) }));
}
//# sourceMappingURL=OptimizeInputButton.js.map