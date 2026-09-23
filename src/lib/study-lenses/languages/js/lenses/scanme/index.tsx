// cspell:ignore scanme spellme

/**
 * The `scanme` lens — default-exports the frozen `Lens` object the
 * composition root imports by reference. See `./README.md` § UI
 * structure for the DOM contract and `./DOCS.md` for the sketch.
 */

import type { ReactElement } from 'react';

import type {
	Lens,
	LensProperties,
} from '../../../../contracts/lenses/types.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

import scanmeCore from './core.js';

/**
 * The scanme surface: the program drawn once and in place, one span per
 * element re-coloured by what became of it; on a stopped scan the two
 * further regions and, at the last position only, the stop; the two step
 * controls, each absent at the end it cannot move from; and the legend.
 *
 * May assume this lens's applicability held over the embodiment's facts;
 * mounting it otherwise is a consumer bug, so it carries no refusal arm.
 *
 * @remarks Holds the position across renders, per `./DOCS.md`
 *   § Structural constraints — the pure layer never holds state, it
 *   takes a position and returns its successor. The position is a bare
 *   count rather than a record: one number with no invariant binding it
 *   to anything else does not earn a state type.
 */
function ScanmeMain(_properties: LensProperties): ReactElement | null {
	throw new Error('scanme main: not implemented');
}

/**
 * The lens object — the module's identity. Frozen at construction (the
 * consumer-facing freeze boundary); the composition root imports it by
 * reference and keys it by `name`.
 *
 * `label` is what a learner reads where this lens is offered, authored
 * for this surface rather than lifted from the README's first sentence:
 * `name` is machine vocabulary and no surface may draw it.
 *
 * `phase` declares the **pedagogical target**, not which facts are read.
 *
 * No `config` and no `recommend`: every configuration key an educator
 * might reach for either restates a fixed decision or turns the exercise
 * into `../spellme/`, and this lens proposes no next study step. The
 * optional fields are omitted rather than implemented as empty results
 * (`./README.md` § Configuration).
 */
const scanmeLens = freezeInPlace({
	name: 'scanme',
	label: 'step through the scan',
	main: ScanmeMain,
	applicability: scanmeCore.applicability,
	phase: 'tokens',
} satisfies Lens);

export default scanmeLens;
