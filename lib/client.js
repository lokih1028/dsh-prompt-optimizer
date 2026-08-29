window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-input-optimizer",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react = require("react");
		//#region \0dsh-css:C:\Users\Administrator\Desktop\deepseek-harness\packages\client\ui-input-optimizer\src\client\OptimizeInputButton.module.css.mjs
		const css = ".MXTQcW_button{background:var(--dsw-specific-selector);width:28px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;border:none;border-radius:999px;flex:none;place-items:center;padding:0;transition:background-color .15s,color .15s,transform .15s;display:grid;position:relative}.MXTQcW_button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-solid);color:var(--dsw-alias-state-business-primary);transform:scale(1.04)}.MXTQcW_button:active:not(:disabled){transform:scale(.96)}.MXTQcW_button:disabled{opacity:.45;cursor:default}.MXTQcW_optimizing{color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-interactive-bg-hover)}.MXTQcW_sparkleIcon{width:15px;height:15px;transition:transform .2s}.MXTQcW_button:hover:not(:disabled) .MXTQcW_sparkleIcon{transform:rotate(15deg)}.MXTQcW_optimizing .MXTQcW_sparkleIcon{animation:1.2s cubic-bezier(.4,0,.2,1) infinite MXTQcW_sparkle-pulse}@keyframes MXTQcW_sparkle-pulse{0%{opacity:.6;transform:rotate(0)scale(.9)}50%{opacity:1;transform:rotate(180deg)scale(1.15)}to{opacity:.6;transform:rotate(360deg)scale(.9)}}.MXTQcW_badgeRevert{background:var(--dsw-alias-state-business-primary);border:1.5px solid var(--dsw-specific-input-major);border-radius:50%;width:8px;height:8px;position:absolute;top:-2px;right:-2px}";
		const tagId = "@deepseek-ai/dsh-client-ui-input-optimizer/OptimizeInputButton.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-input-optimizer";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var OptimizeInputButton_module_css_default = {
			"badgeRevert": "MXTQcW_badgeRevert",
			"button": "MXTQcW_button",
			"optimizing": "MXTQcW_optimizing",
			"sparkle-pulse": "MXTQcW_sparkle-pulse",
			"sparkleIcon": "MXTQcW_sparkleIcon"
		};
		//#endregion
		//#region lib/types/client/OptimizeInputButton.js
		function OptimizeInputButton({ session, useInput, inputActions, t }) {
			const draft = useInput((s) => s)?.draft ?? "";
			const sessionId = session?.sessionId;
			const [optimizing, setOptimizing] = (0, react.useState)(false);
			const [lastOriginalDraft, setLastOriginalDraft] = (0, react.useState)(null);
			const [justOptimized, setJustOptimized] = (0, react.useState)(false);
			const abortControllerRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (justOptimized) {
					const timer = setTimeout(() => {
						setJustOptimized(false);
					}, 15e3);
					return () => clearTimeout(timer);
				}
			}, [justOptimized]);
			const handleRevert = (0, react.useCallback)(() => {
				if (lastOriginalDraft !== null && inputActions) {
					inputActions.setDraft(lastOriginalDraft);
					setLastOriginalDraft(null);
					setJustOptimized(false);
				}
			}, [lastOriginalDraft, inputActions]);
			const handleOptimize = (0, react.useCallback)(async () => {
				if (optimizing) return;
				const currentText = draft.trim();
				if (!currentText) return;
				setOptimizing(true);
				const originalText = draft;
				const controller = new AbortController();
				abortControllerRef.current = controller;
				try {
					const res = await fetch("/api/prompt-optimizer/optimize", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							prompt: currentText,
							sessionId: sessionId || void 0
						}),
						signal: controller.signal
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
				} catch (err) {
					if (!controller.signal.aborted) console.error("[prompt-optimizer] Optimization request failed:", err);
				} finally {
					setOptimizing(false);
					abortControllerRef.current = null;
				}
			}, [
				draft,
				optimizing,
				sessionId,
				inputActions
			]);
			(0, react.useEffect)(() => {
				const handleKeyDown = (e) => {
					if (e.altKey && (e.key === "o" || e.key === "O")) {
						e.preventDefault();
						if (justOptimized && lastOriginalDraft !== null) handleRevert();
						else handleOptimize();
					}
				};
				window.addEventListener("keydown", handleKeyDown);
				return () => window.removeEventListener("keydown", handleKeyDown);
			}, [
				handleOptimize,
				handleRevert,
				justOptimized,
				lastOriginalDraft
			]);
			const tooltipLabel = optimizing ? t?.("button.optimizing") ?? "正在优化提示词..." : justOptimized && lastOriginalDraft !== null ? t?.("button.undo") ?? "撤销并还原上次输入" : t?.("button.optimize") ?? "优化输入 (Alt+O)";
			return (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
				label: tooltipLabel,
				side: "top",
				delayMs: 300,
				children: (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `${OptimizeInputButton_module_css_default.button} ${optimizing ? OptimizeInputButton_module_css_default.optimizing : ""}`,
					"aria-label": tooltipLabel,
					disabled: optimizing || !draft.trim() && !justOptimized,
					onClick: justOptimized && lastOriginalDraft !== null ? handleRevert : handleOptimize,
					children: [(0, react_jsx_runtime.jsxs)("svg", {
						viewBox: "0 0 16 16",
						className: OptimizeInputButton_module_css_default.sparkleIcon,
						fill: "none",
						xmlns: "http://www.w3.org/2000/svg",
						"aria-hidden": true,
						children: [(0, react_jsx_runtime.jsx)("path", {
							d: "M8 0.5C8.2 4.2 11.8 7.8 15.5 8C11.8 8.2 8.2 11.8 8 15.5C7.8 11.8 4.2 8.2 0.5 8C4.2 7.8 7.8 4.2 8 0.5Z",
							fill: "currentColor"
						}), (0, react_jsx_runtime.jsx)("path", {
							d: "M12.5 1.5C12.6 2.8 13.7 3.9 15 4C13.7 4.1 12.6 5.2 12.5 6.5C12.4 5.2 11.3 4.1 10 4C11.3 3.9 12.4 2.8 12.5 1.5Z",
							fill: "currentColor",
							opacity: "0.8"
						})]
					}), justOptimized && (0, react_jsx_runtime.jsx)("span", { className: OptimizeInputButton_module_css_default.badgeRevert })]
				})
			});
		}
		//#endregion
		//#region lib/types/client/locales.js
		const zh = {
			"button.optimize": "优化输入 (Alt+O)",
			"button.optimizing": "正在优化提示词...",
			"button.undo": "撤销并还原上次输入",
			"toast.empty": "请先在输入框输入需要优化的内容",
			"toast.success": "提示词已优化完成",
			"toast.error": "提示词优化失败",
			"toast.reverted": "已还原为初始输入"
		};
		const en = {
			"button.optimize": "Optimize input (Alt+O)",
			"button.optimizing": "Optimizing prompt...",
			"button.undo": "Revert to original input",
			"toast.empty": "Please type some text into the input first",
			"toast.success": "Prompt optimized successfully",
			"toast.error": "Prompt optimization failed",
			"toast.reverted": "Reverted to original input"
		};
		//#endregion
		//#region lib/types/client/index.js
		const NS = "promptOptimizer";
		const inject = ["slots", "locale"];
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "ui-input-optimizer: dictionaries");
			ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
				name: "conversation.input.right",
				id: "prompt-optimizer",
				locale: NS,
				order: 100
			}, OptimizeInputButton));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map