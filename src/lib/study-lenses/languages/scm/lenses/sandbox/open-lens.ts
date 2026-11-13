import type { EmbodimentModule } from '../../../../contracts/embodiments/types.js';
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
	_lens: GenericLens,
	_embodimentModule: EmbodimentModule,
	_source: string,
): LensOpening {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
