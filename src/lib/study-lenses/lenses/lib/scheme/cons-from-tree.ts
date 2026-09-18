import type {
	ConsSequence,
	SexpSequence,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Derive cons cells from an element tree that has no source behind it.
 *
 * @remarks
 * A synthetic tree — a tree the exercise generated, a learner's half-built
 * construction — was never typed, so the reader has nothing to fold. The
 * right-nested derivation is EXACT for such a tree, because an element array
 * cannot express an improper tail: every list it can describe is proper.
 *
 * It is also what a drawing in skeleton mode must use even where a source does
 * exist. A skeleton derived from the real cons shape would carry spans that
 * the distractors beside it cannot have, and anything derived from the real
 * source is a tell.
 */
export default function consFromTree(_tree: SexpSequence): ConsSequence {
	throw new Error('consFromTree: not implemented');
}
