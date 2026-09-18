import type {
	SexpSequence,
	SpansByPath,
} from '../../../lib/scheming/skimming/types.js';

import type { LeavesByPath } from './types.js';

/**
 * Say what each leaf IS, by asking the real lexer.
 *
 * @remarks
 * A prototype was retired for colouring leaves with a hand-rolled regex, which
 * implies a lexical judgement the reader deliberately refuses to publish. That
 * reason stands — never invent a classification — but the lexer already
 * publishes one, authoritatively, for the same characters. So this asks it, and
 * maps each token's span back to the leaf path that owns it.
 *
 * ⚠ **THIS RE-LEXES. It does not re-parse.** The element reader already ran the
 * same scan and threw the kinds away by posture, so a second full lexical pass
 * happens here on every call. That is a real cost and it is stated rather than
 * hidden; the alternative is a hand-rolled classifier, which is the one thing
 * this module may not do. If the reader ever publishes kinds on its public
 * surface, this function becomes a lookup and the pass disappears.
 *
 * ⚠ It reaches into `lib/scheming/lib/lexing/`, a sub-tier that documents itself
 * as closed to outsiders and that no linter protects. It does so under a
 * recorded human ruling — see that directory's README.
 *
 * TWO CHANNELS, not one union. The lexer's kind passes through untouched;
 * `special` is a separate, position-sensitive editorial flag, so a leaf can be
 * both a symbol and a special form and a drawing can read either. Position
 * matters: `(define x 1)` marks `define` and `(list define)` does not.
 *
 * The mapping from the lexer's ten kinds is TOTAL and stated in the
 * implementation — never a cast. A token kind with no leaf counterpart (a
 * delimiter, a datum comment) simply owns no leaf.
 *
 * **RETURNS AN EMPTY RESULT WHERE THERE IS NO SOURCE.** A synthetic tree — one
 * the learner or the exercise generated — was never typed and cannot be lexed.
 * Degrading to structure-only colouring is correct; guessing from the leaf text
 * is the retired regex again, and in an exercise that hides one real tree among
 * synthetic ones it is also a tell no synthetic tree can have.
 */
export default function classifyLeaves(
	_source: string | null,
	_tree: SexpSequence,
	_spans: SpansByPath | null,
): LeavesByPath {
	throw new Error('classifyLeaves: not implemented');
}
