/**
 * @file locate — hide the mapping, keep both sides.
 *
 * LEFT: the source, as a character grid, mine. RIGHT: the tree, drawn by
 * WHICHEVER VIEW IS SELECTED. The exercise is the one thing `spans` knows and
 * the student does not: which characters each node owns.
 *
 * Two directions, alternating:
 *   1. FIND THE SPAN — one node is `marked: 'target'` in the picture; drag the
 *      source region it covers.
 *   2. FIND THE NODE — one character is called out in the source; click the
 *      INNERMOST node that owns it. The reveal is the whole chain.
 *
 * THE VIEW NEVER GETS `source` OR `spans` — both are passed `null`. That is the
 * whole conceit: the picture is drawn from the tree alone, so hovering it
 * cannot tell you where the text is. For the same reason the picker offers only
 * `!needsSource` views: a view drawn ON the text (skyline, arcs, rainbow
 * parens) IS the answer key, and this exercise hides the answer key.
 *
 * ─── WAVE 3 ──────────────────────────────────────────────────────────────────
 *
 * THE TRAIL IS THE TEACHING THAT WAS CUT. An earlier pass dropped the
 * "which rung is this" question as puzzle bookkeeping, and it was right to: the
 * naming of a position is not something to be scored, it is something to be
 * READ, all the time, for free. So the chain ladder stays exactly where it was
 * — the reveal, every node covering the offset, outermost first, with its slice
 * — and a live `<PathTrail>` now sits above the stage saying the same thing in
 * words about wherever you are: `1st form › head › 2nd element`. Permanently
 * visible instead of revealed, which is the trade the ladder could not make.
 *
 * FOCUS, AND THE ONE PLACE IT MAY NOT GO. Clicking a crumb narrows the PICTURE
 * to that subtree. It must never narrow, dim, or otherwise touch THE SOURCE
 * PANE: the mapping from tree to text is the entire question, and a focus that
 * greys the source outside the focused span would hand it over for free. So
 * `focus` reaches the view and the `dim` marks, and stops there. That asymmetry
 * is deliberate and is the difference between this exercise and `see the tree`,
 * where focus is free to touch everything.
 *
 * ONE SLIDER WAS TWO KNOBS PLUS A DIRECTION. `difficulty` was doing three jobs
 * at once: choosing how hard a node to ask about, flipping the picture skeletal
 * at 65, and gating unowned characters into play. Now:
 *   · `hardness`  — WHICH nodes get asked about (shallow+long → deep+short),
 *                   and above 55 it lets unowned characters in.
 *   · `skeleton`  — whether the picture shows lexemes at all. A toggle, because
 *                   it always was one.
 *   · `direction` — which way the question runs; it was a row of chips.
 * The bench's `difficulty` still sets all three defaults, so nothing changes
 * until the learner touches one.
 *
 * THE LEAK THE TWO KNOBS MUST KEEP CLOSED. A leaf *is* its source slice, so
 * while the picture prints lexemes "find the span of $.0.1.0" degenerates into
 * spotting the word `square` by eye — matching, not locating. Skeleton mode
 * leaks nothing, so there every node is fair game; below it, from hardness 25
 * up, only BRANCHES are asked about, whose printed form is a bracket. That rule
 * now reads off the two knobs rather than off one number's thresholds, but it
 * is the same rule.
 */

import { useMemo, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type {
	ConsProjection,
	Proto,
	ProtoProperties,
	Sexp,
	SexpPath,
	SexpSequence,
	SpansByPath,
	View,
	ViewProperties,
} from '../../harness/contract.js';
import {
	chainOf,
	consAsSexp,
	consFromTree,
	consSpansAsSpans,
	indexSource,
	makeRandom,
	sexpAt,
	translatePath,
	walkSexps,
} from '../../harness/contract.js';
import type { Feedback, Knob, KnobValue } from '../../harness/shell/index.js';
import { Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';

/** Where the bench's `difficulty` puts the skeleton toggle, until the learner moves it. */
const SKELETON_FROM = 65;
/** From here up, only branches are asked about while the picture still shows lexemes. */
const BRANCHES_FROM = 25;

const NO_BLANKS: ReadonlySet<SexpPath> = new Set<SexpPath>();

// ─── node index ───────────────────────────────────────────────────────────────

type NodeInfo = {
	readonly path: SexpPath;
	readonly depth: number;
	readonly isLeaf: boolean;
	readonly start: number;
	readonly end: number;
	readonly length: number;
	/** 0 = shallow + long (easy), 1 = deep + short (hard). */
	readonly hardness: number;
};

const indexNodes = (tree: readonly Sexp[], spans: SpansByPath) => {
	const raw: Array<Omit<NodeInfo, 'hardness'>> = [];
	walkSexps(tree, (sexp, path, depth) => {
		const span = spans[path];
		if (!span) return; // spans is total, but the type says `| undefined`. Believe the type.
		raw.push({
			path,
			depth,
			isLeaf: typeof sexp === 'string',
			start: span.start,
			end: span.end,
			length: span.end - span.start,
		});
	});
	if (raw.length === 0) return [] as NodeInfo[];

	const maxDepth = Math.max(1, ...raw.map((n) => n.depth));
	const lengths = raw.map((n) => n.length);
	const minLength = Math.min(...lengths);
	const maxLength = Math.max(...lengths);
	const spread = maxLength - minLength;

	return raw.map((n) => {
		const deep = n.depth / maxDepth;
		const long = spread === 0 ? 1 : (n.length - minLength) / spread;
		return { ...n, hardness: 0.55 * deep + 0.45 * (1 - long) };
	});
};

// ─── question ─────────────────────────────────────────────────────────────────

type Question =
	| { kind: 'empty' }
	| { kind: 'span'; node: NodeInfo }
	/** `target` is ALWAYS the innermost owner — the rule is fixed, the ladder teaches. */
	| { kind: 'node'; offset: number; chain: NodeInfo[]; target: NodeInfo | null };

const isSpace = (character: string) =>
	character === ' ' || character === '\t' || character === '\n' || character === '\r';

const aimByHardness = (nodes: readonly NodeInfo[], hardness: number, random: () => number) => {
	const want = hardness / 100;
	const ranked = [...nodes].sort((a, b) => Math.abs(a.hardness - want) - Math.abs(b.hardness - want));
	const band = Math.max(1, Math.min(ranked.length, Math.ceil(ranked.length * 0.3)));
	return ranked[Math.floor(random() * band)] ?? ranked[0]!;
};

const buildQuestion = (
	source: string,
	nodes: readonly NodeInfo[],
	byPath: ReadonlyMap<SexpPath, NodeInfo>,
	owner: ReadonlyArray<SexpPath | null>,
	hardness: number,
	skeleton: boolean,
	seed: number,
	round: number,
	mode: 'both' | 'span' | 'node',
): Question => {
	if (nodes.length === 0) return { kind: 'empty' };
	const random = makeRandom((seed * 7919 + round * 104729 + 17) >>> 0);
	const direction = mode === 'both' ? (round % 2 === 0 ? 'span' : 'node') : mode;

	// Leaf-proofing. While the picture still prints lexemes, a leaf question is
	// solvable by eye-matching, so ask about branches instead. Skeleton mode
	// leaks nothing, so there everything is back in play.
	const leafSafe = skeleton || hardness < BRANCHES_FROM;
	const pool = leafSafe ? nodes : nodes.filter((n) => !n.isLeaf);
	const candidates = pool.length > 0 ? pool : nodes;

	if (direction === 'span') {
		return { kind: 'span', node: aimByHardness(candidates, hardness, random) };
	}

	// FIND THE NODE. High hardness sometimes points at a character the tree
	// never claimed — a comment, a discarded datum, a dangling prefix.
	const orphanChance = hardness <= 55 ? 0 : ((hardness - 55) / 45) * 0.4;
	let offset = -1;
	if (random() < orphanChance) {
		const orphans: number[] = [];
		for (let i = 0; i < source.length; i += 1) {
			if (isSpace(source[i]!) || owner[i] !== null) continue;
			orphans.push(i);
		}
		if (orphans.length > 0) offset = orphans[Math.floor(random() * orphans.length)]!;
	}
	if (offset < 0) {
		const aim = aimByHardness(candidates, hardness, random);
		const own: number[] = [];
		const any: number[] = [];
		for (let i = aim.start; i < aim.end; i += 1) {
			if (isSpace(source[i]!)) continue;
			any.push(i);
			if (owner[i] === aim.path) own.push(i);
		}
		// `'x` is a branch with NO brackets — every one of its characters belongs
		// to a child, so `own` is empty and the aim cannot be hit exactly.
		const reachable = own.length > 0 ? own : any;
		offset = reachable.length > 0 ? reachable[Math.floor(random() * reachable.length)]! : aim.start;
	}

	// The answer is never assumed: it is read back out of the ownership index.
	const ownerPath = owner[offset] ?? null;
	const chain =
		ownerPath === null
			? []
			: chainOf(ownerPath)
					.map((path) => byPath.get(path))
					.filter((node): node is NodeInfo => node !== undefined);
	return { kind: 'node', offset, chain, target: chain[chain.length - 1] ?? null };
};

// ─── bits ─────────────────────────────────────────────────────────────────────

const clip = (text: string, max = 28) =>
	JSON.stringify(text.length > max ? text.slice(0, max) + '…' : text);

const trimRange = (source: string, from: number, to: number): [number, number] => {
	let a = from;
	let b = to;
	while (a < b && isSpace(source[a]!)) a += 1;
	while (b > a && isSpace(source[b - 1]!)) b -= 1;
	return [a, b];
};

const OPENERS = '([{';

/**
 * The tree with every leaf replaced by one identical mark.
 *
 * The trail peeks at the sexp each crumb names, and for a leaf that peek is the
 * lexeme. In skeleton mode that is precisely the tell the picture refuses to
 * show — and here it would also be half the answer — so the trail reads the
 * same skeleton the stage does.
 */
const MARK = '•';
const skeletonize = (tree: SexpSequence): SexpSequence => {
	const strip = (sexp: Sexp): Sexp => (typeof sexp === 'string' ? MARK : sexp.map(strip));
	return tree.map(strip);
};

/** Is `path` inside the focused subtree (the focus itself counts)? */
const inSubtree = (path: SexpPath, root: SexpPath | null): boolean =>
	root === null || path === root || path.startsWith(root + '.');

// ─── the view ─────────────────────────────────────────────────────────────────

type Deal = { key: string; round: number; hits: number; asked: number; streak: number; best: number };
/** `qKey` is the whole question's identity: nudging a knob mid-round builds a
 *  different question, so the answer, the pick and the drag all fall away. */
type Answer = { qKey: string; hit: boolean; pickedPath: SexpPath | null; pickedNone: boolean };
type Drag = { qKey: string; anchor: number; head: number; live: boolean };
type Pick = { qKey: string; path: SexpPath };

const fresh = (key: string): Deal => ({ key, round: 0, hits: 0, asked: 0, streak: 0, best: 0 });

const Locate = (properties: ProtoProperties) => {
	const { source, skim, difficulty, seed, views, view, selectView, selectProjection } = properties;
	// Defaulted: the headless gate builds property objects by hand and the axis
	// is newer than it. A missing projection means the original reading.
	const projection = properties.projection ?? 'elements';
	// The harness hands every proto the cons projection; `ProtoProperties` has
	// not caught up. Deriving it from the element array instead would FAKE the
	// dotted tail — `(1 2 . 3)` would come out as a four-link proper chain — so
	// read the real one and fall back only if it is missing.
	const consGiven = (properties as { readonly cons?: ConsProjection }).cons;

	const key = source + ' ' + String(seed);

	const [mode, setMode] = useState<'both' | 'span' | 'node'>('both');
	/** null = untouched, so the bench's `difficulty` still drives it. */
	const [hardnessKnob, setHardnessKnob] = useState<number | null>(null);
	const [skeletonKnob, setSkeletonKnob] = useState<boolean | null>(null);
	const [dealState, setDeal] = useState<Deal>(() => fresh(key));
	const [answerState, setAnswer] = useState<Answer | null>(null);
	const [dragState, setDrag] = useState<Drag | null>(null);
	const [pickState, setPick] = useState<Pick | null>(null);
	const [hoverPath, setHoverPath] = useState<SexpPath | null>(null);
	const [focus, setFocus] = useState<SexpPath | null>(null);
	/** Said out loud when a cons cell the learner clicked has no element node. */
	const [crossNote, setCrossNote] = useState<string | null>(null);

	const hardness = hardnessKnob ?? difficulty;
	const skeleton = skeletonKnob ?? difficulty >= SKELETON_FROM;

	const deal = dealState.key === key ? dealState : fresh(key);
	const round = deal.round;
	const qKey = `${key} ${hardness} ${skeleton ? 'skel' : 'full'} ${mode} ${round}`;
	const answer = answerState && answerState.qKey === qKey ? answerState : null;
	const drag = dragState && dragState.qKey === qKey ? dragState : null;
	const pick = pickState && pickState.qKey === qKey ? pickState.path : null;

	const nodes = useMemo(() => indexNodes(skim.tree, skim.spans), [skim]);
	const byPath = useMemo(() => new Map(nodes.map((n) => [n.path, n])), [nodes]);
	const index = useMemo(() => indexSource(source, skim.tree, skim.spans), [source, skim]);
	const question = useMemo(
		() => buildQuestion(source, nodes, byPath, index.owner, hardness, skeleton, seed, round, mode),
		[source, nodes, byPath, index, hardness, skeleton, seed, round, mode],
	);

	const record = (hit: boolean, picked: { path: SexpPath | null; none: boolean }) => {
		if (answer) return;
		setAnswer({ qKey, hit, pickedPath: picked.path, pickedNone: picked.none });
		setDeal((previous) => {
			const base = previous.key === key ? previous : fresh(key);
			const streak = hit ? base.streak + 1 : 0;
			return {
				...base,
				key,
				hits: base.hits + (hit ? 1 : 0),
				asked: base.asked + 1,
				streak,
				best: Math.max(base.best, streak),
			};
		});
	};

	const next = () => {
		setDeal((previous) => {
			const base = previous.key === key ? previous : fresh(key);
			return { ...base, key, round: base.round + 1 };
		});
		setAnswer(null);
		setDrag(null);
		setPick(null);
		setHoverPath(null);
		setFocus(null);
		setCrossNote(null);
	};

	// ── source grid interaction ────────────────────────────────────────────────
	const readIndex = (target: EventTarget | null): number | null => {
		const element = target as HTMLElement | null;
		const raw = element?.dataset?.i;
		return raw === undefined ? null : Number(raw);
	};
	const dragging = question.kind === 'span' && !answer;

	const onDown = (event: ReactPointerEvent) => {
		if (!dragging) return;
		const i = readIndex(event.target);
		if (i === null) return;
		event.preventDefault();
		setDrag((previous) =>
			event.shiftKey && previous && previous.qKey === qKey
				? { ...previous, head: i, live: true }
				: { qKey, anchor: i, head: i, live: true },
		);
	};
	const onMove = (event: ReactPointerEvent) => {
		if (!dragging || !drag?.live) return;
		if (event.buttons === 0) {
			setDrag({ ...drag, live: false });
			return;
		}
		const i = readIndex(event.target);
		if (i !== null && i !== drag.head) setDrag({ ...drag, head: i });
	};
	const onUp = () => {
		if (drag?.live) setDrag({ ...drag, live: false });
	};

	const selection: [number, number] | null = drag
		? [Math.min(drag.anchor, drag.head), Math.max(drag.anchor, drag.head) + 1]
		: null;
	const trimmed = selection ? trimRange(source, selection[0], selection[1]) : null;

	const submitSpan = () => {
		if (question.kind !== 'span' || !trimmed) return;
		record(trimmed[0] === question.node.start && trimmed[1] === question.node.end, {
			path: null,
			none: false,
		});
	};

	const submitNode = () => {
		if (question.kind !== 'node' || answer || !pick) return;
		record(question.target !== null && question.target.path === pick, { path: pick, none: false });
	};
	const pickNone = () => {
		if (question.kind !== 'node' || answer) return;
		record(question.target === null, { path: null, none: true });
	};

	// ── what the source pane paints ────────────────────────────────────────────
	// NOTE: `focus` is deliberately absent from every line below. See the header.
	const truth =
		answer && question.kind === 'span'
			? [question.node.start, question.node.end]
			: answer && question.kind === 'node' && question.target
				? [question.target.start, question.target.end]
				: null;
	const badSpan =
		answer && question.kind === 'node' && answer.pickedPath && !answer.hit
			? (() => {
					const n = byPath.get(answer.pickedPath!);
					return n ? [n.start, n.end] : null;
				})()
			: null;
	// Hovering the picture lights up the text ONLY after the round is answered.
	// Before that it would hand over the mapping, which is the whole question.
	const hoverNode = answer && hoverPath ? byPath.get(hoverPath) : undefined;
	const hoverSpan = hoverNode ? [hoverNode.start, hoverNode.end] : null;

	const charClass = (i: number) => {
		const parts = ['c'];
		if (hoverSpan && i >= hoverSpan[0]! && i < hoverSpan[1]!) parts.push('hv');
		if (badSpan && i >= badSpan[0]! && i < badSpan[1]!) parts.push('bad');
		if (truth && i >= truth[0]! && i < truth[1]!) {
			parts.push('tru');
			if (i === truth[0] || i === truth[1]! - 1) parts.push('edge');
		}
		if (question.kind === 'node' && i === question.offset) parts.push('given');
		if (selection && i >= selection[0] && i < selection[1]) parts.push('sel');
		return parts.join(' ');
	};

	const lines = useMemo(() => {
		const out: Array<{ start: number; end: number }> = [];
		let start = 0;
		for (let i = 0; i < source.length; i += 1) {
			if (source[i] === '\n') {
				out.push({ start, end: i });
				start = i + 1;
			}
		}
		out.push({ start, end: source.length });
		return out;
	}, [source]);

	const tooBig = source.length > 8000;

	// ── feedback prose ─────────────────────────────────────────────────────────
	const verdict = (() => {
		if (!answer) return null;
		if (question.kind === 'span') {
			const node = question.node;
			const [a, b] = trimmed ?? [node.start, node.end];
			if (answer.hit) {
				const noBrackets = !OPENERS.includes(source[node.start] ?? '');
				return {
					ok: true,
					lines: [
						`${node.path} is ${clip(source.slice(node.start, node.end))} — offsets ${node.start}–${node.end}.`,
						noBrackets && !node.isLeaf
							? 'Note: this branch has NO brackets in the source. Reader sugar — the tree made a form where you typed a prefix.'
							: '',
					].filter(Boolean),
				};
			}
			const said: string[] = [];
			if (b < node.end) said.push(`It does not end there — ${clip(source.slice(b, node.end))} is still inside it.`);
			if (b > node.end) said.push(`You ran past the end — ${clip(source.slice(node.end, b))} is outside this node.`);
			if (a > node.start) said.push(`It starts earlier: you skipped ${clip(source.slice(node.start, a))}.`);
			if (a < node.start) said.push(`It starts later: ${clip(source.slice(a, node.start))} belongs to something else.`);
			const collision = nodes.find((n) => n.start === a && n.end === b);
			if (collision) said.push(`What you marked is exactly ${collision.path}, a different node.`);
			return { ok: false, lines: said.length > 0 ? said : ['Not this region.'] };
		}
		if (question.kind === 'node') {
			if (answer.hit) {
				return {
					ok: true,
					lines: [
						question.target
							? `${question.target.path} owns offset ${question.offset} — ${clip(source.slice(question.target.start, question.target.end))}.`
							: `Offset ${question.offset} really is in no node. skim kept the character and built nothing from it — a comment, a discarded datum, or a dangling prefix.`,
					],
				};
			}
			if (answer.pickedNone)
				return {
					ok: false,
					lines: [
						`Something does own it: ${question.chain.length} node${question.chain.length === 1 ? '' : 's'} cover offset ${question.offset}.`,
					],
				};
			const picked = answer.pickedPath ? byPath.get(answer.pickedPath) : undefined;
			const rungIndex = picked ? question.chain.findIndex((n) => n.path === picked.path) : -1;
			if (rungIndex >= 0) {
				const theirSteps = question.chain.length - 1 - rungIndex;
				return {
					ok: false,
					lines: [
						`Right chain, wrong rung. ${picked!.path} is ${theirSteps} step${theirSteps === 1 ? '' : 's'} out from the innermost — it does cover the character, but something smaller does too.`,
					],
				};
			}
			return {
				ok: false,
				lines: [
					picked
						? `${picked.path} does not cover offset ${question.offset} at all — its span is ${picked.start}–${picked.end}.`
						: 'Not in the chain.',
				],
			};
		}
		return null;
	})();

	// ── the picture ────────────────────────────────────────────────────────────
	// Only tree-drawn views. A view drawn on the text would be the answer key,
	// and it would get `source: null` from us anyway. The bench's global picker
	// can still hand us one, so fall back rather than render a broken picture.
	const offered = views.filter((candidate) => !candidate.needsSource);
	const picture: View | null = view.needsSource ? (offered[0] ?? null) : view;
	const substituted = picture !== null && picture.id !== view.id;

	// ── the projection axis, under an exercise that withholds spans ────────────
	//
	// THE PICTURE CAN HAVE THE CONS SHAPE; IT STILL CANNOT HAVE THE OFFSETS.
	// The harness re-keys marks, hover, selection and focus onto cons cells BY
	// SPAN — and this exercise hands the view no spans, on purpose, because the
	// mapping from tree to text is the entire question. So under `cons` the marks
	// cannot cross and the target is simply not highlighted. That is a real loss,
	// so it is said out loud on screen rather than left as a mystery.
	//
	// Two things are still done properly:
	//  1. the picture is drawn from the REAL cons tree with its spans stripped,
	//     so a dotted tail is an honest improper chain rather than the proper one
	//     `consFromTree` would invent from the element array;
	//  2. clicks arrive back UP in cons terms and are translated to element paths
	//     here, so grading stays correct — and a cell with no element node is
	//     reported, never graded against a guess.
	// WHICH PROJECTION IS ON SCREEN IS THE VIEW'S ANSWER, NOT THE BENCH'S.
	// `pairs` declares `['cons']` alone, so it draws cons cells even while the
	// bench says `elements`. The harness resolves that per view; this file
	// resolves it the same way, or a click comes back in a language it is not
	// being read in — and here that would be graded.
	const showing = (picture?.projections ?? ['elements']).includes(projection)
		? projection
		: ((picture?.projections ?? ['elements'])[0] ?? 'elements');
	const asCons = showing === 'cons';
	const consForPicture: ConsProjection = useMemo(
		() => ({
			tree: consGiven?.tree ?? consFromTree(skim.tree),
			spans: {} as ConsProjection['spans'],
			ok: consGiven?.ok ?? true,
		}),
		[consGiven, skim.tree],
	);
	/** The cons surface WITH its real spans — ours alone; the view never sees it. */
	const consSurface = useMemo(
		() =>
			consGiven === undefined
				? null
				: {
						tree: consAsSexp(consGiven.tree),
						spans: consSpansAsSpans(consGiven.spans) as SpansByPath,
					},
		[consGiven],
	);
	const elementSurface = { tree: skim.tree, spans: skim.spans };

	/** A path as the view knows it → a path as this exercise knows it. */
	const fromView = (path: SexpPath | null): SexpPath | null => {
		if (path === null || !asCons) return path;
		if (consSurface === null) return null;
		return translatePath(path, consSurface, elementSurface);
	};

	const targetPath =
		question.kind === 'span'
			? question.node.path
			: question.kind === 'node'
				? (question.target?.path ?? null)
				: null;
	const targetInCons =
		asCons && targetPath !== null && consSurface !== null
			? translatePath(targetPath, elementSurface, consSurface)
			: null;
	const targetIsDot = targetPath !== null && sexpAt(skim.tree, targetPath) === '.';

	const marked = useMemo(() => {
		const map = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
		// Focus, in the only place it is allowed to show: the picture. Until every
		// view honours `focus` itself, dim what is outside the focused subtree —
		// the view contract's own fallback for a picture that cannot re-root.
		// The learner chose this path off the tree they can already see, so it
		// reveals nothing about where the text is.
		if (focus !== null) {
			for (const node of nodes) {
				if (!inSubtree(node.path, focus)) map.set(node.path, 'dim');
			}
		}
		if (question.kind === 'span' && !answer) map.set(question.node.path, 'target');
		if (answer) {
			if (question.kind === 'span') map.set(question.node.path, 'right');
			else if (question.kind === 'node' && question.target) map.set(question.target.path, 'right');
			if (!answer.hit && answer.pickedPath) map.set(answer.pickedPath, 'wrong');
		}
		return map;
	}, [question, answer, focus, nodes]);

	const viewProperties: ViewProperties = {
		tree: skim.tree,
		spans: null, // withheld ON PURPOSE — see the file header.
		source: null,
		failures: skim.failures,
		mode: skeleton ? 'skeleton' : 'full',
		blanks: NO_BLANKS,
		marked,
		hovered: hoverPath,
		selected: answer ? answer.pickedPath : pick,
		onHover: (path) => setHoverPath(fromView(path)),
		onSelect: (path) => {
			if (question.kind !== 'node' || answer || path === null) return;
			const moved = fromView(path);
			if (moved === null) {
				setCrossNote(
					'That cell has no node in the element reading — a cdr cell stands for a sublist nobody typed, and the dot is consumed as syntax. Pick one that does.',
				);
				return;
			}
			setCrossNote(null);
			setPick({ qKey, path: moved });
		},
		focus,
		// The real cons shape, with its spans stripped. See the block above.
		cons: consForPicture,
	};

	// What the trail is about. NOT the target while the span question is open:
	// naming it `1st form › head` would translate the address into structure,
	// which is half of what the exercise asks you to do. Your own pick is fair
	// game, and after the answer the trail snaps to the truth alongside the
	// ladder.
	const revealed = answer
		? question.kind === 'span'
			? question.node.path
			: (question.target?.path ?? null)
		: null;
	const trailPath = focus ?? revealed ?? (question.kind === 'node' ? pick : null);

	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'choice',
			name: 'direction',
			label: 'direction',
			value: mode,
			options: [
				{ value: 'both', label: 'alternate' },
				{ value: 'span', label: 'picture → source' },
				{ value: 'node', label: 'source → picture' },
			],
			describe: (value) =>
				value === 'span'
					? 'a node is marked in the picture; drag the text it covers'
					: value === 'node'
						? 'a character is marked in the text; click the node that owns it'
						: 'one of each, turn about',
		},
		{
			kind: 'range',
			name: 'hardness',
			label: 'which nodes',
			min: 0,
			max: 100,
			value: hardness,
			describe: (value) =>
				(value < BRANCHES_FROM
					? 'shallow and long — big obvious regions, leaves in play'
					: value < 55
						? 'middling depth and length'
						: 'deep and short — the hardest node to point at') +
				(value >= BRANCHES_FROM && !skeleton ? ' · branches only while lexemes show' : '') +
				(value > 55 ? ' · characters no node owns are in play' : ''),
		},
		{
			kind: 'toggle',
			name: 'skeleton',
			label: 'shape only',
			value: skeleton,
			describe: (on) =>
				on
					? 'every leaf drawn as one identical mark — nothing to eye-match, so every node is fair game'
					: 'lexemes showing: a printed leaf IS its source slice, so only branches are asked about above 25',
		},
	];

	const onKnob = (name: string, value: KnobValue) => {
		if (name === 'direction') {
			setMode(value as 'both' | 'span' | 'node');
			setAnswer(null);
			setDrag(null);
			setPick(null);
			return;
		}
		if (name === 'hardness') setHardnessKnob(Number(value));
		if (name === 'skeleton') setSkeletonKnob(Boolean(value));
	};

	const feedback: Feedback | null =
		answer && verdict
			? {
					tone: verdict.ok ? 'right' : 'wrong',
					message: verdict.lines[0],
					detail:
						verdict.lines.length > 1 || question.kind === 'node' ? (
							<div className="why">
								{verdict.lines.slice(1).map((text, position) => (
									<p key={position}>{text}</p>
								))}
								{question.kind === 'node' ? (
									<div className="ladder">
										<p className="cap">
											every node covering offset {question.offset}, outermost first
										</p>
										{question.chain.length === 0 ? (
											<p>None. This character is in the source and in no node.</p>
										) : (
											question.chain.map((n, chainIndex) => {
												const stepsOut = question.chain.length - 1 - chainIndex;
												return (
													<div
														key={n.path}
														className={
															'rung' +
															(question.target?.path === n.path ? ' tru' : '') +
															(answer.pickedPath === n.path && !answer.hit ? ' bad' : '')
														}
														onMouseEnter={() => setHoverPath(n.path)}
														onMouseLeave={() => setHoverPath(null)}
													>
														<span className="p">{n.path}</span>
														<span className="dim">
															{stepsOut === 0 ? 'innermost' : `${stepsOut} out`}
														</span>
														<span className="dim">{n.isLeaf ? 'leaf' : 'branch'}</span>
														<span className="slice">{clip(source.slice(n.start, n.end), 46)}</span>
														<span className="dim">
															{n.start}–{n.end}
														</span>
													</div>
												);
											})
										)}
									</div>
								) : null}
							</div>
						) : undefined,
				}
			: null;

	const task =
		question.kind === 'empty'
			? 'Nothing to locate — type a form into the source, or pick another sample.'
			: question.kind === 'span'
				? `Drag across the source region that ${question.node.path} covers — it is the node marked in the picture.`
				: `Click the innermost node in the picture that owns the marked character at offset ${question.offset}.`;

	const status = (
		<>
			streak {deal.streak} · best {deal.best} · {deal.hits}/{deal.asked} ·{' '}
			{skeleton ? 'picture: shape only' : 'picture: lexemes'}
			{focus === null ? '' : ' · narrowed'}
		</>
	);

	const Legend = picture?.legend;

	return (
		<Exercise
			id="locate--proto-1"
			task={task}
			status={status}
			trail={
				<PathTrail
					path={trailPath}
					tree={skeleton ? skeletonize(skim.tree) : skim.tree}
					onNavigate={setFocus}
					rootLabel="whole tree"
				/>
			}
			feedback={feedback}
			knobs={knobs}
			onKnob={onKnob}
			tools={
				<>
					<ViewPicker
						views={views}
						view={picture ?? view}
						selectView={selectView}
						projection={projection}
						selectProjection={selectProjection}
						hideSource
					/>
					{substituted ? (
						<span className="tool-note">
							{view.label} draws on the text — that would be the answer key. Showing{' '}
							{picture?.label}.
						</span>
					) : null}
				</>
			}
			help={
				<>
					<p>
						The picture is drawn from the TREE ALONE — it is handed no spans and no
						source, so hovering it cannot tell you where the text is. That withholding
						is the exercise. Views drawn on the text (skyline, arcs, rainbow parens)
						are not offered here at all: they would be the answer key.
					</p>
					<p>
						<strong>Dragging</strong> forgives leading and trailing whitespace; it does
						not forgive a bracket. A character can be covered by many nodes at once, so
						when you are asked who owns one, the answer is always the SMALLEST — the
						innermost.
					</p>
					<p>
						<strong>shape: cons cells</strong> shows the same source as pairs instead of as
						element arrays — and it is the one place this exercise gives something up.
						Marks are re-keyed between the two readings BY SPAN, and spans are exactly
						what the picture is not allowed to have here, so under cons your target goes
						unmarked and the on-screen note says so. Your clicks are still translated
						back, so a cell that really is a node still grades correctly, and one that is
						not — a cdr cell, or the `.` the cons surface eats as syntax — says so
						instead of being graded against a guess.
					</p>
					<p>
						<strong>The trail</strong> names each step rather than numbering it: element
						0 of a form is its `head`, because in Scheme position is meaning. Click a
						crumb to narrow the picture to that subtree, and the root crumb to get back
						out. Narrowing never touches the source pane — that would give the mapping
						away.
					</p>
					{Legend ? (
						<div className="legend">
							<Legend />
						</div>
					) : null}
				</>
			}
		>
			<div className="locate1">
				<style>{STYLE}</style>

				{question.kind === 'empty' ? (
					<div className="void">
						<p>
							<strong>skim built an empty tree from this source.</strong> That is an answer, not a
							crash — there is simply nothing to point at.
						</p>
						{skim.failures.length > 0 ? (
							<ul>
								{skim.failures.map((failure, index2) => (
									<li key={index2}>
										<code>{failure.cause}</code> at {failure.span.start}–{failure.span.end}:{' '}
										{clip(source.slice(failure.span.start, failure.span.end))}
									</li>
								))}
							</ul>
						) : (
							<p>
								No failures either — every character was a comment or whitespace. Comments leave
								nothing behind.
							</p>
						)}
					</div>
				) : (
					<>
						<div className="panes">
							<div className="pane">
								{tooBig ? (
									<p className="rule">
										Source is over 8000 characters — this proto renders a per-character grid and
										bows out. Shorten it.
									</p>
								) : (
									<div
										className="src"
										onPointerDown={onDown}
										onPointerMove={onMove}
										onPointerUp={onUp}
										onPointerLeave={onUp}
									>
										{lines.map((line, lineIndex) => (
											<span className="ln" key={lineIndex}>
												{Array.from({ length: line.end - line.start }, (_unused, k) => {
													const i = line.start + k;
													return (
														<span key={i} data-i={i} className={charClass(i)}>
															{source[i]}
														</span>
													);
												})}
												{line.end < source.length ? (
													<span data-i={line.end} className={charClass(line.end) + ' nl'}>
														{' '}
													</span>
												) : null}
											</span>
										))}
									</div>
								)}
							</div>

							<div className="pane picture">
								{picture ? (
									<picture.render {...viewProperties} />
								) : (
									<p className="rule">
										Every view the bench knows needs the source text, and this exercise cannot hand
										it over. Nothing to draw.
									</p>
								)}
							</div>
						</div>

						{asCons ? (
							<p className="note">
								Cons cells are on screen, but this exercise withholds spans from the picture —
								and re-keying a mark onto a cons cell is done BY span. So your target is not
								highlighted here.{' '}
								{targetPath === null ? null : targetInCons === null ? (
									targetIsDot ? (
										<>
											It could not be, in any case: <code>{targetPath}</code> is the{' '}
											<code>.</code> leaf, and the cons surface consumes the dot as syntax —
											there is no cell standing for it at all.
										</>
									) : (
										<>
											And <code>{targetPath}</code> has no cons cell of its own to stand on.
										</>
									)
								) : (
									<>
										The cell itself is there — <code>{targetInCons}</code> — just unmarked.
									</>
								)}{' '}
								Clicks are translated back, so answering still works.{' '}
								{projection === 'cons' ? (
									<button
										type="button"
										className="inline"
										onClick={() => selectProjection('elements')}
									>
										back to elements
									</button>
								) : (
									<>This view draws cons cells whatever the bench's shape switch says.</>
								)}
							</p>
						) : null}
						{crossNote ? <p className="note">{crossNote}</p> : null}

						<div className="act">
							{!answer ? (
								question.kind === 'span' ? (
									<>
										<button
											type="button"
											disabled={!trimmed || trimmed[0] >= trimmed[1]}
											onClick={submitSpan}
										>
											that's the span
										</button>
										<span className="rule">
											{trimmed && trimmed[0] < trimmed[1]
												? `marked ${trimmed[0]}–${trimmed[1]} · ${clip(source.slice(trimmed[0], trimmed[1]))}`
												: 'drag across the source, or click one character then shift-click the last one.'}
										</span>
									</>
								) : (
									<>
										<button type="button" disabled={pick === null} onClick={submitNode}>
											that's the node
										</button>
										<button type="button" onClick={pickNone}>
											nothing owns it
										</button>
										<span className="rule">
											{pick === null
												? 'Pick the smallest node covering it — the innermost.'
												: `picked ${pick} · confirm, or click another node.`}
										</span>
									</>
								)
							) : (
								<button type="button" onClick={next}>
									next →
								</button>
							)}
						</div>
					</>
				)}
			</div>
		</Exercise>
	);
};

const STYLE = `
.locate1 { font: 13px/1.5 system-ui, sans-serif; display: flex; flex-direction: column; gap: .5rem; }
.locate1 .dim { opacity: .55; }
.locate1 .rule { font-size: 12px; opacity: .65; }

.locate1 .panes { display: flex; gap: .5rem; flex-wrap: wrap; align-items: flex-start; }
.locate1 .pane { flex: 1 1 22rem; min-width: 15rem; border: 1px solid #8884; border-radius: 8px;
	padding: .55rem; overflow: auto; max-height: 26rem; }
.locate1 .pane.picture { min-height: 4rem; }

.locate1 .src { font: 13px/1.75 ui-monospace, monospace; white-space: pre; cursor: crosshair;
	user-select: none; -webkit-user-select: none; }
.locate1 .src .ln { display: block; min-height: 1.75em; }
.locate1 .src .nl { opacity: .35; }
.locate1 .c { border-radius: 2px; }
.locate1 .c.hv { background: rgba(150,110,255,.30); }
.locate1 .c.bad { background: rgba(225,85,85,.28); }
.locate1 .c.tru { background: rgba(35,185,135,.32); }
.locate1 .c.tru.edge { box-shadow: inset 0 0 0 1.5px rgba(35,185,135,.95); font-weight: 700; }
.locate1 .c.given { background: rgba(70,150,255,.45); box-shadow: inset 0 0 0 1.5px rgba(70,150,255,.95);
	font-weight: 700; }
.locate1 .c.sel { background: rgba(225,165,35,.38); box-shadow: inset 0 -2px 0 rgba(225,165,35,.95); }

.locate1 .note { margin: 0; font-size: 12px; opacity: .8; border-left: 3px solid #8886;
	padding: .1rem .5rem; }
.locate1 .note code { background: #8882; padding: .05rem .25rem; border-radius: 3px; }
.locate1 button.inline { font: inherit; padding: .1rem .35rem; }

.locate1 .act { display: flex; gap: .6rem; align-items: center; flex-wrap: wrap; min-height: 2rem; }
.locate1 button { font: inherit; color: inherit; background: transparent; cursor: pointer;
	border: 1px solid #8886; border-radius: 6px; padding: .3rem .6rem; }
.locate1 button:hover:not(:disabled) { background: #8882; }
.locate1 button:disabled { opacity: .4; cursor: not-allowed; }

.locate1 .void p { margin: 0 0 .4rem; }
.locate1 .void ul { margin: .2rem 0 .5rem; padding-left: 1.2rem; font: 12px/1.7 ui-monospace, monospace; }
.locate1 .void code { background: #8882; padding: .05rem .25rem; border-radius: 3px; }

/* the chain ladder, inside the feedback's own disclosure */
.sh[data-lens='locate--proto-1'] .why p { margin: 0 0 .25rem; font-size: 12.5px; }
.sh[data-lens='locate--proto-1'] .ladder { margin-top: .3rem; }
.sh[data-lens='locate--proto-1'] .ladder .cap { font: 11px/1.5 ui-monospace, monospace;
	text-transform: uppercase; letter-spacing: .06em; opacity: .6; }
.sh[data-lens='locate--proto-1'] .rung { display: flex; gap: .6rem; align-items: baseline; flex-wrap: wrap;
	font: 12px/1.7 ui-monospace, monospace; padding: 0 .3rem; border-radius: 4px; cursor: default; }
.sh[data-lens='locate--proto-1'] .rung:hover { background: #8882; }
.sh[data-lens='locate--proto-1'] .rung.tru { background: rgba(35,185,135,.22); }
.sh[data-lens='locate--proto-1'] .rung.bad { background: rgba(225,85,85,.20); }
.sh[data-lens='locate--proto-1'] .rung .p { min-width: 6rem; opacity: .7; }
.sh[data-lens='locate--proto-1'] .rung .dim { opacity: .55; }
.sh[data-lens='locate--proto-1'] .rung .slice { flex: 1; min-width: 8rem; }


.sh[data-lens='locate--proto-1'] .tool-note { font-size: 11px; opacity: .6; }
`;

const proto: Proto = {
	id: 'locate--proto-1',
	label: 'locate the span',
	blurb:
		'Match picture to text both ways: drag the source a marked node covers, or click the innermost node owning a marked character — with a live trail naming where you are.',
	view: Locate,
};

export default proto;
