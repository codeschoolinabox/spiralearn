/**
 * @file build-the-view — the learner reads the source and BUILDS the tree.
 *
 * Every other exercise in this wave hands the student a picture and asks a
 * question about it. This one hands them the text and an empty stage, and the
 * picture is the thing they produce. Their construction is drawn by whichever
 * `View` they pick, with `spans: null` and `source: null` — it is a synthetic
 * tree nobody typed, which is precisely the case the view contract exists for.
 *
 * ── The construction interface: a structure editor, not a text editor ────────
 *
 * One cursor (a `SexpPath`), five verbs, and a supply of lexemes.
 *
 *   • pick a lexeme from the rail  → it lands at the cursor
 *   • ( )  new form                → an empty bracket lands at the cursor, and
 *                                    the cursor moves into it
 *   • )    close form              → the form stops receiving pieces; the next
 *                                    one becomes its sibling
 *   • wrap                         → put one more bracket around the cursor
 *   • unwrap                       → dissolve the cursor's bracket
 *   • delete                       → remove the cursor
 *
 * Where "at the cursor" means: INSIDE it, at the end, when the cursor is a
 * form; AFTER it, as a sibling, when the cursor is a lexeme. That one rule is
 * the whole insertion model, and it makes left-to-right building feel like
 * typing while still allowing revision anywhere.
 *
 * The cursor is handed to the view as `selected`, so THE PICTURE IS THE
 * NAVIGATION: clicking any node in any view moves the cursor there. The verb
 * bar and the view are one surface, not two.
 *
 * ── Why this over the alternatives ──────────────────────────────────────────
 *
 * Drag-and-drop was the obvious answer and is a trap: "drop onto" is ambiguous
 * between nesting and following, so the learner spends their attention on the
 * mouse instead of on the structure, and half the file would be HTML5 DnD
 * plumbing. Typing brackets is not an exercise — it is retyping the source,
 * which is already on screen. Click-to-group over a flat row of lexemes is the
 * strongest rival (grouping a contiguous run IS the act of deciding a form's
 * extent) but it dies the moment `difficulty` shuffles or withholds the
 * lexemes, and difficulty was asked to do real work here.
 *
 * A cursor plus wrap/unwrap survives all three bands unchanged, and it is the
 * same set of moves a real structural editor gives a real Lisp programmer —
 * which is the transferable skill hiding inside this whole lens family.
 *
 * ── WAVE 3: this proto's own author wrote the diagnosis ──────────────────────
 *
 * 886 lines of surface, and the wave-2 report had to tell the reader to move
 * the slider to 100 before it looked like anything. That is a FIRST-RUN
 * problem, not a content problem, and the fix is disclosure:
 *
 *   · THE ONE RULE IS THE TASK LINE. A form swallows what comes next; a lexeme
 *     is followed by it. That sentence was buried in a `cursor:` paragraph
 *     below the fold, and it is the only thing a learner must know to start.
 *   · THE VERB BAR IS THE PRIMARY SURFACE. It sits directly under the source
 *     now, above the picture, because the verbs are what this exercise IS.
 *   · The chip row (difficulty · seed · moves · matched · skim ok), the band
 *     note, the cursor prose, the view picker and the compare panel were five
 *     competing surfaces. They are now: one status line, one knob `describe`,
 *     one breadcrumb, the shell's picker, and one disclosure.
 *   · THE FOUR BANDS ARE A CHOICE, NOT A RANGE. `given / shuffled / decoyed /
 *     withheld` are four different exercises, not four points on a line, so
 *     they are a named choice knob and the slider only seeds it.
 *   · `focus` IS WIRED. The cursor was already handed down as `selected`; the
 *     `narrow` knob now also hands down the form currently receiving pieces, so
 *     building deep inside a form can shrink the picture to that form, with the
 *     trail showing where you are and how to get back out.
 *
 * Grading, the edit algebra and the divergence walk are untouched.
 */
import { useEffect, useMemo, useState } from 'react';

import type {
	Projection,
	Proto,
	ProtoProperties,
	Sexp,
	SexpPath,
	SexpSequence,
	View,
	ViewMode,
} from '../../harness/contract.js';
import { makeRandom, walkSexps } from '../../harness/contract.js';
import { Disclosure, Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';
import type { Feedback, Knob, KnobValue } from '../../harness/shell/index.js';

// ── the draft tree ───────────────────────────────────────────────────────────
//
// Deliberately the SAME shape as `Sexp`: a string is a lexeme, an array is a
// form. Grading is then a plain deep-equal against `skim.tree` with no
// translation layer in between, which is the point — the thing the learner
// builds is the thing the library produces.

type Node = string | ReadonlyArray<Node>;
type Draft = { readonly tree: ReadonlyArray<Node>; readonly cursor: SexpPath };

const ROOT: SexpPath = '$';

const stepsOf = (path: SexpPath): number[] =>
	path === ROOT ? [] : path.split('.').slice(1).map(Number);

const parentOf = (path: SexpPath): SexpPath | null =>
	path === ROOT ? null : path.slice(0, path.lastIndexOf('.'));

const indexIn = (path: SexpPath): number => Number(path.slice(path.lastIndexOf('.') + 1));

/** Read any node by path, ROOT included (ROOT is the sequence itself). */
const at = (tree: ReadonlyArray<Node>, path: SexpPath): Node | undefined => {
	let current: Node | undefined = tree;
	for (const step of stepsOf(path)) {
		if (current === undefined || typeof current === 'string') return undefined;
		current = current[step];
	}
	return current;
};

/** Rebuild the tree with the node at `path` passed through `make`. */
const replaceAt = (
	tree: ReadonlyArray<Node>,
	path: SexpPath,
	make: (node: Node) => Node,
): ReadonlyArray<Node> => {
	const step = (node: Node, steps: readonly number[]): Node => {
		if (steps.length === 0) return make(node);
		const kids = (node as ReadonlyArray<Node>).slice();
		kids[steps[0]!] = step(kids[steps[0]!]!, steps.slice(1));
		return kids;
	};
	return step(tree, stepsOf(path)) as ReadonlyArray<Node>;
};

const editKids = (
	tree: ReadonlyArray<Node>,
	path: SexpPath,
	edit: (kids: Node[]) => void,
): ReadonlyArray<Node> =>
	replaceAt(tree, path, (node) => {
		const kids = (node as ReadonlyArray<Node>).slice();
		edit(kids);
		return kids;
	});

// ── the one insertion rule ───────────────────────────────────────────────────

/** Inside a form (at its end); after a lexeme (as its next sibling). */
const insertionPoint = (
	draft: Draft,
): { readonly parent: SexpPath; readonly index: number } => {
	const node = at(draft.tree, draft.cursor);
	if (node === undefined) return { parent: ROOT, index: draft.tree.length };
	if (typeof node !== 'string') return { parent: draft.cursor, index: node.length };
	return { parent: parentOf(draft.cursor) ?? ROOT, index: indexIn(draft.cursor) + 1 };
};

const insert = (draft: Draft, node: Node): Draft => {
	const { parent, index } = insertionPoint(draft);
	return {
		tree: editKids(draft.tree, parent, (kids) => kids.splice(index, 0, node)),
		cursor: `${parent}.${index}`,
	};
};

/**
 * The typist's `)`. `insertionPoint().parent` is the form currently RECEIVING
 * pieces, so finishing it means putting the cursor on its parent — from which
 * the next piece lands as that form's next sibling. Without this, closing a
 * form costs two presses of `out` and left-to-right building stops feeling
 * like typing, which was the whole argument for this interface.
 */
const closeForm = (draft: Draft): Draft => ({
	tree: draft.tree,
	cursor: parentOf(insertionPoint(draft).parent) ?? ROOT,
});

const removeCursor = (draft: Draft): Draft => {
	const parent = parentOf(draft.cursor);
	if (parent === null || at(draft.tree, draft.cursor) === undefined) return draft;
	const index = indexIn(draft.cursor);
	return {
		tree: editKids(draft.tree, parent, (kids) => kids.splice(index, 1)),
		cursor: index > 0 ? `${parent}.${index - 1}` : parent,
	};
};

/** One more bracket around the cursor. At ROOT: the whole sequence becomes one form. */
const wrapCursor = (draft: Draft): Draft =>
	draft.cursor === ROOT
		? { tree: [draft.tree.slice()], cursor: '$.0' }
		: { tree: replaceAt(draft.tree, draft.cursor, (node) => [node]), cursor: draft.cursor };

/** Dissolve the cursor's bracket; its children join the parent in place. */
const unwrapCursor = (draft: Draft): Draft => {
	const node = at(draft.tree, draft.cursor);
	const parent = parentOf(draft.cursor);
	if (parent === null || node === undefined || typeof node === 'string') return draft;
	const index = indexIn(draft.cursor);
	return {
		tree: editKids(draft.tree, parent, (kids) => kids.splice(index, 1, ...node)),
		cursor: node.length > 0 ? `${parent}.${index}` : parent,
	};
};

// ── navigation ───────────────────────────────────────────────────────────────

const siblingCount = (tree: ReadonlyArray<Node>, parent: SexpPath): number => {
	const node = at(tree, parent);
	return node === undefined || typeof node === 'string' ? 0 : node.length;
};

const navigate = (draft: Draft, where: 'out' | 'in' | 'prev' | 'next'): Draft => {
	const { tree, cursor } = draft;
	if (where === 'out') return { tree, cursor: parentOf(cursor) ?? ROOT };
	if (where === 'in') {
		const node = at(tree, cursor);
		const wide = node !== undefined && typeof node !== 'string' && node.length > 0;
		return wide ? { tree, cursor: `${cursor}.0` } : draft;
	}
	const parent = parentOf(cursor);
	if (parent === null) return draft;
	const index = indexIn(cursor);
	const next = where === 'prev' ? index - 1 : index + 1;
	if (next < 0 || next >= siblingCount(tree, parent)) return draft;
	return { tree, cursor: `${parent}.${next}` };
};

// ── grading ──────────────────────────────────────────────────────────────────
//
// Structural deep-equal against `skim.tree`. `text` is false in the withheld
// band, where every lexeme the learner has is the same anonymous mark and only
// the SHAPE can be graded.

const same = (mine: Node, truth: Sexp, text: boolean): boolean => {
	if (typeof mine === 'string' || typeof truth === 'string') {
		if (typeof mine !== typeof truth) return false;
		return text ? mine === truth : true;
	}
	return mine.length === truth.length && mine.every((kid, index) => same(kid, truth[index]!, text));
};

type Divergence = {
	readonly path: SexpPath;
	readonly text: string;
	/** False when the path is a slot the learner has not filled at all. */
	readonly present: boolean;
};

const describe = (sexp: Sexp): string =>
	typeof sexp === 'string'
		? `the lexeme \`${sexp}\``
		: `a form holding ${sexp.length} slot${sexp.length === 1 ? '' : 's'}`;

const describeMine = (node: Node): string =>
	typeof node === 'string'
		? `the lexeme \`${node}\``
		: `a form holding ${node.length} slot${node.length === 1 ? '' : 's'}`;

/** The FIRST place, in reading order, where the construction stops matching. */
const diverge = (
	mine: ReadonlyArray<Node>,
	truth: SexpSequence,
	prefix: SexpPath,
	text: boolean,
): Divergence | null => {
	const shared = Math.min(mine.length, truth.length);
	for (let index = 0; index < shared; index += 1) {
		const path = `${prefix}.${index}`;
		const here = mine[index]!;
		const there = truth[index]!;
		if (typeof here === 'string' && typeof there === 'string') {
			if (text && here !== there) {
				return { path, present: true, text: `you placed \`${here}\`; the source has \`${there}\` here` };
			}
			continue;
		}
		if (typeof here === 'string') {
			return {
				path,
				present: true,
				text: `you placed a lexeme here; the source opens ${describe(there)}`,
			};
		}
		if (typeof there === 'string') {
			return {
				path,
				present: true,
				text: `you opened a form here; the source has ${describe(there)}`,
			};
		}
		const deeper = diverge(here, there, path, text);
		if (deeper) return deeper;
	}

	if (mine.length < truth.length) {
		const where = prefix === ROOT ? 'the top level' : 'this form';
		return {
			path: `${prefix}.${mine.length}`,
			present: false,
			text: `nothing here yet — ${where} continues with ${describe(truth[mine.length]!)}`,
		};
	}
	if (mine.length > truth.length) {
		const where = prefix === ROOT ? 'the top level' : 'this form';
		return {
			path: `${prefix}.${truth.length}`,
			present: true,
			text: `one piece too many — ${where} ends before it. You have ${describeMine(mine[truth.length]!)} here and the source has nothing.`,
		};
	}
	return null;
};

const whereText = (path: SexpPath): string =>
	path === ROOT
		? 'the top level'
		: path
				.split('.')
				.slice(1)
				.map((step, depth) => (depth === 0 ? `form ${Number(step) + 1}` : `slot ${Number(step) + 1}`))
				.join(' › ');

/**
 * Green on every MAXIMAL subtree that already matches — marking the descendants
 * too would just stack translucent backgrounds until the picture is one block
 * of green and says nothing about where the frontier is.
 */
const markUp = (
	mine: ReadonlyArray<Node>,
	truth: SexpSequence,
	text: boolean,
	divergence: Divergence | null,
): ReadonlyMap<SexpPath, 'target' | 'right' | 'wrong' | 'dim'> => {
	const marks = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
	const step = (node: Node, path: SexpPath): void => {
		const there = at(truth as ReadonlyArray<Node>, path) as Sexp | undefined;
		if (there !== undefined && same(node, there, text)) {
			marks.set(path, 'right');
			return;
		}
		if (typeof node === 'string') return;
		node.forEach((kid, index) => step(kid, `${path}.${index}`));
	};
	mine.forEach((node, index) => step(node, `$.${index}`));

	if (divergence) {
		if (divergence.present) marks.set(divergence.path, 'wrong');
		else {
			// The slot does not exist in their tree, so there is no node to paint.
			// Point at the container instead — that is where the next move goes.
			const parent = parentOf(divergence.path);
			if (parent && parent !== ROOT) marks.set(parent, 'target');
		}
	}
	return marks;
};

const countNodes = (tree: SexpSequence): number => {
	let total = 0;
	walkSexps(tree, () => {
		total += 1;
	});
	return total;
};

const countMatched = (
	mine: ReadonlyArray<Node>,
	truth: SexpSequence,
	text: boolean,
): number => {
	let total = 0;
	walkSexps(truth, (sexp, path) => {
		const here = at(mine, path);
		if (here !== undefined && same(here, sexp, text)) total += 1;
	});
	return total;
};

// ── difficulty: what the learner is given to build WITH ──────────────────────

type Band = {
	readonly key: string;
	readonly label: string;
	readonly note: string;
	readonly shuffled: boolean;
	readonly counts: boolean;
	readonly decoys: number;
	/** False → no lexemes at all; one anonymous mark, shape graded alone. */
	readonly lexemes: boolean;
};

const BANDS: ReadonlyArray<Band> = [
	{
		key: 'given',
		label: 'lexemes in source order, counted',
		note: 'The rail lists every lexeme in the order it appears, with how many are left. Only the nesting is yours to find.',
		shuffled: false,
		counts: true,
		decoys: 0,
		lexemes: true,
	},
	{
		key: 'shuffled',
		label: 'lexemes shuffled, counted',
		note: 'Same lexemes, scrambled. Reading order no longer hands you the answer, but the counts still tell you when a piece is spent.',
		shuffled: true,
		counts: true,
		decoys: 0,
		lexemes: true,
	},
	{
		key: 'decoyed',
		label: 'shuffled, uncounted, with decoys',
		note: 'Scrambled, no counts, and some of these lexemes are not in the source at all. Nothing on the rail is evidence.',
		shuffled: true,
		counts: false,
		decoys: 3,
		lexemes: true,
	},
	{
		key: 'withheld',
		label: 'no lexemes — shape alone',
		note: 'Every piece is the same anonymous mark. You are building the shape and nothing else, and only the shape is graded.',
		shuffled: true,
		counts: false,
		decoys: 0,
		lexemes: false,
	},
];

const bandFor = (difficulty: number): Band =>
	difficulty >= 85 ? BANDS[3]! : difficulty >= 60 ? BANDS[2]! : difficulty >= 30 ? BANDS[1]! : BANDS[0]!;

const MARK = '•';

const DECOY_POOL: ReadonlyArray<string> = [
	'define', 'lambda', 'let', 'if', 'cond', 'else', 'begin', 'set!',
	'x', 'y', 'n', '0', '1', '2', '+', '-', '*', '/', 'list', 'cons', 'car', 'cdr', "'",
];

type Supply = { readonly text: string; readonly wanted: number };

const buildSupply = (truth: SexpSequence, band: Band, seed: number): ReadonlyArray<Supply> => {
	if (!band.lexemes) return [{ text: MARK, wanted: countNodes(truth) }];

	const wanted = new Map<string, number>();
	walkSexps(truth, (sexp) => {
		if (typeof sexp === 'string') wanted.set(sexp, (wanted.get(sexp) ?? 0) + 1);
	});

	const items: Supply[] = [...wanted].map(([text, count]) => ({ text, wanted: count }));

	const random = makeRandom(seed);
	if (band.decoys > 0) {
		const pool = DECOY_POOL.filter((candidate) => !wanted.has(candidate));
		for (let taken = 0; taken < band.decoys && pool.length > 0; taken += 1) {
			const [picked] = pool.splice(Math.floor(random() * pool.length), 1);
			if (picked !== undefined) items.push({ text: picked, wanted: 0 });
		}
	}
	if (band.shuffled) {
		for (let index = items.length - 1; index > 0; index -= 1) {
			const swap = Math.floor(random() * (index + 1));
			const held = items[index]!;
			items[index] = items[swap]!;
			items[swap] = held;
		}
	}
	return items;
};

const usedCounts = (tree: ReadonlyArray<Node>): ReadonlyMap<string, number> => {
	const used = new Map<string, number>();
	const step = (node: Node): void => {
		if (typeof node === 'string') used.set(node, (used.get(node) ?? 0) + 1);
		else node.forEach(step);
	};
	tree.forEach(step);
	return used;
};

// ── the projection axis: WHICH GRAMMAR IS BEING BUILT ────────────────────────
//
// THE DECISION, made explicitly rather than by omission: **this exercise builds
// element forms, in both projections.** The six verbs are element verbs — `wrap`
// puts one bracket around the cursor, `unwrap` splices a form's children into
// its parent — and over cons cells those two words mean something else entirely:
// wrapping a pair is consing, unwrapping it is splicing a chain into a chain.
// Building `(1 2 3)` as pairs is three cons cells and six moves rather than one
// form and three, and a learner who switched projection mid-build would find the
// same verbs doing different things with no warning. That is a second exercise,
// not a second picture, and it is not this one.
//
// So under cons the learner still builds element forms, and the picture reads
// what they built BACK as a chain of pairs — which is a genuinely useful thing
// to watch happen, and is what the task line now says out loud.
//
// What does not survive the crossing: the harness re-keys paths by span, this
// exercise draws a tree nobody typed and therefore has no spans, so `marked`,
// `selected` and `focus` are all dropped. The green frontier and the narrowing
// go away under cons; the clicks are walked back here instead.

/** What the chosen view will ACTUALLY draw — it keeps its own when it cannot draw the choice. */
const drawnProjection = (view: View | undefined, chosen: Projection): Projection => {
	const draws = view?.projections ?? ['elements'];
	return draws.includes(chosen) ? chosen : draws[0]!;
};


// ── the exercise ─────────────────────────────────────────────────────────────

const EMPTY_BLANKS: ReadonlySet<SexpPath> = new Set();
const IGNORE_PATH = (): void => {};
const NO_MARKS: ReadonlyMap<SexpPath, 'target' | 'right' | 'wrong' | 'dim'> = new Map();

const BuildTheView = ({
	source,
	skim,
	difficulty,
	seed,
	views,
	view,
	selectView,
	projection,
	selectProjection,
}: ProtoProperties) => {
	/**
	 * FOUR BANDS, ONE CHOICE KNOB. `given / shuffled / decoyed / withheld` are
	 * four different exercises over the same source, not four points on a line —
	 * the slider only picks a sensible starting one, and the learner takes it from
	 * there. Dragging the bench's `difficulty` hands the choice back to it.
	 */
	const [bandKey, setBandKey] = useState<string | null>(null);
	useEffect(() => setBandKey(null), [difficulty]);
	const band = useMemo(
		() => BANDS.find((candidate) => candidate.key === bandKey) ?? bandFor(difficulty),
		[bandKey, difficulty],
	);

	const truth = skim.tree;
	const supply = useMemo(() => buildSupply(truth, band, seed), [truth, band, seed]);

	const [draft, setDraft] = useState<Draft>({ tree: [], cursor: ROOT });
	const [past, setPast] = useState<ReadonlyArray<Draft>>([]);
	const [hovered, setHovered] = useState<SexpPath | null>(null);
	const [narrow, setNarrow] = useState(false);

	// A new source, a new band or a new seed invalidates the work in progress —
	// lexemes from the old source are not pieces of the new one.
	useEffect(() => {
		setDraft({ tree: [], cursor: ROOT });
		setPast([]);
	}, [truth, band, seed]);

	// ── views: a tree under construction has no source of its own ─────────────
	const usable = views.filter((candidate) => !candidate.needsSource);
	const picked: View | undefined = usable.find((candidate) => candidate.id === view.id) ?? usable[0];
	const Picture = picked?.render;
	const mode: ViewMode = band.lexemes ? 'full' : 'skeleton';
	const asCons = drawnProjection(picked, projection ?? 'elements') === 'cons';

	const divergence = useMemo(
		() => diverge(draft.tree, truth, ROOT, band.lexemes),
		[draft.tree, truth, band.lexemes],
	);
	const solved = divergence === null;
	const total = useMemo(() => countNodes(truth), [truth]);
	const matched = useMemo(
		() => countMatched(draft.tree, truth, band.lexemes),
		[draft.tree, truth, band.lexemes],
	);
	const used = useMemo(() => usedCounts(draft.tree), [draft.tree]);

	const cursorNode = at(draft.tree, draft.cursor);
	const canUnwrap = draft.cursor !== ROOT && cursorNode !== undefined && typeof cursorNode !== 'string';
	const canDelete = draft.cursor !== ROOT && cursorNode !== undefined;
	const point = insertionPoint(draft);
	const pointText =
		point.parent === ROOT
			? `at the end of the top level (piece ${point.index + 1})`
			: `inside ${whereText(point.parent)}, slot ${point.index + 1}`;

	/**
	 * THE FOCUS: the form currently RECEIVING pieces.
	 *
	 * `selected` was already the cursor, which tells a view where you ARE.
	 * `focus` tells it what to draw — and once a construction is four levels
	 * deep, "draw only the form I am filling" is the difference between a picture
	 * and a wall. The trail above is what gets you back out, which is the whole
	 * reason the contract calls a breadcrumb load-bearing.
	 */
	const focus: SexpPath | null = narrow && point.parent !== ROOT ? point.parent : null;

	const marks = useMemo(() => {
		const base = markUp(draft.tree, truth, band.lexemes, divergence);
		if (focus === null) return base;
		// STOPGAP, 2026-09-18 — DELETE WHEN VIEWS HONOUR `focus`.
		// No view narrows yet, so `focus` alone is invisible. The contract says a
		// view that cannot narrow should EMPHASISE the focus instead, so until
		// they can, this exercise does that emphasis itself by dimming everything
		// outside the focused subtree. Once a view draws the focused sexp as its
		// root, this block is redundant and would double up with the view's own
		// emphasis: remove it, keep the `focus` prop.
		const dimmed = new Map(base);
		const clear = (node: Node, path: SexpPath): void => {
			dimmed.delete(path);
			if (typeof node !== 'string') node.forEach((kid, index) => clear(kid, `${path}.${index}`));
		};
		const step = (node: Node, path: SexpPath): void => {
			const inside = path === focus || path.startsWith(focus + '.');
			const ancestor = focus.startsWith(path + '.');
			if (!inside && !ancestor) {
				clear(node, path);
				dimmed.set(path, 'dim');
				return;
			}
			if (typeof node === 'string') return;
			node.forEach((kid, index) => step(kid, `${path}.${index}`));
		};
		draft.tree.forEach((node, index) => step(node, `$.${index}`));
		return dimmed;
	}, [draft.tree, truth, band.lexemes, divergence, focus]);

	/**
	 * An EDIT: undoable, so it pushes the current draft onto the history.
	 * Deliberately computed from the render's own `draft` rather than inside a
	 * `setDraft` updater — an updater that also calls `setPast` fires twice under
	 * StrictMode and the history grows two entries per click.
	 */
	const apply = (change: (current: Draft) => Draft): void => {
		const next = change(draft);
		if (next === draft) return;
		setPast((history) => [...history, draft]);
		setDraft(next);
	};

	/** A MOVE: just the cursor. Not an edit, so it is not undoable. */
	const move = (where: 'out' | 'in' | 'prev' | 'next' | 'close'): void => {
		setDraft((current) => (where === 'close' ? closeForm(current) : navigate(current, where)));
	};

	const undo = (): void => {
		if (past.length === 0) return;
		setDraft(past[past.length - 1]!);
		setPast(past.slice(0, -1));
	};

	const reset = (): void => {
		setPast([]);
		setDraft({ tree: [], cursor: ROOT });
	};

	const onKeyDown = (event: { key: string; preventDefault: () => void }): void => {
		const key = event.key;
		const digit = Number(key);
		if (key === '(' || key === '[') apply((current) => insert(current, []));
		else if (key === ')' || key === ']') move('close');
		else if (key === 'Backspace' || key === 'Delete') apply(removeCursor);
		else if (key === 'ArrowUp') move('out');
		else if (key === 'ArrowDown') move('in');
		else if (key === 'ArrowLeft') move('prev');
		else if (key === 'ArrowRight') move('next');
		else if (key === 'w') apply(wrapCursor);
		else if (key === 'u') apply(unwrapCursor);
		else if (key === 'z') undo();
		else if (digit >= 1 && digit <= 9 && supply[digit - 1]) {
			apply((current) => insert(current, supply[digit - 1]!.text));
		} else return;
		event.preventDefault();
	};

	const causes = [...new Set(skim.failures.map((failure) => failure.cause))];

	/**
	 * A click in the picture. The harness translates paths back from whichever
	 * projection the view drew in, so what arrives is already in this
	 * construction's terms — or `null` for a cell that has no counterpart here,
	 * which must not be read as "deselect" while a cons picture is on screen.
	 */
	const cursorTo = (path: SexpPath | null): void => {
		if (asCons && path === null) return;
		setDraft((current) => ({ ...current, cursor: path ?? ROOT }));
	};

	// ── the shell's three declared surfaces ───────────────────────────────────

	/**
	 * THE ONE RULE, SAID OUTRIGHT. This is the sentence the wave-2 report had to
	 * supply in prose after the fact; a learner who knows it can start, and a
	 * learner who does not cannot.
	 */
	const task = asCons
		? 'Build this source’s tree — a form swallows what comes next, a lexeme is followed by it. You are building element forms; the picture reads them back as cons pairs.'
		: 'Build this source’s tree — a form swallows what comes next, a lexeme is followed by it.';

	const status = (
		<>
			{matched}/{total} in place · {past.length} move{past.length === 1 ? '' : 's'} · {band.key}
			{asCons ? ' · cons: reading only' : ''}
			{skim.ok ? '' : ` · ${causes.join(' · ')}`}
		</>
	);

	const feedback: Feedback | null = solved
		? total === 0
			? {
					tone: 'right',
					message: 'Nothing to build — and that is the answer.',
					detail: (
						<p>
							<code>skim</code> drained this source to the empty sequence: zero forms.
							{skim.failures.length > 0
								? ` It reported ${skim.failures.length} failure${skim.failures.length === 1 ? '' : 's'} (${causes.join(', ')}) and still handed back a tree — an empty one.`
								: ' No failures either: comments and discarded datums leave nothing behind.'}{' '}
							Your empty workspace matches it. A source can have no forms at all, and that is worth
							having seen once.
						</p>
					),
				}
			: {
					tone: 'right',
					message: `Built it — ${total} sexp${total === 1 ? '' : 's'} in ${past.length} move${past.length === 1 ? '' : 's'}.`,
					detail: (
						<p>
							Your tree is structurally identical to <code>skim.tree</code>
							{band.lexemes ? ', lexeme for lexeme.' : ' in shape — lexemes were not part of this round.'}
							{!skim.ok &&
								' Note that you matched what skim MANAGED to build from broken source, not what the author meant — skim is lenient, so there is always a tree.'}
						</p>
					),
				}
		: draft.tree.length === 0
			? {
					tone: 'neutral',
					message: 'Nothing built yet — open a form with ( ), or place a piece from the rail.',
				}
			: {
					tone: divergence.present ? 'wrong' : 'progress',
					message: divergence.text,
					detail: (
						<p>
							Everything before <code>{divergence.path}</code> — {whereText(divergence.path)} —
							matches. {matched} of {total} sexps are in place, and the picture paints every subtree
							that is already right.
						</p>
					),
				};

	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'choice',
			name: 'pieces',
			label: 'pieces',
			value: band.key,
			options: BANDS.map((candidate) => ({ value: candidate.key, label: candidate.label })),
			describe: () => band.note,
		},
		{
			kind: 'toggle',
			name: 'narrow',
			label: 'narrow',
			value: narrow,
			describe: (value) =>
				!value
					? 'the whole construction is drawn'
					: focus === null
						? 'nothing to narrow to — the cursor is on the top level'
						: asCons
							? `would narrow to ${whereText(focus)} — but a cons picture cannot be told where to narrow`
							: `the picture is narrowed to ${whereText(focus)}; the trail above is the way back out`,
		},
	];

	const onKnob = (name: string, value: KnobValue): void => {
		if (name === 'pieces') setBandKey(String(value));
		else if (name === 'narrow') setNarrow(Boolean(value));
	};

	return (
		<div className="build-the-view--proto-1">
			<style>{STYLE}</style>
			<Exercise
				id="build-the-view--proto-1"
				task={task}
				status={status}
				view={picked}
				feedback={feedback}
				knobs={knobs}
				onKnob={onKnob}
				trail={
					<PathTrail
						path={draft.cursor === ROOT ? null : draft.cursor}
						tree={draft.tree as SexpSequence}
						rootLabel="top level"
						onNavigate={(path) => setDraft((current) => ({ ...current, cursor: path ?? ROOT }))}
					/>
				}
				tools={
					picked ? (
						<ViewPicker
							views={views}
							view={picked}
							selectView={selectView}
							projection={projection ?? 'elements'}
							selectProjection={selectProjection}
							hideSource
						/>
					) : (
						<span className="none">
							every view loaded needs a source, and a tree you are building has none
						</span>
					)
				}
				help={
					<div className="help">
						<p>
							<strong>Where a piece lands.</strong> Inside the cursor, at its end, when the cursor is
							a form; after the cursor, as its next sibling, when the cursor is a lexeme. That one
							rule is the whole insertion model — it makes left-to-right building feel like typing,
							and still lets you go back and revise anywhere.
						</p>
						<p>
							<strong>Keys.</strong> <kbd>(</kbd> new form · <kbd>)</kbd> close form ·{' '}
							<kbd>w</kbd> wrap · <kbd>u</kbd> unwrap · <kbd>⌫</kbd> delete · <kbd>z</kbd> undo ·
							arrows move the cursor · <kbd>1</kbd>–<kbd>9</kbd> place the first nine pieces. The
							picture is the navigation too: click any node to put the cursor on it.
						</p>
						<p>
							<strong>How it is graded.</strong> A plain structural comparison against{' '}
							<code>skim.tree</code>, reported at the FIRST place your tree parts from it — with
							everything before that point marked as already right. In the withheld band every piece
							is the same anonymous mark and only the shape is compared.
						</p>
						<p>
							<strong>Under cons cells</strong> you are still building element forms — the six verbs
							are element verbs, and over pairs <em>wrap</em> and <em>unwrap</em> would mean
							consing and splicing instead. The picture reads your construction back as a chain of
							pairs, which is worth watching; what it cannot carry is the marking, the cursor
							highlight or the narrowing, because the harness crosses between the two answers by
							span and a tree nobody typed has none.
						</p>
					</div>
				}
			>
				<pre className="src">{source === '' ? '(empty source)' : source}</pre>

				{/* ── the verbs: the primary surface of this exercise ──────────── */}
				<div className="verbs">
					<button type="button" className="verb primary" onClick={() => apply((current) => insert(current, []))}>
						( ) new form <kbd>(</kbd>
					</button>
					<button type="button" className="verb primary" disabled={point.parent === ROOT} onClick={() => move('close')}>
						) close form <kbd>)</kbd>
					</button>
					<button type="button" className="verb" disabled={draft.cursor === ROOT && draft.tree.length === 0} onClick={() => apply(wrapCursor)}>
						wrap <kbd>w</kbd>
					</button>
					<button type="button" className="verb" disabled={!canUnwrap} onClick={() => apply(unwrapCursor)}>
						unwrap <kbd>u</kbd>
					</button>
					<button type="button" className="verb" disabled={!canDelete} onClick={() => apply(removeCursor)}>
						delete <kbd>&#9003;</kbd>
					</button>
					<span className="gap" />
					<button type="button" className="verb" disabled={draft.cursor === ROOT} onClick={() => move('out')}>
						&uarr; out
					</button>
					<button type="button" className="verb" onClick={() => move('prev')}>
						&larr;
					</button>
					<button type="button" className="verb" onClick={() => move('next')}>
						&rarr;
					</button>
					<span className="gap" />
					<button type="button" className="verb" disabled={past.length === 0} onClick={undo}>
						undo <kbd>z</kbd>
					</button>
					<button type="button" className="verb" disabled={draft.tree.length === 0} onClick={reset}>
						start over
					</button>
					<span className="where">next piece goes {pointText}</span>
				</div>

				{/* ── the supply rail ──────────────────────────────────────────── */}
				<div className="rail">
					<span className="railhead">pieces</span>
					{supply.map((item, index) => {
						const spent = band.counts ? item.wanted - (used.get(item.text) ?? 0) : null;
						return (
							<button
								key={`${item.text}-${index}`}
								type="button"
								className={['piece', spent !== null && spent < 0 ? 'over' : '', spent === 0 ? 'done' : '']
									.filter(Boolean)
									.join(' ')}
								title={
									band.counts
										? `${spent} left${spent !== null && spent < 0 ? ' — you have used more of these than the source has' : ''}`
										: 'place this lexeme at the cursor'
								}
								onClick={() => apply((current) => insert(current, item.text))}
							>
								<span className="lex">{item.text}</span>
								{spent !== null && <span className="count">{spent}</span>}
								{index < 9 && <span className="key">{index + 1}</span>}
							</button>
						);
					})}
					{supply.length === 0 && <span className="none">this source has no lexemes at all</span>}
				</div>

				{/* ── what they have built ─────────────────────────────────────── */}
				{Picture ? (
					<div
						className="canvas"
						tabIndex={0}
						onKeyDown={onKeyDown}
						onMouseLeave={() => setHovered(null)}
					>
						{/* A view's empty state says "this SOURCE draws no forms" — true for a
						    skim, a lie for a workspace nobody has touched yet. Say it ourselves. */}
						{draft.tree.length === 0 ? (
							<p className="hint">
								Nothing built yet. Open a form with <kbd>( )</kbd>, or place a lexeme from the rail
								above and it lands on the top level.
							</p>
						) : (
							<Picture
								tree={draft.tree as SexpSequence}
								spans={null}
								source={null}
								failures={[]}
								mode={mode}
								blanks={EMPTY_BLANKS}
								marked={marks}
								hovered={hovered}
								selected={draft.cursor === ROOT ? null : draft.cursor}
								focus={focus}
								onHover={setHovered}
								onSelect={cursorTo}
							/>
						)}
					</div>
				) : (
					<p className="hint">No source-free view is loaded, so there is nothing to draw with.</p>
				)}

				{/* ── the answer, disclosed rather than toggled beside the work ── */}
				<Disclosure summary="show me the source’s own tree — this is the answer">
					<div className="canvas truth">
						{Picture ? (
							<Picture
								tree={truth}
								spans={null}
								source={null}
								failures={skim.failures}
								mode={mode}
								blanks={EMPTY_BLANKS}
								marked={
									divergence ? new Map([[divergence.path, 'target' as const]]) : NO_MARKS
								}
								hovered={hovered}
								selected={null}
								focus={null}
								onHover={setHovered}
								onSelect={IGNORE_PATH}
							/>
						) : (
							<p className="hint">no source-free view to draw it with</p>
						)}
					</div>
				</Disclosure>
			</Exercise>
		</div>
	);
};

/**
 * WAVE 3: the chip row, the band note, the cursor paragraph, the view picker,
 * the compare flag and the verdict box are gone — the shell owns all six. What
 * is left is the stage: the source, the verbs, the rail, the canvas.
 */
const STYLE = `
.build-the-view--proto-1 { font: 13px/1.5 system-ui, sans-serif; display: flex; flex-direction: column; }
.build-the-view--proto-1 p { margin: 0; }
.build-the-view--proto-1 code { font: 11.5px/1 ui-monospace, monospace; }
.build-the-view--proto-1 kbd { font: 10px/1 ui-monospace, monospace; border: 1px solid #8886;
	border-radius: 3px; padding: 1px 3px; opacity: .65; }

.build-the-view--proto-1 pre.src { margin: 0 0 .55rem; padding: .5rem .7rem; border: 1px solid #8884;
	border-radius: 8px; background: #80808010; font: 12.5px/1.6 ui-monospace, monospace;
	white-space: pre-wrap; max-height: 7.5rem; overflow: auto; }

.build-the-view--proto-1 .rail, .build-the-view--proto-1 .verbs {
	display: flex; flex-wrap: wrap; gap: .35rem; align-items: center; margin-bottom: .55rem; }
.build-the-view--proto-1 .railhead { font: 10px/1 ui-monospace, monospace; text-transform: uppercase;
	letter-spacing: .06em; opacity: .5; margin-right: .2rem; }
.build-the-view--proto-1 .gap { flex-basis: .8rem; }
.build-the-view--proto-1 .none { font-size: 12px; opacity: .6; font-style: italic; }
.build-the-view--proto-1 .where { font-size: 11.5px; opacity: .6; flex: 1 1 12rem; }

.build-the-view--proto-1 .piece { display: inline-flex; gap: .35rem; align-items: center;
	padding: .3rem .45rem; border: 1px solid #8886; border-radius: 6px; background: transparent;
	color: inherit; cursor: pointer; }
.build-the-view--proto-1 .piece:hover { border-color: currentColor; }
.build-the-view--proto-1 .piece .lex { font: 12.5px/1.2 ui-monospace, monospace; }
.build-the-view--proto-1 .piece .count { font: 10px/1 ui-monospace, monospace; opacity: .6;
	border-left: 1px solid #8884; padding-left: .3rem; }
.build-the-view--proto-1 .piece .key { font: 9px/1 ui-monospace, monospace; opacity: .35; }
.build-the-view--proto-1 .piece.done { opacity: .4; }
.build-the-view--proto-1 .piece.over { border-color: #dd5555; color: #dd5555; }

/* The verbs are the primary surface: bigger, first, and never disclosed. */
.build-the-view--proto-1 .verb { font: 12.5px/1 system-ui, sans-serif; padding: .45rem .6rem;
	border: 1px solid #8886; border-radius: 6px; background: transparent; color: inherit;
	cursor: pointer; display: inline-flex; gap: .35rem; align-items: center; }
.build-the-view--proto-1 .verb:hover:not(:disabled) { border-color: currentColor; }
.build-the-view--proto-1 .verb:disabled { opacity: .35; cursor: default; }
.build-the-view--proto-1 .verb.primary { font-weight: 700; border-color: #8888; background: #80808018; }

.build-the-view--proto-1 .canvas { padding: .6rem; border: 1px solid #8886; border-radius: 10px;
	min-height: 4.5rem; overflow: auto; }
.build-the-view--proto-1 .canvas:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.build-the-view--proto-1 .canvas.truth { border-style: dashed; opacity: .9; }
.build-the-view--proto-1 .hint { font-size: 12px; opacity: .6; }
.build-the-view--proto-1 .help p { margin: 0 0 .45rem; max-width: 48rem; }
`;

const proto: Proto = {
	id: 'build-the-view--proto-1',
	label: 'build the tree',
	blurb:
		'Read the source and construct its tree yourself, piece by piece — drawn live in the view of your choice, graded against skim.tree at the first place it diverges.',
	view: BuildTheView,
};

export default proto;
