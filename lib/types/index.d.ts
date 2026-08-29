/**
 * Prompt optimizer plugin for DSH.
 * Host side: registers the /api/prompt-optimizer/optimize endpoint over ctx.connection and ctx.llm.
 * Browser side: ships via exports["./client"].
 */
import type { Context } from '@deepseek-ai/cordis';
export declare const name = "prompt-optimizer";
export declare const inject: string[];
export declare function apply(ctx: Context): void;
//# sourceMappingURL=index.d.ts.map