import { describe } from 'vitest';

import type { Embodiment } from '../../embodiments/types.js';
import type { Pack, TranslationsRoot } from '../../pack/types.js';
import type { Lens } from '../types.js';

/**
 * What a lens's own tests hand the suite: embodiments the modules it reads
 * built, and what only the member can reach.
 *
 * @remarks
 * `applicable` are embodiments the lens's applicability accepts and
 * `inapplicable` ones it rejects. `raise` is how a test makes a mounted lens
 * raise once, given the element it was mounted into, and `isBuilt` is the
 * brand's guard, handed in because a factory imports only contracts; a lens
 * that declares `raises` hands both, and one that does not hands neither.
 * `translationsRoot` and `packs` are what the suite mounts the lens with: a
 * root no request can reach, and the packs for the modules the lens
 * translates into — none for a lens that translates into nothing. The suite
 * supplies the other mount parameters itself, and mounts the lens with each
 * `applicable` embodiment in turn, in a list of that one.
 *
 * Rows the suite is to hold, once its body is written, beside the kind's
 * README § Conformance: the mount and unmount rows hold for every
 * `applicable` embodiment the suite mounts with.
 */
type LensCases = {
	readonly applicable: ReadonlyArray<Embodiment>;
	readonly inapplicable: ReadonlyArray<Embodiment>;
	readonly translationsRoot: TranslationsRoot;
	readonly packs: ReadonlyArray<Pack>;
	readonly raise?: (element: HTMLElement) => void;
	readonly isBuilt?: (value: unknown) => boolean;
};

/** Registers the lens kind's conformance suite for one lens. */
export default function describeLens(_lens: Lens, _cases: LensCases): void {
	describe.todo('lens conformance');
}
