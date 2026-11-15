import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type {
	Sexp,
	SexpPath,
	SexpSequence,
	SpansByPath,
} from '../skimming/types.js';

import type Residue from './types/residue.js';
import type SourceIndex from './types/source-index.js';

/**
 * Decide which sexp owns each character of the source, and how deep it sits.
 *
 * @remarks
 * Fills a per-character array in PRE-ORDER, so a child overwrites its parent and
 * each slot ends up holding the INNERMOST owner. Characters owned by nobody stay
 * `null` and must render inert rather than being attributed to a neighbour.
 *
 * WHAT IS ACTUALLY UNOWNED is narrower than it first appears, and the
 * correction matters to every drawing made over the text:
 *
 * - comments and the whitespace between top-level forms ARE `null` —
 *   `'(a b) ; note'` leaves indices 5..11 unowned;
 * - a dropped `'` prefix is NOT `null` when it sits inside a form, because the
 *   enclosing branch's span covers it: `"(a ')"` gives index 3 to `$.0`. Only a
 *   TOP-LEVEL dropped prefix is unowned.
 *
 * ⚠ So **ownership does not answer what the reader kept**, and an earlier draft
 * of this module conflated the two. A dropped character has an owner exactly as
 * a bracket does. The residue channel answers the second question separately —
 * see `Residue` in `./types/residue.js`.
 *
 * Highlighting from this index is by **offset containment, not path prefix**.
 * Prefix happens to work for inner whitespace; containment is the honest rule.
 *
 * `depth` advances only for branches, so a leaf's characters carry the depth of
 * the form enclosing them. A quoted form genuinely IS a level: in
 * `(display '(1 2 (3 4)))` the paren after the quote is depth 3, not 2.
 *
 * Salvaged from a prototype that was retired for an unrelated defect; this index
 * was the one thing worth keeping out of it.
 */
export default function indexSource(
	source: string,
	tree: SexpSequence,
	spans: SpansByPath,
): SourceIndex {
	const owner: Array<SexpPath | null> = Array.from(
		{ length: source.length },
		() => null,
	);
	const depth: number[] = Array.from({ length: source.length }, () => 0);
	const isSexp: boolean[] = Array.from({ length: source.length }, () => false);
	const paths: SexpPath[] = [];
	let deepest = 0;

	function step(sexp: Sexp, path: SexpPath, level: number): void {
		paths.push(path);
		if (level > deepest) deepest = level;

		const span = spans[path];
		if (span === undefined) {
			descend(sexp, path, level);
			return;
		}

		for (let at = span.start; at < span.end; at += 1) {
			owner[at] = path;
			if (typeof sexp !== 'string') depth[at] = level + 1;
		}

		// A leaf IS its slice. A branch's own printed form is only its delimiters.
		if (typeof sexp === 'string') {
			for (let at = span.start; at < span.end; at += 1) isSexp[at] = true;
		} else {
			markDelimiters(source, spans, sexp, path, span, isSexp);
		}

		descend(sexp, path, level);
	}

	function descend(sexp: Sexp, path: SexpPath, level: number): void {
		if (typeof sexp === 'string') return;
		for (const [index, child] of sexp.entries()) {
			step(child, `${path}.${index}`, level + 1);
		}
	}

	for (const [index, sexp] of tree.entries()) step(sexp, `$.${index}`, 0);

	const residue = residueOf(source, owner, isSexp);

	return freezeInPlace({ owner, depth, residue, paths, deepest });
}

/**
 * What the reader made of each character.
 *
 * @remarks
 * **Whitespace inherits its surroundings** (human ruling 2026-09-18): it is
 * discarded only when what stands on BOTH sides of it was discarded. So the
 * space separating two kept sexps is accounted for, and the spaces inside a
 * comment are not — which is what makes a comment ONE run rather than a run with
 * holes punched through it where its spaces fall.
 *
 * That consequence is the whole reason for the rule. An earlier version counted
 * every inner blank as accounted for; it reproduced the bench's published count,
 * and it would have made a drawing paint `; kept nothing` as two dropped runs
 * with a KEPT gap in the middle — leaving each of nine lenses to merge the runs
 * itself, which is the duplication this channel exists to end.
 *
 * Measured under this rule: `(a ; kept nothing\n b)` is **14 dropped, 0 inert**
 * — the comment entire, its own spaces included, while the two blanks flanking
 * it are `'sexp'`, each having a kept leaf on one side. `(a b)` is **0
 * dropped**. `(a ')` is **1**, the discarded prefix.
 */
function residueOf(
	source: string,
	owner: ReadonlyArray<SexpPath | null>,
	isSexp: ReadonlyArray<boolean>,
): Residue[] {
	const base = owner.map((_, at) => baseResidueAt(owner, isSexp, at));
	return base.map((verdict, at) => settleBlank(source, base, verdict, at));
}

/** One character's verdict, before whitespace is settled. */
function baseResidueAt(
	owner: ReadonlyArray<SexpPath | null>,
	isSexp: ReadonlyArray<boolean>,
	at: number,
): Residue {
	if (owner[at] === null) return 'inert';
	if (isSexp[at] === true) return 'sexp';
	return 'dropped';
}

/** A blank is discarded only when both sides of it were. */
function settleBlank(
	source: string,
	base: ReadonlyArray<Residue>,
	verdict: Residue,
	at: number,
): Residue {
	if (verdict === 'inert') return verdict;
	if ((source[at] ?? '').trim() !== '') return verdict;
	const enclosed =
		nextIsDropped(source, base, at, -1) && nextIsDropped(source, base, at, 1);
	if (enclosed) return 'dropped';
	return 'sexp';
}

/** Was the nearest non-blank character in this direction discarded? */
function nextIsDropped(
	source: string,
	base: ReadonlyArray<Residue>,
	at: number,
	step: number,
): boolean {
	for (let next = at + step; next >= 0 && next < base.length; next += step) {
		if ((source[next] ?? '').trim() === '') continue;
		return base[next] === 'dropped';
	}
	return false;
}

/**
 * Mark a branch's own printed form: its delimiters, and nothing else.
 *
 * @remarks
 * An uncovered character anywhere else inside the span is something the reader
 * discarded — an inner comment, or a prefix with no datum after it, as in
 * `(a ')` where index 3 is owned by the enclosing branch and still dropped.
 */
function markDelimiters(
	source: string,
	spans: SpansByPath,
	sexp: ReadonlyArray<Sexp>,
	path: SexpPath,
	span: { readonly start: number; readonly end: number },
	isSexp: boolean[],
): void {
	const covered = coveredByChildren(spans, sexp, path, span);
	for (const at of [span.start, span.end - 1]) {
		if (at < span.start || at >= span.end) continue;
		if (covered[at - span.start]) continue;
		if ((source[at] ?? '').trim() === '') continue;
		isSexp[at] = true;
	}
}

/** Which characters of a branch's span belong to one of its children. */
function coveredByChildren(
	spans: SpansByPath,
	sexp: ReadonlyArray<Sexp>,
	path: SexpPath,
	span: { readonly start: number; readonly end: number },
): boolean[] {
	const covered: boolean[] = Array.from(
		{ length: span.end - span.start },
		() => false,
	);
	for (const [index] of sexp.entries()) {
		const child = spans[`${path}.${index}`];
		if (!child) continue;
		const from = Math.max(child.start, span.start);
		const to = Math.min(child.end, span.end);
		for (let at = from; at < to; at += 1) covered[at - span.start] = true;
	}
	return covered;
}
