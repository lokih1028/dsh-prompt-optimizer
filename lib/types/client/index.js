import { OptimizeInputButton } from "./OptimizeInputButton.js";
import { en, zh } from "./locales.js";
const NS = 'promptOptimizer';
export const inject = ['slots', 'locale'];
export function apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-input-optimizer: dictionaries');
    ctx.slots.inject('conversation.input.right', () => ctx.slots.register({ name: 'conversation.input.right', id: 'prompt-optimizer', locale: NS, order: 100 }, OptimizeInputButton));
}
//# sourceMappingURL=index.js.map