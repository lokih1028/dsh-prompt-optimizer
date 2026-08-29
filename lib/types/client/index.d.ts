import type { Context as ClientContext } from '@deepseek-ai/cordis';
import { type OptimizerKey } from './locales.ts';
export type { OptimizerKey } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** Prompt optimizer locale namespace. */
        promptOptimizer: OptimizerKey;
    }
}
export declare const inject: string[];
export declare function apply(ctx: ClientContext): void;
//# sourceMappingURL=index.d.ts.map