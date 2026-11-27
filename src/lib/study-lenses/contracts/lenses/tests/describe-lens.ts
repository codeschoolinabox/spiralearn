import { describe } from 'vitest';

import type { Embodiment } from '../../embodiments/types.js';
import type { Lens } from '../types.js';

/**
 * What a lens's own tests hand the suite: embodiments of the languages the
 * lens supports, and what only the member can reach.
 *
 * @remarks
 * `applicable` are embodiments the lens's applicability accepts and
 * `inapplicable` ones it rejects. `raise` is how a test makes a mounted lens
 * raise once, given the element it was mounted into, and `isBuilt` is the
 * brand's guard, handed in because a factory imports only contracts; a lens
 * that declares `raises` hands both, and one that does not hands neither.
 */
type LensCases = {
	readonly applicable: ReadonlyArray<Embodiment>;
	readonly inapplicable: ReadonlyArray<Embodiment>;
	readonly raise?: (element: HTMLElement) => void;
	readonly isBuilt?: (value: unknown) => boolean;
};

/** Registers the lens kind's conformance suite for one lens. */
export default function describeLens(_lens: Lens, _cases: LensCases): void {
	describe.todo('lens conformance');
}
