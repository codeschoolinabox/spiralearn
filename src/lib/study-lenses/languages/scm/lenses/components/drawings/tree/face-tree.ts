import displayLeaf from '../../../../lib/shapes/display-leaf.js';
import type { Sexp, SexpPath } from '../../../../lib/skimming/types.js';
import shortenLabel from '../shorten-label.js';
import type DrawingProperties from '../types/drawing-properties.js';
import type Mark from '../types/mark.js';

import type FacedTree from './types/faced-tree.js';
import type Relation from './types/relation.js';
import type TreeFace from './types/tree-face.js';
import type TreeRoot from './types/tree-root.js';

type Properties = Pick<
	DrawingProperties,
	| 'mode'
	| 'annotations'
	| 'kinds'
	| 'expandAbbreviations'
	| 'hovered'
	| 'selected'
>;

/** A node before the pointing is resolved: its relations are still null. */
type Draft = {
	readonly id: string;
	readonly face: TreeFace;
	readonly children: ReadonlyArray<Draft>;
};

/** What the annotations say, read once. */
type Reading = {
	readonly properties: Properties;
	readonly blanks: ReadonlySet<string>;
	readonly marks: ReadonlyMap<string, Mark>;
	readonly ghosts: ReadonlyMap<string, ReadonlyMap<number, Mark>>;
};

type Base = Pick<TreeFace, 'isHead' | 'wash' | 'mark' | 'hovered' | 'selected'>;

const BLANK_LABEL = '▁▁▁▁';
const HEADLESS_LABEL = '⟨ ⟩';
const LEAF_LABEL_LENGTH = 18;
const HEAD_LABEL_LENGTH = 14;
const WASH_CAP = 5;

/**
 * Decide how every node under the roots looks, in source order, ghosts spliced
 * in and blanked branches childless.
 *
 * @remarks
 * **The walk.** Each root, in order, then each node's children in order, depth
 * first. A root's `id` is its `path`, exactly as given; a child's is its
 * parent's id, `.` and its index (`$.0` → `$.0.1`). A root kept in a
 * non-minted form (`'$.0.'`) gives its children ids in the same form
 * (`'$.0..1'`) — the shell hands a focus down only in the minted form, a
 * stated limit. A node's **depth** is its step count in the walk: a root is
 * 0, its children 1 — counted by the walk, never from the path's text, so a
 * kept `'$.0.'` root is depth 0. A node's **head** is its element 0.
 *
 * **The faces**, in this order of precedence (the first that applies):
 *
 * 1. **blank** — an annotation `{ as: 'blank' }` whose `target.path` equals
 *    the node's id: `role` `'blank'`, `label` `'▁▁▁▁'` (four U+2581) — the
 *    same for a leaf and a form, whatever it hides — `arity` null, no
 *    children.
 * 2. **empty** — the empty branch `[]`, or the leaf `'()'` (the cons shape's
 *    empty list): `role` `'empty'`, `label` `'()'`, `arity` null, no
 *    children but its ghosts — in skeleton mode too.
 * 3. **leaf** — any other leaf: `role` `'leaf'`; `label` `'•'` in skeleton
 *    mode, else the leaf's text, through `displayLeaf(text,
 *    expandAbbreviations)` where it is a head, then `shortenLabel(…, 18)`.
 * 4. **headed** — a branch whose head is a leaf other than `'()'`: `role`
 *    `'headed'`; `label` `''` in skeleton mode, `'▁▁▁▁'` where the head is
 *    blanked, else `shortenLabel(displayLeaf(head, expandAbbreviations), 14)`.
 * 5. **headless** — any other branch (its head a branch, `[]` or `'()'`):
 *    `role` `'headless'`, `label` `''` in skeleton mode, else `'⟨ ⟩'` (U+27E8,
 *    a space, U+27E9).
 *
 * A headed or headless branch has `arity` its element count (ghosts not
 * counted) and its children faced in order. Every face: `isHead` true for a
 * node at index 0 of its parent, false for a root and a ghost; `wash` its
 * depth, capped at 5 — the same under both shapes, and rebased because the
 * roots are depth 0. `lexical` and `special` come from `kinds[id]` for a leaf
 * and from `kinds[id + '.0']` (its head's) for a headed box; they are null
 * and false for every other face, in skeleton mode, for a blanked head's box,
 * and where `kinds` has no entry.
 *
 * **Marks.** An annotation with `as` a mark on an `at` target whose `path`
 * equals a faced node's id sets that face's `mark`; where several do, the
 * last in `annotations` wins (the one `mark` slot). A blank and a mark on one
 * node both apply. An annotation whose path is no faced node — under a blanked
 * branch, outside the roots, stale — draws nothing here; the shell announces a
 * stale one (`crossShape`, `'absent'`), and the rest are stated limits, drawn
 * by no drawing and announced by nothing (`../shell/stage-drawing.ts`).
 *
 * **Ghosts.** An annotation with `as` a mark on a `before` target is a ghost
 * when its `parent` is the id of a faced headed, headless or empty branch `[]`
 * that is not blanked, and its `index` is an integer from 0 to that branch's
 * element count inclusive; it is spliced into the parent's children before the
 * child at `index`, or after the last where `index` equals the count. `parent`
 * `'$'` stands for the sequence: a ghost is spliced among the roots only where
 * every root's path is `$.<i>` at its own index i (no focus), `index` from 0
 * to the root count — in an empty program index 0 only, the ghost then the
 * whole faced tree; `Tree` draws it in place of its "no forms" state
 * (`./DOCS.md` § Structural constraints, the wireframe § No forms). One
 * ghost per position: where several name the same parent and index, the
 * last in `annotations` gives its mark. Its `id` is the
 * parent's id, `~` and the index (`'$.0~1'`, `'$~0'`) — `~` is in no path, so
 * a ghost id never collides with a node's, and `sexpAt` resolves none. Its
 * face: `role` `'ghost'`, `label` `''`, `isHead` false, `arity` null, `wash`
 * its parent's depth + 1 capped (0 among the roots), `lexical` null, `special`
 * false, `hovered` and `selected` null, no children. A ghost whose parent is a
 * leaf, is blanked, is under a blanked branch or is no faced node, or whose
 * index is out of range, draws nothing, and nothing announces it: the same
 * stated limits (`../shell/stage-drawing.ts`).
 *
 * **Pointing.** For `hovered`, and separately for `selected`: where the path
 * equals some faced non-ghost node's id, each such node's relation is `'self'`
 * where its id equals the path, `'ancestor'` where the path starts with its id
 * and `.`, `'descendant'` where its id starts with the path and `.`, and null
 * otherwise; where the path is null or names no faced node — under a blanked
 * branch, outside the roots — every relation is null. Lit edges and dimming
 * are the paint's, read from these relations.
 *
 * Stated limit: with a focus on `$.0`, rootTree's root path is `$.0` at index
 * 0, so a ghost on `'$'` at index 0 or 1 is spliced beside the focused root.
 *
 * Pure. Every array, node and face is fresh, frozen with `Object.freeze`; the
 * inputs are not changed.
 */
export default function faceTree(
	roots: ReadonlyArray<TreeRoot>,
	properties: Properties,
): FacedTree {
	const reading = readAnnotations(properties);
	const nodes = roots.map((root) =>
		faceNode(root.sexp, root.path, 0, false, reading),
	);
	const sequenceGhosts = roots.every(
		(root, index) => root.path === `$.${index}`,
	)
		? reading.ghosts.get('$')
		: undefined;
	const drafts = withGhosts(nodes, '$', sequenceGhosts, 0);
	const realIds = new Set<SexpPath | null>(
		flatten(drafts)
			.filter((draft) => draft.face.role !== 'ghost')
			.map((draft) => draft.id),
	);
	return finish(drafts, {
		hovered: pointedAt(properties.hovered, realIds),
		selected: pointedAt(properties.selected, realIds),
	});
}

function readAnnotations(properties: Properties): Reading {
	const { annotations } = properties;
	const blanks = new Set(
		annotations.flatMap(({ as, target }) =>
			as === 'blank' ? [target.path] : [],
		),
	);
	const marked = annotations.flatMap(({ as, target }) =>
		as === 'blank' ? [] : [{ mark: as, target }],
	);
	// A Map built from entries keeps the last of a repeated key: the last wins.
	const marks = new Map(
		marked.flatMap(({ mark, target }) =>
			target.kind === 'at' ? [[target.path, mark] as const] : [],
		),
	);
	const ghostEntries = marked.flatMap(({ mark, target }) =>
		target.kind === 'before'
			? [{ parent: target.parent, index: target.index, mark }]
			: [],
	);
	const ghosts = new Map(
		ghostEntries.map(({ parent }) => [
			parent,
			new Map(
				ghostEntries
					.filter((entry) => entry.parent === parent)
					.map((entry) => [entry.index, entry.mark] as const),
			),
		]),
	);
	return { properties, blanks, marks, ghosts };
}

function faceNode(
	sexp: Sexp,
	id: string,
	depth: number,
	isHead: boolean,
	reading: Reading,
): Draft {
	const base: Base = {
		isHead,
		wash: Math.min(depth, WASH_CAP),
		mark: reading.marks.get(id) ?? null,
		hovered: null,
		selected: null,
	};
	if (reading.blanks.has(id)) {
		return leafDraft(id, {
			...base,
			label: BLANK_LABEL,
			role: 'blank',
			arity: null,
			lexical: null,
			special: false,
		});
	}
	if (typeof sexp === 'string') {
		return leafDraft(
			id,
			sexp === '()' ? emptyFace(base) : leafFace(sexp, id, base, reading),
		);
	}
	const children = sexp.map((child, index) =>
		faceNode(child, `${id}.${index}`, depth + 1, index === 0, reading),
	);
	return {
		id,
		face:
			sexp.length === 0 ? emptyFace(base) : branchFace(sexp, id, base, reading),
		children: withGhosts(children, id, reading.ghosts.get(id), depth + 1),
	};
}

function leafDraft(id: string, face: TreeFace): Draft {
	return { id, face, children: [] };
}

function emptyFace(base: Base): TreeFace {
	return {
		...base,
		label: '()',
		role: 'empty',
		arity: null,
		lexical: null,
		special: false,
	};
}

function leafFace(
	text: string,
	id: string,
	base: Base,
	reading: Reading,
): TreeFace {
	const { mode, kinds, expandAbbreviations } = reading.properties;
	const isSkeleton = mode === 'skeleton';
	const kind = isSkeleton ? undefined : kinds[id];
	return {
		...base,
		label: isSkeleton
			? '•'
			: shortenLabel(
					displayLeaf(text, base.isHead && expandAbbreviations),
					LEAF_LABEL_LENGTH,
				),
		role: 'leaf',
		arity: null,
		lexical: kind?.lexical ?? null,
		special: kind?.special ?? false,
	};
}

function branchFace(
	sexp: ReadonlyArray<Sexp>,
	id: string,
	base: Base,
	reading: Reading,
): TreeFace {
	const head = sexp[0];
	const { mode, kinds, expandAbbreviations } = reading.properties;
	const isSkeleton = mode === 'skeleton';
	if (typeof head !== 'string' || head === '()') {
		return {
			...base,
			label: isSkeleton ? '' : HEADLESS_LABEL,
			role: 'headless',
			arity: sexp.length,
			lexical: null,
			special: false,
		};
	}
	const headId = `${id}.0`;
	const isBlankedHead = reading.blanks.has(headId);
	const kind = isSkeleton || isBlankedHead ? undefined : kinds[headId];
	return {
		...base,
		label: headedLabel(head, isSkeleton, isBlankedHead, expandAbbreviations),
		role: 'headed',
		arity: sexp.length,
		lexical: kind?.lexical ?? null,
		special: kind?.special ?? false,
	};
}

function headedLabel(
	head: string,
	isSkeleton: boolean,
	isBlankedHead: boolean,
	expandAbbreviations: boolean,
): string {
	if (isSkeleton) return '';
	if (isBlankedHead) return BLANK_LABEL;
	return shortenLabel(
		displayLeaf(head, expandAbbreviations),
		HEAD_LABEL_LENGTH,
	);
}

/** The children, each valid ghost spliced in before the child at its index. */
function withGhosts(
	children: ReadonlyArray<Draft>,
	parentId: string,
	ghostMarks: ReadonlyMap<number, Mark> | undefined,
	ghostDepth: number,
): ReadonlyArray<Draft> {
	if (ghostMarks === undefined) return children;
	const slots: ReadonlyArray<Draft | undefined> = [...children, undefined];
	return slots.flatMap(function slotWithGhost(child, index) {
		const mark = ghostMarks.get(index);
		const ghost =
			mark === undefined ? [] : [ghostDraft(parentId, index, mark, ghostDepth)];
		return child === undefined ? ghost : [...ghost, child];
	});
}

function ghostDraft(
	parentId: string,
	index: number,
	mark: Mark,
	depth: number,
): Draft {
	return {
		id: `${parentId}~${index}`,
		face: {
			label: '',
			role: 'ghost',
			isHead: false,
			arity: null,
			wash: Math.min(depth, WASH_CAP),
			lexical: null,
			special: false,
			mark,
			hovered: null,
			selected: null,
		},
		children: [],
	};
}

function flatten(drafts: ReadonlyArray<Draft>): Draft[] {
	return drafts.flatMap((draft) => [draft, ...flatten(draft.children)]);
}

/** The pointed path, where it names a faced non-ghost node. */
function pointedAt(
	path: SexpPath | null,
	facedIds: ReadonlySet<SexpPath | null>,
): SexpPath | null {
	return facedIds.has(path) ? path : null;
}

function relationOf(id: string, path: SexpPath | null): Relation | null {
	if (path === null) return null;
	if (id === path) return 'self';
	if (path.startsWith(`${id}.`)) return 'ancestor';
	if (id.startsWith(`${path}.`)) return 'descendant';
	return null;
}

/** Fresh, frozen nodes with the relations to the pointed paths filled in. */
function finish(
	drafts: ReadonlyArray<Draft>,
	pointed: { hovered: SexpPath | null; selected: SexpPath | null },
): FacedTree {
	return Object.freeze(drafts.map((draft) => finishNode(draft, pointed)));
}

function finishNode(
	draft: Draft,
	pointed: { hovered: SexpPath | null; selected: SexpPath | null },
): FacedTree[number] {
	const isGhost = draft.face.role === 'ghost';
	return Object.freeze({
		id: draft.id,
		face: Object.freeze({
			...draft.face,
			hovered: isGhost ? null : relationOf(draft.id, pointed.hovered),
			selected: isGhost ? null : relationOf(draft.id, pointed.selected),
		}),
		children: finish(draft.children, pointed),
	});
}
