/**
 * The `socratize` lens — default-exports the frozen `Lens` object the
 * composition root imports by reference. See `./README.md` § UI structure
 * for the DOM contract and `./DOCS.md` for the sketch.
 */

import type { ReactElement } from 'react';

import type {
	Lens,
	LensProperties,
} from '../../../../contracts/lenses/types.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

import socratizeCore from './core.js';

/**
 * The socratize surface: the program drawn once and in place, read-only and
 * un-colorized, as one pressable piece per published element; the panel a
 * pick opens, with its strip only where the pick resolved more than one
 * question and one card for the active tab; the shelf, wherever the program
 * has whole-program questions; and the neutral notice, only where the model
 * is empty.
 *
 * The active question's anchor is marked on the program as a run of whole
 * pieces, and it is the only signal drawn there. Reading a shelf card marks
 * nothing — a whole-program anchor spans the source, and marking it would
 * turn the program one colour and invert the claim.
 *
 * May assume this lens's applicability held over the embodiment's facts;
 * mounting it otherwise is a consumer bug, so it carries no refusal arm.
 *
 * @remarks Holds the pick, the active tab and the revealed depths across
 *   renders, per `./DOCS.md` § Structural constraints — the pure layer
 *   never holds state. Narrows the resolved configuration here as well as
 *   in the factory, because the prop is the wide open-shape record and a
 *   host may mount this component with one the factory never saw.
 */
function SocratizeMain(_properties: LensProperties): ReactElement | null {
	throw new Error('socratize main: not implemented');
}

/**
 * The lens object — the module's identity. Frozen at construction (the
 * consumer-facing freeze boundary); the composition root imports it by
 * reference and keys it by `name`.
 *
 * `label` is what a learner reads where this lens is offered, authored for
 * this surface rather than lifted from the README's first sentence: `name`
 * is machine vocabulary and no surface may draw it. It carries no contract
 * vocabulary — no *lens*, no *register*, no *rung* — because a learner who
 * never read this package's glossary has to understand it.
 *
 * `phase` declares the **pedagogical target**, not which facts are read:
 * this lens consumes the syntax tree and the scope environment through its
 * engine, and teaches understanding of the source.
 *
 * `config` is **present** — one knob, and a factory rather than a record,
 * because the kind's factory field is what fills defaults. `recommend` is
 * **absent**: this lens proposes no next study step, and the optional field
 * is omitted rather than implemented as an empty result (`./README.md`
 * § The lens object).
 */
const socratizeLens = freezeInPlace({
	name: 'socratize',
	label: 'ask why the code is written this way',
	main: SocratizeMain,
	applicability: socratizeCore.applicability,
	config: socratizeCore.config,
	phase: 'source',
} satisfies Lens);

export default socratizeLens;
