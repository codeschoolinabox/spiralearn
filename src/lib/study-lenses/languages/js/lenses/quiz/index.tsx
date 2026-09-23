/**
 * The `quiz` lens — default-exports the frozen `Lens` object the
 * composition root imports by reference. See `./README.md` § UI
 * structure for the DOM contract and `./DOCS.md` for the sketch.
 */

import type { ReactElement } from 'react';

import type {
	Lens,
	LensProperties,
} from '../../../../contracts/lenses/types.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

import quizCore from './core.js';

/**
 * The quiz surface: the program drawn once, read-only and un-colorized,
 * every syntax element in it clickable; beside it the picked element's
 * questions, the active question's answering controls, and its verdict.
 *
 * May assume this lens's applicability held over the embodiment's facts;
 * mounting it otherwise is a consumer bug, so it carries no refusal arm
 * and there is no unserviceable-program notice anywhere in this module.
 *
 * @remarks Holds every piece of learner state across renders — the pick,
 *   which question is selected, the verdicts earned within this pick, the
 *   staged selection, and what has been mastered — and the pure layer
 *   holds none of it. The three lifetimes differ and the difference is
 *   the design (`./README.md` § The reset matrix): a verdict belongs to
 *   a pick, a staged selection to a selection within one, and mastery to
 *   the mount.
 *
 *   Whether the program is **armed** — whether a click in it is an answer
 *   rather than a pick — is **derived** from the active question's own
 *   gesture and its not yet having a verdict. There is no stored phase,
 *   and adding one would create state that can disagree with the tab.
 */
function QuizMain(_properties: LensProperties): ReactElement | null {
	throw new Error('quiz main: not implemented');
}

/**
 * The lens object — the module's identity. Frozen at construction (the
 * consumer-facing freeze boundary); the composition root imports it by
 * reference and keys it by `name`.
 *
 * `label` is what a learner reads where this lens is offered, authored
 * for this surface rather than lifted from the README's first sentence:
 * `name` is machine vocabulary and no surface may draw it. ⚠ _element_
 * is narrower here than in the `../spellme/` family, which uses the same
 * word for a different partition of the same program — the homonym is
 * resolved in `./README.md` § Glossary.
 *
 * `phase` declares the **pedagogical target**, not which facts are read:
 * this lens consumes the syntax tree and teaches understanding of the
 * program's text surface.
 *
 * `config` is present because this lens declares a key it does not yet
 * consume (`./types.ts` `QuizLensConfig`). No `recommend`: this lens
 * proposes no next study step, and the optional field is omitted rather
 * than implemented as an empty result.
 */
const quizLens = freezeInPlace({
	name: 'quiz',
	label: 'answer for each element',
	main: QuizMain,
	applicability: quizCore.applicability,
	config: quizCore.config,
	phase: 'source',
} satisfies Lens);

export default quizLens;
