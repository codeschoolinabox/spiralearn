import freezeInPlace from '../../../../../lib/utils/freeze-in-place.js';
import classifyLeaves from '../../../lib/shapes/classify-leaves.js';
import consAsSexp from '../../../lib/shapes/cons-as-sexp.js';
import consFromTree from '../../../lib/shapes/cons-from-tree.js';
import consSpansAsSpans from '../../../lib/shapes/cons-spans-as-spans.js';
import crossPath from '../../../lib/shapes/cross-path.js';
import type CrossingSide from '../../../lib/shapes/types/crossing-side.js';
import type DrawingMode from '../../../lib/shapes/types/drawing-mode.js';
import type LeafClass from '../../../lib/shapes/types/leaf-class.js';
import type LeavesByPath from '../../../lib/shapes/types/leaves-by-path.js';
import type Shape from '../../../lib/shapes/types/shape.js';
import skimCons from '../../../lib/skimming/skim-cons.js';
import type { SexpPath, SkimResult } from '../../../lib/skimming/types.js';

import type Origin from './types/origin.js';
import type SourceFacts from './types/source-facts.js';

/**
 * Give a drawing what one skim of a source, or a synthetic tree, decides in
 * the chosen shape and mode.
 *
 * @remarks
 * The **elements side** is the origin's own: for a source, `origin.skim`'s
 * `tree`, `spans` and `failures`; for a synthetic tree, `origin.tree`, no
 * spans and no failures. The rules, each deciding one field:
 *
 * 1. **`cons`** — read from the source, `skimCons(origin.source).tree`, where
 *    there is a source and `mode` is `'full'`; otherwise — a synthetic tree, or
 *    `'skeleton'` mode with or without a source — derived from the elements
 *    tree, `consFromTree`. Present in every case, in either shape.
 * 2. **`consSpans`** — `skimCons(origin.source).spans` where `cons` was read,
 *    `null` where it was derived.
 * 3. **`tree`** — in `'elements'`, the elements tree; in `'cons'`,
 *    `consAsSexp(cons)`.
 * 4. **`spans`** — in `'elements'`, the elements spans (`null` for a synthetic
 *    tree); in `'cons'`, `consSpansAsSpans(consSpans)`, or `null` where
 *    `consSpans` is.
 * 5. **`source`** — `origin.source`: the text for a source, `null` for a
 *    synthetic tree, whatever the shape and mode.
 * 6. **`failures`** — for a source, the failures of the skim the drawn tree
 *    came from: in `'cons'` with `cons` read (rule 1), the cons skim's, which
 *    add what the cons reader refuses around a dot (`'misplaced-dot'`, a
 *    prefix left dangling before one); otherwise the handed skim's. Empty for
 *    a synthetic tree.
 * 7. **`kinds`** — empty where there is no source or `mode` is `'skeleton'`.
 *    Otherwise the leaves are classified in the elements grammar,
 *    `classifyLeaves(origin.source, elements tree, elements spans)`, so a head
 *    is a head: `define` in `(list define)` stays unspecial. In `'elements'`
 *    that record is `kinds`. In `'cons'` each of its paths is crossed by
 *    `crossPath` from the elements side to the cons side (`tree` and `spans`
 *    of rules 3–4), and the class is kept under the crossed path; a path that
 *    declines is dropped, so a cons leaf with no element answer — the
 *    synthesized `'()'` terminator — has no class, nor has a written `()`,
 *    whose element answer is a branch rather than a leaf; and the dot, which
 *    is a leaf in the elements grammar only, is never a key.
 * 8. **`shape`** — the `shape` argument.
 *
 * Identity: in `'elements'`, `tree` and `spans` are the origin's own values,
 * not copies, and `failures` is the handed skim's array (a fresh frozen empty
 * array for a synthetic tree), so a caller can memoize on them.
 *
 * Pure: the same arguments give equal results, and the origin is never
 * mutated. The result is a fresh record, frozen with `Object.freeze`: every
 * field in it is already frozen by its maker but a synthetic tree, which is the
 * caller's and is handed back unfrozen if it came so; an empty `kinds` is a
 * fresh frozen record on a null prototype, as `LeavesByPath` requires, and so
 * is a crossed one.
 *
 * Skimming the source a second time (rule 1) is a real cost, paid in either
 * shape wherever there is a source and `mode` is `'full'`: the elements skim
 * is handed in, the cons skim is not. Crossing the classes under cons (rule 7)
 * scans the cons spans twice per leaf, quadratic in the source. The shell
 * gathers again only when the origin, the shape or the mode changes (`DOCS.md`
 * § Execution phases).
 */
export default function gatherSourceFacts(
	origin: Origin,
	shape: Shape,
	mode: DrawingMode,
): SourceFacts {
	const { source } = origin;
	const elementsTree = source === null ? origin.tree : origin.skim.tree;
	const elementsSpans = source === null ? null : origin.skim.spans;

	// Rules 1 and 2: the cons shape is read only where there is a source and
	// the mode is full.
	const read = source !== null && mode === 'full' ? skimCons(source) : null;
	const cons = read === null ? consFromTree(elementsTree) : read.tree;
	const consSpans = read === null ? null : read.spans;

	// Rules 3 and 4: the drawn side, in the shape's own terms.
	const consSide: CrossingSide | null =
		shape === 'cons' && read !== null
			? { tree: consAsSexp(read.tree), spans: consSpansAsSpans(read.spans) }
			: null;
	const tree =
		shape === 'cons' ? (consSide?.tree ?? consAsSexp(cons)) : elementsTree;
	const spans = shape === 'cons' ? (consSide?.spans ?? null) : elementsSpans;

	return Object.freeze({
		tree,
		spans,
		source,
		failures: failuresOf(origin, shape === 'cons' ? read : null),
		kinds: kindsOf(origin, mode, consSide),
		cons,
		consSpans,
		shape,
	} satisfies SourceFacts);
}

// Rule 6.
function failuresOf(
	origin: Origin,
	read: ReturnType<typeof skimCons> | null,
): SkimResult['failures'] {
	if (origin.source === null) return freezeInPlace([]);
	return read === null ? origin.skim.failures : read.failures;
}

// Rule 7. `consSide` is the drawn cons side, present exactly under cons where
// the cons shape was read.
function kindsOf(
	origin: Origin,
	mode: DrawingMode,
	consSide: CrossingSide | null,
): LeavesByPath {
	if (origin.source === null || mode === 'skeleton') {
		return freezeInPlace(emptyKinds());
	}

	const { tree, spans } = origin.skim;
	const byElements = classifyLeaves(origin.source, tree, spans);
	if (consSide === null) return byElements;
	const side: CrossingSide = consSide;

	function crossedEntry([path, leafClass]: readonly [
		string,
		LeafClass | undefined,
	]): ReadonlyArray<readonly [string, LeafClass | undefined]> {
		const crossing = crossPath(path, { tree, spans }, side);
		return crossing.kind === 'crossed' ? [[crossing.path, leafClass]] : [];
	}

	const crossed = Object.entries(byElements).flatMap(crossedEntry);
	return freezeInPlace(
		Object.assign(emptyKinds(), Object.fromEntries(crossed)),
	);
}

function emptyKinds(): Record<SexpPath, LeafClass | undefined> {
	return Object.create(null) as Record<SexpPath, LeafClass | undefined>;
}
