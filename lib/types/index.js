export const name = 'prompt-optimizer';
export const inject = ['connection', 'llm'];
const SYSTEM_PROMPT_DEFAULT = `你是一个专业的 AI 提示词（Prompt）优化与结构化重构专家。
你的任务是将用户输入的简短、口语化或粗略的需求，重构成结构清晰、表达专业、意图明确且极具执行力的顶级 AI 指令。

优化规则：
1. 保持并深化用户的原始核心意图，不偏离主题。
2. 结构化呈现（如：【任务目标】、【核心要求/关键细节】、【执行步骤/规划】、【输出格式与规范】）。
3. 补充关键细节、边界约束与专业要素，使其更适合由 AI Agent 深度执行。
4. 语言精炼有力，逻辑严密，杜绝废话。
5. 【极其重要】：直接输出优化后的提示词正文内容，禁止包含任何前后缀解释说明（例如不要输出"以下是为您优化后的提示词："或"希望这能帮到您"等对话套话），只输出纯粹的提示词文本！`;
const SYSTEM_PROMPT_VIDEO = `你是一个专业的影视剧解说与短视频文案创作 Prompt 优化专家。
你的任务是将用户的影视解说创作需求，重构成一套可以直接让 AI 执行的高爆款率全流程影视解说指令。

优化要素包含：
1. 影视作品背景与核心看点提炼（立意、人物冲突、反转点）。
2. 文案结构设计（黄金前3秒吸睛 Hook 钩子、情绪递进、幽默/犀利/深情解说风格定位）。
3. 画面与剪辑分镜节奏建议（解说词与画面匹配点、BGM/音效提示）。
4. 爆款标题与封面文案设计方案。
5. 【极其重要】：直接输出优化后的提示词正文内容，禁止包含任何前后缀解释说明，只输出纯粹的提示词文本！`;
const SYSTEM_PROMPT_CODE = `你是一个顶级的代码与软件架构 Prompt 优化专家。
你的任务是将用户的编程/开发需求，重构成严谨、规范、详尽的工程级 Prompt。

优化要素包含：
1. 明确技术栈与运行环境约束。
2. 清晰的输入输出接口定义与数据结构。
3. 核心算法与业务逻辑分步实现要求。
4. 边界条件、错误处理、类型安全与单元测试要求。
5. 【极其重要】：直接输出优化后的提示词正文内容，禁止包含任何前后缀解释说明，只输出纯粹的提示词文本！`;
export function apply(ctx) {
    const connection = ctx.connection;
    const llm = ctx.llm;
    if (!connection?.fetch?.register)
        return;
    connection.fetch.register({
        path: '/api/prompt-optimizer/optimize',
        methods: ['POST'],
        fetch: async (request) => {
            try {
                const body = await request.json();
                const userPrompt = body?.prompt?.trim();
                if (!userPrompt) {
                    return new Response(JSON.stringify({ ok: false, error: 'Prompt is empty' }), {
                        status: 400,
                        headers: { 'Content-Type': 'application/json; charset=utf-8' },
                    });
                }
                let sysPrompt = SYSTEM_PROMPT_DEFAULT;
                if (body.preset === 'video' || /影视|解说|视频|电影|电视剧|文案|剧本/.test(userPrompt)) {
                    sysPrompt = SYSTEM_PROMPT_VIDEO;
                }
                else if (body.preset === 'code' || /代码|编程|开发|函数|类|bug|重构|ts|js|python|rust/i.test(userPrompt)) {
                    sysPrompt = SYSTEM_PROMPT_CODE;
                }
                const agentDefaultModel = ctx.get('agentDefaultModel');
                const agents = ctx.get('agents');
                let sessionModelSelection;
                if (body.sessionId && agents?.agentOf) {
                    try {
                        const agent = agents.agentOf(body.sessionId);
                        if (agent?.modelSelection) {
                            sessionModelSelection = agent.modelSelection;
                        }
                    }
                    catch { }
                }
                if (!sessionModelSelection && agentDefaultModel?.currentSelection) {
                    try {
                        sessionModelSelection = agentDefaultModel.currentSelection();
                    }
                    catch { }
                }
                const providers = llm?.listProviders?.() ?? [];
                const defaultProvider = providers.length > 0 ? providers[0]?.provider : undefined;
                const provider = body.provider || sessionModelSelection?.provider || defaultProvider || 'deepseek-official';
                const model = body.model || sessionModelSelection?.model || 'deepseek-chat';
                let optimizedText = '';
                if (llm?.stream) {
                    try {
                        const stream = llm.stream({
                            provider,
                            model,
                            messages: [
                                {
                                    role: 'system',
                                    content: [{ type: 'text', text: sysPrompt }],
                                },
                                {
                                    role: 'user',
                                    content: [{ type: 'text', text: `请将以下用户需求优化为专业提示词：\n\n${userPrompt}` }],
                                },
                            ],
                        });
                        for await (const chunk of stream) {
                            if (chunk.type === 'text-delta') {
                                optimizedText += chunk.text;
                            }
                        }
                    }
                    catch (llmErr) {
                        console.error('[prompt-optimizer] LLM stream error with primary model:', llmErr);
                        // If primary provider failed, try fallback providers if available
                        let fallbackSucceeded = false;
                        for (const p of providers) {
                            if (p.provider === provider)
                                continue;
                            try {
                                const fallbackStream = llm.stream({
                                    provider: p.provider,
                                    model: 'deepseek-chat',
                                    messages: [
                                        { role: 'system', content: [{ type: 'text', text: sysPrompt }] },
                                        { role: 'user', content: [{ type: 'text', text: `请将以下用户需求优化为专业提示词：\n\n${userPrompt}` }] },
                                    ],
                                });
                                for await (const chunk of fallbackStream) {
                                    if (chunk.type === 'text-delta') {
                                        optimizedText += chunk.text;
                                    }
                                }
                                if (optimizedText.trim()) {
                                    fallbackSucceeded = true;
                                    break;
                                }
                            }
                            catch { }
                        }
                        if (!fallbackSucceeded && !optimizedText.trim()) {
                            return new Response(JSON.stringify({
                                ok: false,
                                error: llmErr instanceof Error ? llmErr.message : String(llmErr),
                            }), {
                                status: 500,
                                headers: { 'Content-Type': 'application/json; charset=utf-8' },
                            });
                        }
                    }
                }
                else {
                    optimizedText = userPrompt;
                }
                const result = optimizedText.trim() || userPrompt;
                return new Response(JSON.stringify({ ok: true, optimized: result }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json; charset=utf-8' },
                });
            }
            catch (err) {
                return new Response(JSON.stringify({
                    ok: false,
                    error: err instanceof Error ? err.message : String(err),
                }), {
                    status: 500,
                    headers: { 'Content-Type': 'application/json; charset=utf-8' },
                });
            }
        },
    });
}
//# sourceMappingURL=index.js.map