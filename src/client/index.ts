import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import { OptimizeInputButton } from './OptimizeInputButton.tsx'
import { en, zh, type OptimizerKey } from './locales.ts'

export type { OptimizerKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Prompt optimizer locale namespace. */
    promptOptimizer: OptimizerKey
  }
}

const NS = 'promptOptimizer'

export const inject = ['slots', 'locale']

export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-input-optimizer: dictionaries')

  ctx.slots.inject('conversation.input.right', () => ctx.slots.register(
    { name: 'conversation.input.right', id: 'prompt-optimizer', locale: NS, order: 100 },
    OptimizeInputButton,
  ))
}
