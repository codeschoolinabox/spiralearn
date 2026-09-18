/**
 * @file shape-match — strip every lexeme, keep only the shape, pick the match.
 *
 * ONE HALF OF A MATCHED PAIR. `match-the-code--proto-1` is the mirror image:
 * there the question is a shape and the options are code; here the question is
 * code and the options are shapes. The two files are deliberately built to the
 * same anatomy — same task sentence shape, same status line, same three knobs
 * in the same order, same one-divergence-at-a-time feedback, same reveal — so a
 * learner who has done one recognises the other on sight. Where they differ,
 * they differ because the exercise differs, and the difference is commented.
 *
 * The student reads the source and picks, out of 4–6 anonymous skeletons, the
 * one that is actually `skim.tree` with all its text removed. Every wrong
 * candidate is the truth plus N applied structural edits, so "wrong" always has
 * a nameable reason and a locatable place — which is what the feedback shows.
 *
 * The whole exercise lives on ONE derived type:
 *
 *     type Skel = readonly Skel[] | null      // null is a leaf; an array is a branch
 *
 * which is `Sexp` with the strings thrown away. Everything below — mutation,
 * dedupe and diff — is a function on that one type.
 *
 * WAVE 2: the picture is not this file's business. A candidate skeleton is
 * handed to the chosen `View` as an ordinary `SexpSequence` in `mode:
 * 'skeleton'` with `spans: null` and `source: null` — nobody ever typed these
 * trees — so the same round can be compared as boxes, a tree, an icicle or a
 * chain of pairs without touching the distractor engine.
 *
 * WAVE 3: the frame is not this file's business either. `harness/shell/` owns
 * the task line, the status line, the trail, the feedback slot, the knobs and
 * the help; this file owns the pictures and the sentences. The old header of
 * chips, the old inline `why` list, the old view picker and the old legend
 * paragraph are gone — deleted, not moved.
 *
 * WHAT CHANGED AND WHY, measured:
 *   - the issue LIST was capped at four; the MARKS were not. A card with two
 *     interacting edits came back with up to fourteen red nodes and its author
 *     called that "honest and useless". Exactly ONE divergence is marked now —
 *     the leading one in reading order — and the rest are disclosed.
 *   - the `difficulty` slider was a dead four-band step over three independent
 *     quantities. They are three declared knobs now.
 *   - some wrong cards can show no mark at all, because their only fault is a
 *     form that is MISSING and the contract's marks are keyed by paths. First
 *     measured at 75 of 720 (10.4%); re-measured over 5,760 wrong cards at 626
 *     (10.9%). That is not hidden: it is said in words, and `placeOf` keeps the
 *     three reasons a mark can be impossible apart, because they need three
 *     different sentences.
 */

import { useEffect, useMemo, useState } from 'react';

import type {
	Proto,
	ProtoProperties,
	Sexp,
	SexpPath,
	SexpSequence,
	View,
} from '../../harness/contract.js';
import { makeRandom } from '../../harness/contract.js';
import { Disclosure, Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';
import type { Feedback, Knob, KnobValue } from '../../harness/shell/index.js';

// ── the skeleton type ────────────────────────────────────────────────────────

type Skel = readonly Skel[] | null;

const isBranch = (skel: Skel): skel is readonly Skel[] => skel !== null;

const skelOf = (sexp: Sexp): Skel => (typeof sexp === 'string' ? null : sexp.map(skelOf));

/**
 * A skeleton as a tree a view can draw. The leaf text is a placeholder that no
 * view is allowed to show: `mode: 'skeleton'` means every leaf is one identical
 * mark. It exists only because `Sexp`'s leaf case is `string`.
 */
const SKELETON_LEAF = '•';

const sexpOfSkel = (skel: Skel): Sexp =>
	skel === null ? SKELETON_LEAF : skel.map(sexpOfSkel);

/** The root skeleton is always the sequence of forms, never a bare leaf. */
const treeOfSkel = (skel: Skel): SexpSequence =>
	skel === null ? [SKELETON_LEAF] : skel.map(sexpOfSkel);

/** Canonical string for dedupe and for child alignment. `(..)` vs `.` */
const signature = (skel: Skel): string =>
	skel === null ? '.' : '(' + skel.map(signature).join('') + ')';

const nodeCount = (skel: Skel): number =>
	skel === null ? 1 : 1 + skel.reduce((total, kid) => total + nodeCount(kid), 0);

/** Every address in the tree, root included, filtered by kind. */
const addresses = (root: Skel, want: 'all' | 'branch' | 'leaf'): number[][] => {
	const found: number[][] = [];
	const step = (node: Skel, path: number[]) => {
		const branch = isBranch(node);
		if (want === 'all' || (want === 'branch') === branch) found.push(path);
		if (branch) node.forEach((kid, index) => step(kid, [...path, index]));
	};
	step(root, []);
	return found;
};

const nodeAt = (root: Skel, path: number[]): Skel =>
	path.reduce<Skel>((node, index) => (node as readonly Skel[])[index]!, root);

const replaceAt = (root: Skel, path: number[], make: (node: Skel) => Skel): Skel => {
	if (path.length === 0) return make(root);
	const kids = (root as readonly Skel[]).slice();
	kids[path[0]!] = replaceAt(kids[path[0]!]!, path.slice(1), make);
	return kids;
};

function choose<T>(random: () => number, items: T[]): T | undefined {
	return items.length === 0 ? undefined : items[Math.floor(random() * items.length)];
}

// ── mutations: how a distractor is made ──────────────────────────────────────

type Mutation = {
	readonly name: string;
	/** `undefined` means "not applicable to this shape". */
	readonly apply: (root: Skel, random: () => number) => Skel | undefined;
};

const spliceKids = (
	root: Skel,
	parent: number[],
	edit: (kids: Skel[]) => void,
): Skel =>
	replaceAt(root, parent, (node) => {
		const kids = (node as readonly Skel[]).slice();
		edit(kids);
		return kids;
	});

/** Single plausible edits — one of these is what "one edit away" means. */
const NEAR: ReadonlyArray<Mutation> = [
	{
		name: 'a leaf became a one-element branch',
		apply: (root, random) => {
			const path = choose(random, addresses(root, 'leaf'));
			return path && replaceAt(root, path, () => [null]);
		},
	},
	{
		name: 'a one-element branch became a leaf',
		apply: (root, random) => {
			const path = choose(
				random,
				addresses(root, 'branch').filter(
					(candidate) => candidate.length > 0 && (nodeAt(root, candidate) as readonly Skel[]).length <= 1,
				),
			);
			return path && replaceAt(root, path, () => null);
		},
	},
	{
		name: 'one nesting level was flattened away',
		apply: (root, random) => {
			const path = choose(random, addresses(root, 'branch').filter((candidate) => candidate.length > 0));
			if (!path) return undefined;
			const inner = nodeAt(root, path) as readonly Skel[];
			return spliceKids(root, path.slice(0, -1), (kids) => {
				kids.splice(path[path.length - 1]!, 1, ...inner);
			});
		},
	},
	{
		name: 'one extra nesting level was added',
		apply: (root, random) => {
			const path = choose(random, addresses(root, 'all').filter((candidate) => candidate.length > 0));
			return path && replaceAt(root, path, (node) => [node]);
		},
	},
	{
		name: 'two siblings were grouped together',
		apply: (root, random) => {
			const path = choose(
				random,
				addresses(root, 'branch').filter((candidate) => (nodeAt(root, candidate) as readonly Skel[]).length >= 2),
			);
			if (!path) return undefined;
			const width = (nodeAt(root, path) as readonly Skel[]).length;
			const at = Math.floor(random() * (width - 1));
			return spliceKids(root, path, (kids) => {
				kids.splice(at, 2, [kids[at]!, kids[at + 1]!]);
			});
		},
	},
	{
		name: 'a subtree moved one position over',
		apply: (root, random) => {
			const options: Array<{ path: number[]; at: number }> = [];
			addresses(root, 'branch').forEach((path) => {
				const kids = nodeAt(root, path) as readonly Skel[];
				for (let at = 0; at + 1 < kids.length; at += 1) {
					if (signature(kids[at]!) !== signature(kids[at + 1]!)) options.push({ path, at });
				}
			});
			const picked = choose(random, options);
			if (!picked) return undefined;
			return spliceKids(root, picked.path, (kids) => {
				const held = kids[picked.at]!;
				kids[picked.at] = kids[picked.at + 1]!;
				kids[picked.at + 1] = held;
			});
		},
	},
	{
		name: 'one leaf was dropped',
		apply: (root, random) => {
			const path = choose(random, addresses(root, 'leaf'));
			if (!path) return undefined;
			return spliceKids(root, path.slice(0, -1), (kids) => {
				kids.splice(path[path.length - 1]!, 1);
			});
		},
	},
	{
		name: 'one leaf was added',
		apply: (root, random) => {
			const path = choose(random, addresses(root, 'branch'));
			if (!path) return undefined;
			return spliceKids(root, path, (kids) => {
				kids.splice(Math.floor(random() * (kids.length + 1)), 0, null);
			});
		},
	},
];

/** Loud edits — used only at low difficulty, where wrong should be obvious. */
const FAR: ReadonlyArray<Mutation> = [
	{
		name: 'a whole branch collapsed into a leaf',
		apply: (root, random) => {
			const path = choose(
				random,
				addresses(root, 'branch').filter(
					(candidate) => candidate.length > 0 && (nodeAt(root, candidate) as readonly Skel[]).length >= 2,
				),
			);
			return path && replaceAt(root, path, () => null);
		},
	},
	{
		name: 'a leaf exploded into a three-element branch',
		apply: (root, random) => {
			const path = choose(random, addresses(root, 'leaf'));
			return path && replaceAt(root, path, () => [null, null, null]);
		},
	},
	{
		name: 'a subtree was relocated to another branch',
		apply: (root, random) => {
			const from = choose(random, addresses(root, 'all').filter((candidate) => candidate.length > 0));
			if (!from) return undefined;
			const held = nodeAt(root, from);
			const pruned = spliceKids(root, from.slice(0, -1), (kids) => {
				kids.splice(from[from.length - 1]!, 1);
			});
			const to = choose(random, addresses(pruned, 'branch'));
			if (!to) return undefined;
			return spliceKids(pruned, to, (kids) => {
				kids.splice(Math.floor(random() * (kids.length + 1)), 0, held);
			});
		},
	},
];

// ── difficulty: three knobs, never one step function ─────────────────────────

/** What a round is built to. Derived from the knobs, never from a bare number. */
type Plan = {
	readonly edits: number;
	readonly wanted: number;
	readonly loud: boolean;
};

/**
 * THE KNOBS, and finding #1 for this proto specifically.
 *
 * The old `difficulty` slider was a FOUR-BAND STEP FUNCTION over three
 * quantities that are not the same quantity — how far a near miss is, whether
 * loud edits are in the pool at all, and how many cards there are. They could
 * only move in lockstep, and on a small source the whole slider was inert,
 * because a shape with few nodes has no distinct near misses at any band.
 *
 * `match-the-code--proto-1`, this exercise's mirror image, declares the same
 * three: `edits`, its own middle knob, `candidates`. Same names, same order.
 */
type Settings = {
	readonly edits: number;
	readonly loud: boolean;
	readonly candidates: number;
};

/** The four old bands, preserved exactly — now a STARTING POINT, not the space. */
const defaultsFor = (difficulty: number): Settings =>
	difficulty >= 75
		? { edits: 1, loud: false, candidates: 6 }
		: difficulty >= 45
			? { edits: 2, loud: false, candidates: 5 }
			: difficulty >= 20
				? { edits: 3, loud: true, candidates: 5 }
				: { edits: 4, loud: true, candidates: 4 };

const planOf = (settings: Settings): Plan => ({
	edits: settings.edits,
	wanted: settings.candidates,
	loud: settings.loud,
});

type Card = { readonly skel: Skel; readonly edits: readonly string[]; readonly real: boolean };

type Round = {
	readonly truth: Skel;
	readonly cards: ReadonlyArray<Card>;
	readonly plan: Plan;
};

/**
 * THE DISTRACTOR ENGINE. Byte-identical to the measured version (900 rounds, 0
 * duplicate shapes) except that the plan is handed in rather than read off a
 * slider. Nothing inside it changed.
 */
const buildRound = (tree: SexpSequence, plan: Plan, seed: number): Round => {
	const truth: Skel = tree.map(skelOf);
	const random = makeRandom(seed);
	const pool = plan.loud ? [...NEAR, ...FAR, ...FAR] : [...NEAR];
	const ceiling = nodeCount(truth) * 2 + 8;
	const seen = new Set([signature(truth)]);
	const wrong: Card[] = [];

	for (let attempt = 0; attempt < 500 && wrong.length < plan.wanted - 1; attempt += 1) {
		let current = truth;
		const applied: string[] = [];
		for (let edit = 0; edit < plan.edits; edit += 1) {
			for (let retry = 0; retry < 8; retry += 1) {
				const mutation = pool[Math.floor(random() * pool.length)]!;
				const next = mutation.apply(current, random);
				if (next !== undefined) {
					current = next;
					applied.push(mutation.name);
					break;
				}
			}
		}
		if (applied.length === 0) continue;
		if (nodeCount(current) > ceiling) continue;
		const key = signature(current);
		if (seen.has(key)) continue;
		seen.add(key);
		wrong.push({ skel: current, edits: applied, real: false });
	}

	const cards: Card[] = [{ skel: truth, edits: [], real: true }, ...wrong];
	for (let index = cards.length - 1; index > 0; index -= 1) {
		const swap = Math.floor(random() * (index + 1));
		const held = cards[index]!;
		cards[index] = cards[swap]!;
		cards[swap] = held;
	}
	return { truth, cards, plan };
};

// ── divergence: WHERE a wrong candidate stops matching ───────────────────────

type Pair = { readonly got: number | null; readonly want: number | null };

/**
 * The view's emphasis channel. The old renderer had five marks (kind, extra,
 * arity, order, gap); the contract publishes four for everyone, so all five
 * collapse to `wrong` and the SENTENCE in the `why` list carries the
 * distinction — which is where a student could read it anyway.
 *
 * A gap — "something belongs here and is missing" — has no address in the
 * candidate at all, so it cannot be marked; its parent is always `wrong` by
 * arity, and the sentence still names it.
 */
type Marks = Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>;

/** `[0,1]` → `$.0.1`. The empty address is the SEQUENCE, which has no path. */
const pathOf = (where: readonly number[]): SexpPath => '$' + where.map((step) => '.' + step).join('');

const flag = (marks: Marks, where: readonly number[]): void => {
	if (where.length > 0) marks.set(pathOf(where), 'wrong');
};

/**
 * Line up a wrong branch's children against the truth's. Equal arity aligns
 * positionally, so a deep single edit stays pinpointed; unequal arity falls
 * back to an LCS over child signatures so an inserted leaf does not paint
 * everything after it red. Adjacent extra/missing pairs are then merged into a
 * substitution, which turns "one extra AND one missing" into "this slot is
 * wrong" — the sentence a student can act on.
 */
const alignKids = (got: readonly Skel[], want: readonly Skel[]): Pair[] => {
	if (got.length === want.length) return got.map((_, index) => ({ got: index, want: index }));

	const left = got.map(signature);
	const right = want.map(signature);
	const table: number[][] = Array.from({ length: left.length + 1 }, () =>
		new Array<number>(right.length + 1).fill(0),
	);
	for (let i = left.length - 1; i >= 0; i -= 1) {
		for (let j = right.length - 1; j >= 0; j -= 1) {
			table[i]![j] =
				left[i] === right[j]
					? table[i + 1]![j + 1]! + 1
					: Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
		}
	}

	const raw: Pair[] = [];
	let i = 0;
	let j = 0;
	while (i < left.length && j < right.length) {
		if (left[i] === right[j]) {
			raw.push({ got: i, want: j });
			i += 1;
			j += 1;
		} else if (table[i + 1]![j]! >= table[i]![j + 1]!) {
			raw.push({ got: i, want: null });
			i += 1;
		} else {
			raw.push({ got: null, want: j });
			j += 1;
		}
	}
	while (i < left.length) { raw.push({ got: i, want: null }); i += 1; }
	while (j < right.length) { raw.push({ got: null, want: j }); j += 1; }

	const merged: Pair[] = [];
	for (let k = 0; k < raw.length; k += 1) {
		const here = raw[k]!;
		const next = raw[k + 1];
		if (next && here.want === null && next.got === null) {
			merged.push({ got: here.got, want: next.want });
			k += 1;
		} else if (next && here.got === null && next.want === null) {
			merged.push({ got: next.got, want: here.want });
			k += 1;
		} else {
			merged.push(here);
		}
	}
	return merged;
};

type Issue = { readonly where: number[]; readonly text: string };

const diverge = (
	got: Skel,
	want: Skel | undefined,
	where: number[],
	issues: Issue[],
	marks: Marks,
): void => {
	if (want === undefined) {
		issues.push({ where, text: got === null ? 'an extra leaf the source does not have' : 'an extra branch the source does not have' });
		flag(marks, where);
		return;
	}
	if (got === null && want === null) return;
	if (got === null) {
		issues.push({ where, text: 'a leaf here, but the source has a branch' });
		flag(marks, where);
		return;
	}
	if (want === null) {
		issues.push({ where, text: 'a branch here, but the source has a leaf' });
		flag(marks, where);
		return;
	}

	// One spurious (or one absent) wrapper is also ONE fact. Reported through the
	// generic path it becomes an arity complaint plus a kind complaint plus a
	// gap per child, which buries the single edit that actually happened.
	if (got.length === 1 && signature(got[0]!) === signature(want)) {
		issues.push({ where, text: 'one extra nesting level — the source has no bracket here' });
		flag(marks, where);
		return;
	}
	if (want.length === 1 && signature(want[0]!) === signature(got)) {
		issues.push({ where, text: 'one nesting level missing — the source wraps this in one more bracket' });
		flag(marks, where);
		return;
	}

	const pairs = alignKids(got, want).slice();
	const off = got.length !== want.length;
	if (off) {
		const noun = where.length === 0 ? 'sequence' : 'branch';
		const unit = where.length === 0 ? 'form' : 'slot';
		issues.push({
			where,
			text: `this ${noun} holds ${got.length} ${unit}${got.length === 1 ? '' : 's'}; the source holds ${want.length}`,
		});
		flag(marks, where);
	}

	// Two siblings that hold each other's shapes are ONE fact — "they are the
	// wrong way round" — not a diverging subtree each. Without this, the single
	// most common near miss repaints half the card red and the feedback stops
	// naming anything the student can act on.
	const swapped = new Set<number>();
	for (let index = 0; index + 1 < pairs.length; index += 1) {
		const here = pairs[index]!;
		const next = pairs[index + 1]!;
		if (here.got === null || here.want === null || next.got === null || next.want === null) continue;
		const a = signature(got[here.got]!);
		const b = signature(got[next.got]!);
		if (a === b) continue;
		if (a !== signature(want[here.want]!) && a === signature(want[next.want]!) && b === signature(want[here.want]!)) {
			pairs[index] = { got: here.got, want: next.want };
			pairs[index + 1] = { got: next.got, want: here.want };
			swapped.add(index);
			swapped.add(index + 1);
			issues.push({ where: [...where, here.got], text: 'these two siblings are the wrong way round' });
			index += 1;
		}
	}

	pairs.forEach((pair, index) => {
		if (pair.got === null) {
			issues.push({ where: [...where, -1], text: 'something belongs here and is missing' });
			return;
		}
		diverge(
			got[pair.got]!,
			pair.want === null ? undefined : want[pair.want]!,
			[...where, pair.got],
			issues,
			marks,
		);
		if (swapped.has(index)) flag(marks, [...where, pair.got]);
	});
};

const whereText = (where: number[]): string =>
	where.length === 0
		? 'the whole sequence'
		: where
				.map((step, depth) => (step < 0 ? 'a gap' : depth === 0 ? `form ${step + 1}` : `slot ${step + 1}`))
				.join(' › ');

// ── rendering: handed off to whichever view is chosen ────────────────────────

const NO_BLANKS: ReadonlySet<SexpPath> = new Set<SexpPath>();
const NO_MARKS: Marks = new Map();

const flatten = (sexp: Sexp): string =>
	typeof sexp === 'string' ? sexp : '(' + sexp.map(flatten).join(' ') + ')';

/**
 * One picture. `spans`/`source` are `null` for every candidate: these trees were
 * generated, not typed, and a view that needed the text could not draw them —
 * which is why the exercise offers only `!needsSource` views.
 *
 * The fallback is not a hidden extra view: it is the one line of text that keeps
 * the stage from going blank if the bench is ever started with no shape-only
 * view installed at all.
 */
const Picture = ({
	view,
	tree,
	mode,
	spans,
	source,
	marked,
	hovered,
	selected,
	onHover,
	onSelect,
}: {
	readonly view: View | undefined;
	readonly tree: SexpSequence;
	readonly mode: 'full' | 'skeleton';
	readonly spans?: ProtoProperties['skim']['spans'] | null;
	readonly source?: string | null;
	readonly marked?: Marks;
	readonly hovered?: SexpPath | null;
	readonly selected?: SexpPath | null;
	readonly onHover?: (path: SexpPath | null) => void;
	readonly onSelect?: (path: SexpPath | null) => void;
}) => {
	if (!view) {
		return (
			<code className="fallback">
				{tree.length === 0 ? '[]' : tree.map(flatten).join(' ')}
			</code>
		);
	}
	const Render = view.render;
	return (
		<Render
			tree={tree}
			spans={spans ?? null}
			source={source ?? null}
			failures={[]}
			mode={mode}
			blanks={NO_BLANKS}
			marked={marked ?? NO_MARKS}
			hovered={hovered ?? null}
			selected={selected ?? null}
			onHover={onHover ?? (() => {})}
			onSelect={onSelect ?? (() => {})}
		/>
	);
};

// ── one divergence at a time ─────────────────────────────────────────────────

/**
 * READING ORDER IS ALREADY THE EMITTED ORDER. `diverge` pushes a form's own
 * complaint before walking its parts, and walks the parts left to right, so the
 * array it fills is in document order and needs no sort.
 *
 * MEASURED before deleting the sort this file briefly carried: over 5,760 wrong
 * cards, sorting the issues by address picked the same leading issue in every
 * single one. The sort was doing nothing except implying that `-1` — the
 * address of a gap — had a position it does not have.
 */

/** Why an issue cannot be pointed at, when it cannot. */
type Place = {
	readonly kind: 'node' | 'sequence' | 'gap';
	readonly mark: SexpPath | null;
	readonly trail: SexpPath | null;
};

/**
 * Where an issue can be POINTED AT, and where it can only be TALKED ABOUT.
 * Three cases, and they need three different sentences — one of them is
 * 34% of wrong cards, so getting it wrong would be a lie 34% of the time.
 *
 *   node      an address in this card. Mark it, trail to it.
 *   sequence  the complaint is about the CARD, not any form in it: "this holds
 *             three forms, the source holds four". MEASURED: the leading issue
 *             on 1,967 of 5,760 wrong cards (34.1%). There is nothing to mark
 *             because the sequence is not a node, and that is not a defect.
 *   gap       something is MISSING. The thing that would carry the address is
 *             the thing that is not there. MEASURED: 626 of 5,760 wrong cards
 *             (10.9%) have no markable issue anywhere — their only fault is an
 *             absence. That is the known defect, carried in words.
 */
const placeOf = (issue: Issue): Place => {
	const gap = issue.where.indexOf(-1);
	if (gap >= 0) {
		const enclosing = issue.where.slice(0, gap);
		return { kind: 'gap', mark: null, trail: enclosing.length > 0 ? pathOf(enclosing) : null };
	}
	if (issue.where.length === 0) return { kind: 'sequence', mark: null, trail: null };
	const path = pathOf(issue.where);
	return { kind: 'node', mark: path, trail: path };
};

const letterOf = (index: number): string => String.fromCharCode(65 + index);

/** The disclosed rest of the divergences. One click moves the mark and the trail. */
const Differences = ({
	issues,
	at,
	onGo,
}: {
	readonly issues: ReadonlyArray<Issue>;
	readonly at: number;
	readonly onGo: (index: number) => void;
}) => (
	<ol className="diffs">
		{issues.map((issue, index) => (
			<li key={index} className={index === at ? 'on' : ''}>
				<button type="button" className="text" onClick={() => onGo(index)}>
					{issue.text} <span className="at">{whereText(issue.where)}</span>
				</button>
			</li>
		))}
	</ol>
);

/**
 * Scoped under the shell's own `data-lens`, so this file adds no wrapper element
 * of its own. `match-the-code--proto-1` carries the same rules under its own
 * selector — one family, two scopes, because a proto is one file and cannot
 * share a stylesheet.
 */
const STYLE = `
[data-lens='shape-match--proto-1'] .prompt { margin: 0; padding: .5rem .6rem; border: 1px solid #8884;
	border-radius: 8px; background: #80808010; font: 12.5px/1.6 ui-monospace, monospace;
	white-space: pre-wrap; overflow-x: auto; }
[data-lens='shape-match--proto-1'] .prompt mark { background: #58c4; color: inherit;
	outline: 1px solid #58c8; border-radius: 3px; }
[data-lens='shape-match--proto-1'] .grid { display: grid; gap: .55rem; margin-top: .55rem;
	grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); }
[data-lens='shape-match--proto-1'] .card { display: flex; flex-direction: column; gap: .4rem;
	padding: .5rem; border: 1px solid #8886; border-radius: 10px; min-width: 0; }
[data-lens='shape-match--proto-1'] .card.real { border-color: #2a8; background: #22aa8814; }
[data-lens='shape-match--proto-1'] .card.miss { border-color: #d55; background: #dd55550e; }
[data-lens='shape-match--proto-1'] .card.aside { opacity: .45; }
[data-lens='shape-match--proto-1'] .name { display: flex; gap: .45rem; align-items: center;
	font: 11px/1.3 ui-monospace, monospace; opacity: .8; }
[data-lens='shape-match--proto-1'] .name b { font-size: 13px; opacity: 1; }
[data-lens='shape-match--proto-1'] .name .take { margin-left: auto; font: 11px/1 system-ui, sans-serif;
	padding: .26rem .5rem; cursor: pointer; border: 1px solid #8888; border-radius: 6px;
	background: transparent; color: inherit; }
[data-lens='shape-match--proto-1'] .name .take:hover { border-color: currentColor; background: #8882; }
[data-lens='shape-match--proto-1'] .picture { overflow: auto; }
[data-lens='shape-match--proto-1'] .fallback { font: 12px/1.6 ui-monospace, monospace; overflow-wrap: anywhere; }
[data-lens='shape-match--proto-1'] .diffs { list-style: none; margin: 0; padding: 0;
	display: flex; flex-direction: column; gap: .1rem; }
[data-lens='shape-match--proto-1'] .diffs .text { font: inherit; font-size: 12px; text-align: left;
	padding: .2rem .3rem; border: 1px solid transparent; border-radius: 5px; cursor: pointer;
	background: transparent; color: inherit; width: 100%; }
[data-lens='shape-match--proto-1'] .diffs li.on .text { border-color: #8886; background: #8881; }
[data-lens='shape-match--proto-1'] .diffs .at { font: 11px/1 ui-monospace, monospace; opacity: .6; }
[data-lens='shape-match--proto-1'] .quiet { opacity: .7; }
[data-lens='shape-match--proto-1'] .warn { color: #c82; }
[data-lens='shape-match--proto-1'] .said { margin: .4rem 0 0; font-size: 12px; opacity: .75; }
`;

// ── the exercise ─────────────────────────────────────────────────────────────

const ShapeMatch = (properties: ProtoProperties) => {
	const { source, skim, difficulty, seed, views, view, selectView } = properties;
	// Added mid-wave and threaded straight through to the shell's picker. The
	// harness substitutes the tree and re-keys paths; this file never converts
	// anything itself.
	const projection = properties.projection ?? 'elements';
	const selectProjection = properties.selectProjection ?? (() => {});

	// The CANDIDATES are synthetic — no spans, no source — so no view drawn on
	// the text can draw them, and none is offered.
	const shapeViews = useMemo(() => views.filter((candidate) => !candidate.needsSource), [views]);
	const drawn = shapeViews.find((candidate) => candidate.id === view?.id) ?? shapeViews[0];

	const [settings, setSettings] = useState<Settings>(() => defaultsFor(difficulty));
	const [slider, setSlider] = useState(difficulty);
	if (slider !== difficulty) {
		// The bench's global slider still arrives: it sets the DEFAULTS and then
		// gets out of the way. Adjusted during render rather than in an effect so
		// that the server render (`harness/check.mjs`) and the browser agree.
		setSlider(difficulty);
		setSettings(defaultsFor(difficulty));
	}

	const round = useMemo(
		() => buildRound(skim.tree, planOf(settings), seed),
		[skim, settings, seed],
	);

	const [picked, setPicked] = useState<ReadonlyArray<number>>([]);
	const [spot, setSpot] = useState<{ readonly card: number; readonly issue: number } | null>(null);
	/** `undefined` = follow the spotlighted issue; anything else = the learner walked the trail. */
	const [pinned, setPinned] = useState<SexpPath | null | undefined>(undefined);
	const [gaveUp, setGaveUp] = useState(false);
	/**
	 * ONE hovered path across every card, not one per card. The candidates are
	 * near-identical shapes, so the same address exists in most of them, and
	 * lighting it up everywhere at once turns the grid from six separate pictures
	 * into one comparison — which is the question being asked.
	 */
	const [hovered, setHovered] = useState<SexpPath | null>(null);

	useEffect(() => {
		setPicked([]);
		setSpot(null);
		setPinned(undefined);
		setGaveUp(false);
		setHovered(null);
	}, [round]);

	const realIndex = round.cards.findIndex((card) => card.real);
	const solved = picked.includes(realIndex);
	const shown = solved || gaveUp;
	const wrongPicks = picked.filter((index) => index !== realIndex).length;

	/** Every wrong card's divergences, already in reading order. */
	const issuesOf = useMemo(() => {
		const found = new Map<number, ReadonlyArray<Issue>>();
		round.cards.forEach((card, index) => {
			if (card.real) return;
			const issues: Issue[] = [];
			// `diverge` also fills a `Marks` map. It is deliberately ignored: the
			// whole point of this wave is that the old code marked every one of
			// them at once, up to fourteen on one card.
			diverge(card.skel, round.truth, [], issues, new Map());
			found.set(index, issues);
		});
		return found;
	}, [round]);

	const spotIssue =
		spot === null ? null : (issuesOf.get(spot.card)?.[spot.issue] ?? null);
	const place = spotIssue === null ? null : placeOf(spotIssue);
	const markPath = pinned === undefined ? (place?.mark ?? null) : pinned;
	const trailPath = pinned === undefined ? (place?.trail ?? null) : pinned;

	const take = (index: number) => {
		if (shown || picked.includes(index)) return;
		setPicked((previous) => [...previous, index]);
		setPinned(undefined);
		setSpot(round.cards[index]!.real ? null : { card: index, issue: 0 });
	};

	const goTo = (issue: number) => {
		if (spot === null) return;
		setPinned(undefined);
		setSpot({ card: spot.card, issue });
	};

	const nothingToMatch = skim.tree.length === 0;
	const tooSmall = !nothingToMatch && round.cards.length < 2;
	const shortfall = settings.candidates - round.cards.length;

	// ── the three knobs, same three names and order as `match the code` ───────
	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'range',
			name: 'edits',
			label: 'edits',
			min: 1,
			max: 4,
			value: settings.edits,
			describe: (value) =>
				tooSmall
					? 'no effect here — this shape yields no distinct near miss at any setting'
					: value === 1
						? 'every wrong shape is ONE structural edit from the real one — the closest misses there are'
						: `every wrong shape is ${value} edits from the real one`,
		},
		{
			kind: 'toggle',
			name: 'loud',
			label: 'loud edits',
			value: settings.loud,
			describe: (value) =>
				value
					? 'whole branches may collapse into a mark or explode into three — wrong is meant to be obvious'
					: 'quiet edits only: one bracket, one leaf, one swap',
		},
		{
			kind: 'range',
			name: 'candidates',
			label: 'candidates',
			min: 2,
			max: 6,
			value: settings.candidates,
			describe: (value) =>
				shortfall > 0
					? `asked for ${value}; this shape only yields ${round.cards.length} distinct ones`
					: `${value} shapes, exactly one of them real`,
		},
	];

	const onKnob = (name: string, value: KnobValue) => {
		setSettings((previous) =>
			name === 'edits'
				? { ...previous, edits: Number(value) }
				: name === 'loud'
					? { ...previous, loud: Boolean(value) }
					: { ...previous, candidates: Number(value) },
		);
	};

	// ── the feedback: lead with one divergence, disclose the rest ─────────────
	const feedback: Feedback | null = (() => {
		if (nothingToMatch) {
			return {
				tone: 'neutral',
				message: (
					<>
						<code>skim</code> drained this source to the empty sequence, so every candidate would
						be the same empty skeleton. Nothing to choose between — that is an answer about the
						source, not a crash.
					</>
				),
				detail: (
					<p className="said">
						{skim.failures.length === 0
							? 'No failures either: comments and discarded datums leave nothing behind.'
							: `${skim.failures.length} failure${skim.failures.length === 1 ? '' : 's'} (${[...new Set(skim.failures.map((failure) => failure.cause))].join(', ')}) — the text was rejected before any form could close.`}
					</p>
				),
			};
		}
		if (tooSmall) {
			return {
				tone: 'neutral',
				message: (
					<>
						This shape is too small to hide: no distinct near miss can be built from it, at any
						setting. <span className="quiet">The edits knob cannot bite here.</span>
					</>
				),
			};
		}
		if (solved) {
			return {
				tone: 'right',
				message: (
					<>
						Yes — card <b>{letterOf(realIndex)}</b> is the shape this code makes.
						{wrongPicks > 0 ? ` ${wrongPicks} wrong pick${wrongPicks === 1 ? '' : 's'} on the way.` : ' First pick.'}
					</>
				),
				detail: <HowBuilt round={round} />,
			};
		}
		if (gaveUp) {
			return {
				tone: 'neutral',
				message: (
					<>
						The shape this code makes is card <b>{letterOf(realIndex)}</b>.
					</>
				),
				detail: <HowBuilt round={round} />,
			};
		}
		if (spot !== null && spotIssue !== null) {
			const issues = issuesOf.get(spot.card)!;
			return {
				tone: 'wrong',
				message: (
					<>
						Card <b>{letterOf(spot.card)}</b>: {spotIssue.text}.
						{issues.length > 1 && (
							<span className="quiet">
								{' '}
								Difference {spot.issue + 1} of {issues.length}.
							</span>
						)}
						{place?.kind === 'sequence' && (
							<span className="quiet">
								{' '}
								Nothing is marked: this is about the card as a whole, not any one form in it.
							</span>
						)}
						{place?.kind === 'gap' && (
							<span className="quiet">
								{' '}
								Nothing is marked: what is wrong here is <em>absent</em>, and a form that is
								missing has no address to point at. The trail above is where it should have been.
							</span>
						)}
						{projection === 'cons' && place?.kind === 'node' && (
							<span className="warn">
								{' '}
								No mark appears in the cons grammar: the harness re-keys marks by span, and a
								generated shape has no source spans, so every one is dropped rather than guessed.
								The trail above is the locator.
							</span>
						)}
					</>
				),
				detail:
					issues.length > 1 ? (
						<Differences issues={issues} at={spot.issue} onGo={goTo} />
					) : undefined,
			};
		}
		return null;
	})();

	const task = nothingToMatch
		? 'Read what is left of this source — there is no shape to match.'
		: tooSmall
			? 'Read this shape — it is too small to hide among near misses.'
			: 'Pick the shape this code makes.';

	const status = (
		<>
			{round.cards.length} candidate{round.cards.length === 1 ? '' : 's'} · {wrongPicks} wrong so
			far · seed {seed}
			{shortfall > 0 && <span className="warn"> · {shortfall} short of the knob</span>}
			{!skim.ok && (
				<>
					{' '}
					· {skim.failures.length} skim failure{skim.failures.length === 1 ? '' : 's'}
				</>
			)}
		</>
	);

	// The view's own legend is NOT rendered here: the shell renders it at the top
	// of this disclosure from the `view` passed below. A legend belongs to the
	// picture, and eleven exercises re-explaining it was the thing being deleted.
	const help = (
		<>
			<p className="said">
				Every candidate is drawn with <strong>no lexemes at all</strong> — same question, different
				picture. Hover a node and the same address lights up in <em>every</em> candidate, which is
				how you diff two shapes without counting brackets.
			</p>
			<p className="said">
				<strong>Two grammars.</strong> As <em>elements</em>, a form is an array of its parts. As{' '}
				<em>cons cells</em>, the same form is a right-leaning chain of pairs, so{' '}
				<code>(1 2 3)</code> is one three-child node in the first and a three-deep chain in the
				second. A near miss is still a near miss in both, but it looks nothing alike.
			</p>
			<p className="said">
				<strong>Known weakness, carried on purpose.</strong> About one wrong card in nine (626 of
				5,760 measured, 10.9%) can show no mark at all: its only fault is a form that is{' '}
				<em>missing</em>, and marks are keyed by paths that do not exist. Those cards get sentences
				instead of circles, and the sentence says which kind of nothing it is.
			</p>
			{projection === 'cons' && (
				<p className="said warn">
					In the cons grammar <em>no</em> divergence mark survives: the harness translates marks by
					source span, and these shapes were generated rather than typed, so they have none. Read
					the sentence and the trail, not the picture.
				</p>
			)}
		</>
	);

	const cardTree = spot === null ? [] : treeOfSkel(round.cards[spot.card]!.skel);
	// The same address, shown where the learner can already see it: in their own
	// source. Only when the address exists in the real tree — a candidate can
	// hold addresses the source does not.
	const echo = markPath === null ? null : (skim.spans[markPath] ?? null);

	return (
		<Exercise
			id="shape-match--proto-1"
			view={drawn}
			task={task}
			status={status}
			feedback={feedback}
			knobs={nothingToMatch ? undefined : knobs}
			onKnob={onKnob}
			help={help}
			tools={
				<ViewPicker
					views={views}
					view={view}
					selectView={selectView}
					projection={projection}
					selectProjection={selectProjection}
					hideSource
				/>
			}
			trail={
				spot === null ? undefined : (
					<PathTrail
						path={trailPath}
						tree={cardTree}
						rootLabel={`card ${letterOf(spot.card)}`}
						onNavigate={setPinned}
					/>
				)
			}
		>
			<style>{STYLE}</style>

			<Source text={source} span={echo} />

			{nothingToMatch ? (
				<div className="grid">
					<div className="card">
						<span className="name">the empty sequence</span>
						<div className="picture">
							<Picture view={drawn} tree={[]} mode="skeleton" />
						</div>
					</div>
				</div>
			) : tooSmall ? (
				<div className="grid">
					<div className="card real">
						<span className="name">its only shape</span>
						<div className="picture">
							<Picture
								view={drawn}
								tree={treeOfSkel(round.truth)}
								mode="skeleton"
								hovered={hovered}
								onHover={setHovered}
							/>
						</div>
					</div>
				</div>
			) : (
				<div className="grid">
					{round.cards.map((card, index) => {
						const chosen = picked.includes(index);
						const isReal = card.real && (chosen || shown);
						const isMiss = chosen && !card.real;
						const marks: Marks = new Map();
						// EXACTLY ONE mark, on the spotlighted card only.
						if (spot?.card === index && markPath !== null) marks.set(markPath, 'wrong');
						if (isReal) {
							treeOfSkel(card.skel).forEach((_, form) => marks.set('$.' + form, 'target'));
						}
						return (
							<div
								key={index}
								className={[
									'card',
									isReal ? 'real' : '',
									isMiss ? 'miss' : '',
									shown && !card.real && !chosen ? 'aside' : '',
								]
									.filter(Boolean)
									.join(' ')}
							>
								<span className="name">
									<b>{letterOf(index)}</b>
									{isReal ? 'the shape this code makes' : isMiss ? 'not this one' : ''}
									{!shown && !chosen && (
										<button type="button" className="take" onClick={() => take(index)}>
											this one
										</button>
									)}
									{isMiss && (
										<button
											type="button"
											className="take"
											onClick={() => setSpot({ card: index, issue: 0 })}
										>
											why
										</button>
									)}
								</span>
								<div className="picture">
									<Picture
										view={drawn}
										tree={treeOfSkel(card.skel)}
										mode="skeleton"
										marked={marks}
										hovered={hovered}
										onHover={setHovered}
									/>
								</div>
							</div>
						);
					})}
				</div>
			)}

			{!nothingToMatch && !tooSmall && !shown && (
				<p className="said">
					<button type="button" className="take" onClick={() => setGaveUp(true)}>
						show me which one
					</button>
				</p>
			)}

			{shown && (
				<Disclosure summary="the same picture, with its words put back" open>
					<div className="picture">
						<Picture
							view={drawn}
							tree={skim.tree}
							mode="full"
							spans={skim.spans}
							source={source}
							hovered={hovered}
							onHover={setHovered}
						/>
					</div>
					{!skim.ok && (
						<p className="said warn">
							This shape came from broken source — <code>skim</code> is lenient, so the tree is
							what it managed to build.
						</p>
					)}
				</Disclosure>
			)}
		</Exercise>
	);
};

/** The source, with one address echoed in it. The mirror of the shape picture. */
const Source = ({
	text,
	span,
}: {
	readonly text: string;
	readonly span: { readonly start: number; readonly end: number } | null;
}) =>
	span === null ? (
		<pre className="prompt">{text === '' ? '(empty source)' : text}</pre>
	) : (
		<pre className="prompt">
			<span>{text.slice(0, span.start)}</span>
			<mark>{text.slice(span.start, span.end)}</mark>
			<span>{text.slice(span.end)}</span>
		</pre>
	);

/** Disclosed at the end, never before: how each wrong shape was made. */
const HowBuilt = ({ round }: { readonly round: Round }) => (
	<ol className="diffs">
		{round.cards.map((card, index) =>
			card.real || card.edits.length === 0 ? null : (
				<li key={index}>
					<span className="text">
						<b>{letterOf(index)}</b> <span className="at">{card.edits.join('; ')}</span>
					</span>
				</li>
			),
		)}
	</ol>
);

const proto: Proto = {
	id: 'shape-match--proto-1',
	label: 'match the shape',
	blurb:
		'Every lexeme is stripped: pick the skeleton that is really this source, out of near misses one structural edit away.',
	view: ShapeMatch,
};

export default proto;
