import type DrawingMode from '../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../lib/shapes/types/shape.js';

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
 * mutated. The result is a fresh record, frozen with `freezeInPlace`; an empty
 * `kinds` is a fresh frozen record on a null prototype, as `LeavesByPath`
 * requires, and so is a crossed one.
 *
 * Skimming the source a second time (rule 1) is a real cost, paid in either
 * shape wherever there is a source and `mode` is `'full'`: the elements skim
 * is handed in, the cons skim is not. Crossing the classes under cons (rule 7)
 * scans the cons spans twice per leaf, quadratic in the source. The shell
 * gathers again only when the origin, the shape or the mode changes (`DOCS.md`
 * § Execution phases).
 */
export default function gatherSourceFacts(
	_origin: Origin,
	_shape: Shape,
	_mode: DrawingMode,
): SourceFacts {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
