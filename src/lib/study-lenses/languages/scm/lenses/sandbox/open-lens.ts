import type {
	EmbodimentModule,
	ResolvedSnippet,
} from '../../../../contracts/embodiments/types.js';
import type { GenericLens } from '../../../../contracts/lenses/types.js';

import type LensOpening from './types/lens-opening.js';

/**
 * Run the courier's moves for one program — ask the module, build the
 * embodiment, check the lens's gate — and give the lens's properties, which
 * move refused, or that the build did not answer at once.
 *
 * @remarks
 * The moves of `src/pages/slot-fill-preview.tsx`, in its order. The snippet is
 * `{ source, lang: 'scm', goal: undefined }`, frozen. The module's
 * `applicability` refusing it gives `{ kind: 'refused', reason: 'module' }`,
 * and nothing is built. A build that returns a promise (anything with a
 * callable `then`) gives `{ kind: 'async' }`. The lens's `applicability`
 * refusing the snippet and the built embodiment gives
 * `{ kind: 'refused', reason: 'lens' }`. Otherwise
 * `{ kind: 'open', properties: { snippet, embodiment, config } }`, `config`
 * being `lens.config?.() ?? {}`.
 *
 * A throw from the build is not caught here. The Scheme module's
 * [stated limits](../../embodiments/scm/README.md#stated-limits) are what that
 * means on this bench: past about 100,000 `#;` before a form the reader
 * overflows the stack, a `RangeError` the build throws, which slot-fill's
 * probe catches and shows; past about 20,000 `'` before a form the reader
 * exhausts the heap, which ends the page — nothing throws, and no probe
 * catches it; the expander's own overflow the build catches, and slot-fill
 * receives facts with no expansion.
 */
export default function openLens(
	lens: GenericLens,
	embodimentModule: EmbodimentModule,
	source: string,
): LensOpening {
	const snippet: ResolvedSnippet = Object.freeze({
		source,
		lang: 'scm',
		goal: undefined,
	});
	if (!embodimentModule.applicability(snippet)) {
		return { kind: 'refused', reason: 'module' };
	}
	const built = embodimentModule.build(snippet);
	if (isPromiseLike(built)) {
		return { kind: 'async' };
	}
	if (!lens.applicability(snippet, built)) {
		return { kind: 'refused', reason: 'lens' };
	}
	return {
		kind: 'open',
		properties: { snippet, embodiment: built, config: lens.config?.() ?? {} },
	};
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
	return (
		typeof value === 'object' &&
		value !== null &&
		typeof (value as { readonly then?: unknown }).then === 'function'
	);
}
