import type LeavesByPath from '../../../../lib/shapes/types/leaves-by-path.js';
import type Shape from '../../../../lib/shapes/types/shape.js';
import type {
	ConsSequence,
	ConsSpansByPath,
	SexpSequence,
	SkimResult,
	SpansByPath,
} from '../../../../lib/skimming/types.js';

/**
 * What one skim of a source — or a synthetic tree — decides for a drawing, in
 * the chosen shape.
 *
 * @remarks
 * `tree` and `spans` are in the shape `shape` names; under cons, the cons shape
 * re-shaped so a generic drawing can draw it. `cons` is always present: read
 * from the source where there is one, derived from the tree where there is not
 * — a synthetic tree's pairs are drawn from the tree too. `consSpans` is null
 * where `cons` was derived. For a synthetic tree, `source` and `spans` are
 * null, `failures` and `kinds` are empty: nothing can be lexed, and guessing
 * from leaf text is the retired regex. In skeleton mode `kinds` is empty and,
 * under cons, `cons` is the one derived from the tree, so nothing of the real
 * source leaks. `kinds` is keyed in the grammar of `shape`: the leaves are
 * classified in the elements grammar, where a head is a head, and under cons
 * each key is crossed by span; a leaf with no element answer — the empty-list
 * terminator, a dot — has no class.
 */
type SourceFacts = {
	readonly tree: SexpSequence;
	readonly spans: SpansByPath | null;
	readonly source: string | null;
	readonly failures: ReadonlyArray<SkimResult['failures'][number]>;
	readonly kinds: LeavesByPath;
	readonly cons: ConsSequence;
	readonly consSpans: ConsSpansByPath | null;
	readonly shape: Shape;
};

export default SourceFacts;
