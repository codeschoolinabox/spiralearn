/**
 * @file BOX AND POINTER — SICP's own diagram, and the only view in the family
 * that draws the CONS projection rather than the element array.
 *
 * Why it needs its own shape. Every other view draws `tree`, where `(1 2 . 3)`
 * is `['1','2','.','3']`: the dot is an ordinary leaf and the dotted tail is a
 * CONVENTION you have to already know how to read. Here it is a SHAPE — the
 * last cdr holds an atom instead of pointing onward — and the picture cannot
 * help but show it. That is the whole reason this view exists, so the three
 * things a cdr can hold are drawn three unmistakably different ways:
 *
 *   cdr → a pair   plain cell, dot, plain arrow RIGHT to the next pair box
 *   cdr = ()       a diagonal slash filling the cell, no arrow at all
 *   cdr = an atom  ACCENT-tinted cell, thick accent arrow right, and the atom
 *                  in an accent pill ON THE CHAIN ROW — never below it
 *
 * Car contents hang BELOW their cell (SICP's layout): an atom in a rounded box
 * with a short arrow down, a pair as its own chain one row down. `()` in a car
 * is the same slash, drawn in place, because `()` is not a thing to point at.
 *
 * ─── THE HIGHLIGHT CHANNEL, which is the hard part ──────────────────────────
 *
 * `hovered`/`selected`/`blanks`/`marked` are keyed on `SexpPath` — an ELEMENT
 * index. A cons cell has no element index, and `ConsPath` is branded precisely
 * so the compiler refuses the cast. So this view links the two grammars through
 * SPANS: two nodes correspond when their `[start, end)` agree AND their kinds
 * agree (pair↔branch, leaf↔leaf, null↔`[]`). See {@link buildSpanLink} for what
 * that buys and, more importantly, for the three places it does not reach.
 *
 * In `skeleton` mode spans are forbidden (§ ViewMode: a skeleton must derive
 * from the TREE ALONE, or a distractor is distinguishable from the real thing).
 * There this view falls back to {@link buildStructuralLink}, which pairs the two
 * trees positionally and needs no source at all.
 */

import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { ConsSexp, ConsSequence, View, ViewProperties } from '../contract.js';
import { consFromTree, displayLeaf, isConsPair, sexpAt } from '../contract.js';
import type { Sexp, SexpPath, SexpSequence, SpansByPath } from '../../contract.js';

// ─── Geometry. One cell is the unit; everything else is a multiple of it. ─────

/** One cons slot: a square. A pair is two of them side by side. */
const CELL = 22;
const PAIR_W = CELL * 2;
/** Length of the horizontal cdr arrow between two pairs. */
const GAP_X = 26;
/** Length of the vertical car arrow down to whatever the car holds. */
const GAP_Y = 28;
const ATOM_H = 18;
/** Advance width of `ui-monospace` at 11px, near enough for box sizing. */
const CH = 6.7;
const PAD = 16;
/** Vertical air between two top-level forms. */
const FORM_GAP = 34;

/** Stable identity, so the link memo does not recompute on every render. */
const NO_SPANS: Readonly<Record<string, undefined>> = Object.freeze({});

type Box = { readonly w: number; readonly h: number };
type Kind = 'leaf' | 'branch' | 'empty';

/**
 * A cons path held as a PLAIN string, on purpose.
 *
 * `ConsPath` is branded so it cannot be confused with a `SexpPath`, and the
 * brand costs a cast wherever a path is minted. This file never mints one: it
 * walks the cons tree building addresses as strings and only ever uses them to
 * index `cons.spans` and its own maps, so the brand has nothing to protect here.
 * What it MUST protect — a cons address reaching an element-keyed API — is
 * enforced by {@link Link}, whose VALUES are `SexpPath` and whose keys are not:
 * `onHover`, `onSelect`, `blanks` and `marked` are only ever handed a value that
 * came out of a lookup.
 */
type ConsKey = string;

const consKind = (sexp: ConsSexp): Kind =>
	sexp === null ? 'empty' : isConsPair(sexp) ? 'branch' : 'leaf';

const sexpKind = (sexp: Sexp | undefined): Kind | null =>
	sexp === undefined ? null
	: typeof sexp === 'string' ? 'leaf'
	: sexp.length === 0 ? 'empty'
	: 'branch';

// ─── The two links ────────────────────────────────────────────────────────────

/** `ConsPath` → the `SexpPath` naming the same text. Never a cast, always a lookup. */
type Link = ReadonlyMap<string, SexpPath>;

/**
 * Link the two grammars by span. MEASURED against every sample, 2026-09-18.
 *
 * WHAT IT REACHES. Every written node: each leaf, each list's head pair (which
 * spans its own delimiters), each literal `()`, each half of an abbreviation,
 * and — the one that matters — the ATOM IN AN IMPROPER TAIL. In `(1 2 . 3)` the
 * cons atom at `$.0.1.1` spans `[7,8)` and so does the element leaf `$.0.3`, so
 * hovering the dotted tail here lights `3` in every other view. Good.
 *
 * WHERE IT DOES NOT REACH, all three by construction rather than by accident:
 *
 * 1. STRUCTURAL PAIRS. `(1 2 3)`'s `$.0.1` stands for the sublist `(2 3)`, which
 *    nobody wrote; it spans `2 3`, and no element node spans that. Those cells
 *    simply have no counterpart and are left unlinked rather than attached to a
 *    neighbour. They are the majority of the cells on screen.
 * 2. THE DOT. `(1 2 . 3)`'s element tree has a leaf `.` at `$.0.2` spanning
 *    `[5,6)`. The cons surface consumes the dot as syntax and gives it no node,
 *    so that element path has nothing here to light. Blanking or marking it is
 *    a no-op in this view and nowhere else.
 * 3. `misplaced-dot`. `(. a)` skims to `[['.','a']]` but cons-skims to
 *    `[['a',null]]` — the two projections DISAGREE ABOUT THE CONTENTS, not just
 *    the spelling. Kind-matching keeps it honest (`a` still links), but the
 *    element tree's `.` leaf is gone and nothing is invented to stand for it.
 *
 * Ambiguity is real and is resolved, not papered over. Two cons nodes can share
 * one span: in `(a (b c))` the structural tail `$.0.1` and the written head pair
 * `$.0.1.0` both span `(b c)`. Both map forward to the same element path, which
 * is correct — a cdr pointer really does point at that sublist. For the REVERSE
 * direction one of them must win, and it is the LONGEST cons path, which is
 * always the written node (a structural pair is an ancestor of the node it
 * stands for, hence a shorter path). See {@link reverseOf}.
 */
const buildSpanLink = (
	tree: SexpSequence,
	spans: SpansByPath,
	consTree: ConsSequence,
	consSpans: Readonly<Record<string, { readonly start: number; readonly end: number } | undefined>>,
): Link => {
	const bySpan = new Map<string, SexpPath[]>();
	for (const key of Object.keys(spans)) {
		const span = spans[key as SexpPath];
		// Zero-width spans cannot be matched: the cons surface synthesizes a
		// zero-width terminator at the end of every list, and matching those
		// against anything would attach a node nobody wrote to a node somebody did.
		if (!span || span.end <= span.start) continue;
		const at = span.start + ':' + span.end;
		const bucket = bySpan.get(at);
		if (bucket) bucket.push(key as SexpPath);
		else bySpan.set(at, [key as SexpPath]);
	}

	const link = new Map<string, SexpPath>();
	walkCons(consTree, (sexp, path) => {
		const span = consSpans[path];
		if (!span || span.end <= span.start) return;
		const candidates = bySpan.get(span.start + ':' + span.end);
		if (!candidates) return;
		const want = consKind(sexp);
		for (const candidate of candidates) {
			if (sexpKind(sexpAt(tree, candidate)) === want) {
				link.set(path, candidate);
				return;
			}
		}
	});
	return link;
};

/**
 * Link the two grammars POSITIONALLY, with no source at all.
 *
 * Required in `skeleton` mode, where reading `spans` would be a tell, and used
 * for a synthetic tree, where `cons` is `consFromTree(tree)` and `spans` is `{}`
 * so there is nothing to match on anyway. An element array cannot express a
 * dotted tail, so for those trees this is not an approximation — it is exact.
 *
 * It walks both shapes together and STOPS at the first divergence rather than
 * guessing past it, which is what makes it safe to point at a real cons tree
 * too: `(1 2 . 3)` diverges at the dot and everything after it goes unlinked.
 */
const buildStructuralLink = (tree: SexpSequence, consTree: ConsSequence): Link => {
	const link = new Map<string, SexpPath>();

	const step = (sexp: Sexp, cell: ConsSexp, sexpPath: string, consPath: string): void => {
		if (typeof sexp === 'string') {
			if (typeof cell === 'string') link.set(consPath, sexpPath as SexpPath);
			return;
		}
		if (sexp.length === 0) {
			if (cell === null) link.set(consPath, sexpPath as SexpPath);
			return;
		}
		if (!isConsPair(cell)) return;
		link.set(consPath, sexpPath as SexpPath);

		let node: ConsSexp = cell;
		let path = consPath;
		for (let index = 0; index < sexp.length; index += 1) {
			if (!isConsPair(node)) return; // diverged — a dotted tail, or a broken skim
			step(sexp[index]!, node[0], sexpPath + '.' + index, path + '.0');
			node = node[1];
			path = path + '.1';
		}
	};

	consTree.forEach((cell, index) => {
		const sexp = tree[index];
		if (sexp !== undefined) step(sexp, cell, '$.' + index, '$.' + index);
	});
	return link;
};

/**
 * Invert a link, keeping the LONGEST cons path per element path.
 *
 * The forward direction is many-to-one and that is fine. The reverse must be
 * one-to-one or an incoming `hovered` would light two cells at once — the
 * sublist AND the cdr cell pointing at it. The longest path is the written node.
 */
const reverseOf = (link: Link): ReadonlyMap<SexpPath, string> => {
	const reverse = new Map<SexpPath, string>();
	for (const [consPath, sexpPath] of link) {
		const held = reverse.get(sexpPath);
		if (held === undefined || consPath.length > held.length) reverse.set(sexpPath, consPath);
	}
	return reverse;
};

/** Every node of a cons sequence, with its path, pre-order. */
const walkCons = (
	tree: ConsSequence,
	visit: (sexp: ConsSexp, path: string) => void,
): void => {
	const step = (sexp: ConsSexp, path: string): void => {
		visit(sexp, path);
		if (!isConsPair(sexp)) return;
		step(sexp[0], path + '.0');
		step(sexp[1], path + '.1');
	};
	tree.forEach((sexp, index) => step(sexp, '$.' + index));
};

/**
 * THE THIRD LINK: identity, for when the path language IS the cons language.
 *
 * Under `projection: 'cons'` the harness has already put every path the
 * exercise handed down into cons terms — `consAsSexp` makes a pair a
 * two-element branch, so element index 0 is the car and 1 is the cdr, which is
 * exactly how this file addresses its own cells. There is nothing left to
 * translate, and translating anyway would lose the 34.6% of cells (the
 * structural pairs) that the span link cannot reach by construction. So under
 * cons every cell owns its path, including the ones nobody wrote.
 *
 * The other two links stay: `projection: 'elements'` still arrives from any
 * caller that renders this view directly, and that is the case they were
 * measured for.
 */
const identityLink = (consTree: ConsSequence): Link => {
	const link = new Map<string, SexpPath>();
	walkCons(consTree, (_sexp, path) => link.set(path, path as SexpPath));
	return link;
};

// ─── focus ────────────────────────────────────────────────────────────────────

/**
 * WHAT `focus` MEANS HERE, and this view needs it more than any other: the
 * focused node becomes the diagram's root and only it is drawn.
 *
 * MEASURED, and it is why this landed: `(define (fact n) …)` drew **994px**
 * wide. A box-and-pointer diagram grows one pair box PLUS its car's whole
 * subdiagram for every element of every list, so width is roughly the product
 * of the program's length and its nesting — there is no wrapping to fall back
 * on, and a real program leaves the screen almost at once. Focus is not a
 * convenience here, it is the only thing that makes the idiom usable past a
 * toy.
 *
 * The focused path arrives in whatever language the caller speaks: a cons path
 * under `projection: 'cons'` (the harness translated it), an element path
 * otherwise, which is looked up through the link like every other incoming
 * path. An element path with no cell of its own — the `.` of a dotted tail, or
 * anything the span link cannot reach — is not an error and not silently
 * dropped: the whole diagram is drawn and the strip says why.
 */
const consAt = (tree: ConsSequence, path: string): ConsSexp | undefined => {
	const steps = path.split('.').slice(1);
	if (steps.length === 0) return undefined;
	const first = Number(steps[0]);
	if (!Number.isInteger(first)) return undefined;
	let current: ConsSexp | undefined = tree[first];
	for (const step of steps.slice(1)) {
		const slot = Number(step);
		// A cons node has exactly two slots. Anything else is a path from
		// another grammar and resolves to nothing rather than to a guess.
		if (current === undefined || !isConsPair(current) || (slot !== 0 && slot !== 1)) {
			return undefined;
		}
		current = current[slot];
	}
	return current;
};

/** Cons nodes in a subdiagram, counting itself. What the context strip counts. */
const countCons = (sexp: ConsSexp): number =>
	isConsPair(sexp) ? 1 + countCons(sexp[0]) + countCons(sexp[1]) : 1;

/** The path one step out, or `null` at a top-level form. */
const parentOf = (path: string): string | null => {
	const cut = path.lastIndexOf('.');
	const up = path.slice(0, cut);
	return cut < 0 || up === '$' ? null : up;
};

// ─── The view ─────────────────────────────────────────────────────────────────

const Pairs = ({
	tree,
	spans,
	failures,
	mode,
	blanks,
	marked,
	hovered,
	selected,
	onHover,
	onSelect,
	expandAbbreviations,
	// Aliased: `projection` is now a PROPERTY of its own (which answer is on
	// screen), and the cons data may not shadow it.
	cons: consData,
	projection,
	focus,
}: ViewProperties) => {
	/** Hover and selection this view owns, for the cells no element path names. */
	const [localHover, setLocalHover] = useState<string | null>(null);
	const [localSelect, setLocalSelect] = useState<string | null>(null);

	/**
	 * § ViewMode: A SKELETON MUST DERIVE FROM THE TREE ALONE — not for text, and
	 * not for shape either. The real cons projection is folded from the source,
	 * and on `(1 2 . 3)` it is a DIFFERENT SHAPE from the one an element array
	 * can express: a dotted tail where the synthetic derivation has a proper
	 * list. Drawn in skeleton mode that is a tell no distractor could have.
	 *
	 * MEASURED: rendering this view in skeleton mode with the real projection
	 * and with the synthetic one gave different markup on that sample, and on no
	 * other. The harness already substitutes a synthetic cons in skeleton mode,
	 * so nothing in the bench hit it — but the substitution is the CALLER's
	 * discipline, and this rule is the VIEW's obligation. Held here too.
	 *
	 * Not under `projection: 'cons'`: there `tree` already IS the cons shape,
	 * `consFromTree` would fold it a second time, and the caller has by then
	 * chosen the cons answer deliberately.
	 */
	const shapeOnly = mode === 'skeleton' && projection !== 'cons';
	const consTree = useMemo<ConsSequence>(
		() => (shapeOnly ? consFromTree(tree) : (consData?.tree ?? consFromTree(tree))),
		[consData, tree, shapeOnly],
	);
	const consSpans = shapeOnly ? NO_SPANS : (consData?.spans ?? NO_SPANS);

	const link = useMemo<Link>(() => {
		// The path language already IS the cons language — nothing to translate.
		if (projection === 'cons') return identityLink(consTree);
		// § ViewMode: in skeleton mode a view may not read `spans` — not for text
		// and not for geometry. The positional link needs neither.
		if (mode === 'skeleton' || spans === null) return buildStructuralLink(tree, consTree);
		if (Object.keys(consSpans).length === 0) return buildStructuralLink(tree, consTree);
		return buildSpanLink(tree, spans, consTree, consSpans);
	}, [tree, spans, consTree, consSpans, mode, projection]);
	const reverse = useMemo(() => reverseOf(link), [link]);

	/**
	 * Resolve the focus to a CELL of this diagram.
	 *
	 * Three outcomes, and each one is said out loud rather than swallowed:
	 *   - `cell` — drawn as the root.
	 *   - `unreachable` — a real path with no cell here (the `.` of a dotted
	 *     tail, or a node the span link cannot reach). The whole diagram is
	 *     drawn; the strip explains.
	 *   - `missed` — no such path at all. Whole diagram, and the strip says so.
	 */
	const focused = useMemo(() => {
		// `undefined`, not just `null`. MEASURED: three protos predate `focus` and
		// forward only the properties they knew about, so a view rendered through
		// them receives no `focus` key at all. In the browser `withRulings`
		// normalises it; rendered directly — which is what the gate does — it
		// arrives `undefined`, and treating that as a path threw in EVERY view in
		// the family at once. A view may not crash because a caller stayed silent.
		if (focus === null || focus === undefined) {
			return { path: null as string | null, cell: undefined as ConsSexp | undefined, missed: false, unreachable: false };
		}
		const consPath = reverse.get(focus) ?? null;
		if (consPath === null) {
			// It resolves in the ELEMENT tree but owns no cell here, or it
			// resolves nowhere at all. Those are different sentences.
			const exists = projection === 'cons'
				? consAt(consTree, focus) !== undefined
				: sexpAt(tree, focus) !== undefined;
			return { path: null, cell: undefined, missed: !exists, unreachable: exists };
		}
		const cell = consAt(consTree, consPath);
		if (cell === undefined) return { path: null, cell: undefined, missed: true, unreachable: false };
		return { path: consPath, cell, missed: false, unreachable: false };
	}, [focus, reverse, consTree, tree, projection]);

	/** The element path this cons node speaks for, or `null` when none does. */
	const linkOf = (path: string): SexpPath | null => link.get(path) ?? null;
	/**
	 * True when this cons node is THE node for its element path — the written one.
	 * Blanks, marks and incoming highlight go here and nowhere else, so a
	 * structural cdr cell never steals the emphasis meant for the list it points at.
	 */
	const canonical = (path: string): SexpPath | null => {
		const sexpPath = link.get(path);
		return sexpPath !== undefined && reverse.get(sexpPath) === path ? sexpPath : null;
	};

	const stateOf = (path: string): string => {
		const owned = canonical(path);
		const isHovered = localHover === path || (owned !== null && hovered === owned);
		const isSelected = localSelect === path || (owned !== null && selected === owned);
		const mark = owned !== null ? marked.get(owned) : undefined;
		return [
			isHovered ? 'is-hovered' : '',
			isSelected ? 'is-selected' : '',
			mark ? 'mark-' + mark : '',
		]
			.filter(Boolean)
			.join(' ');
	};
	const isBlank = (path: string): boolean => {
		const owned = canonical(path);
		return owned !== null && blanks.has(owned);
	};

	const handlers = (path: string) => ({
		onMouseEnter: () => {
			setLocalHover(path);
			onHover(linkOf(path));
		},
		onClick: (event: { stopPropagation: () => void }) => {
			event.stopPropagation();
			setLocalSelect(path);
			onSelect(linkOf(path));
		},
	});

	// ── layout + emit, one pass, left to right then top to bottom ──────────────

	const edges: ReactNode[] = [];
	const shapes: ReactNode[] = [];
	const hits: ReactNode[] = [];
	let key = 0;
	const next = () => (key += 1);

	const labelOf = (leaf: string): string =>
		mode === 'skeleton' ? '•' : displayLeaf(leaf, expandAbbreviations);

	const atomWidth = (label: string): number => Math.max(CELL, label.length * CH + 12);

	const arrowRight = (x1: number, x2: number, y: number, improper: boolean): void => {
		edges.push(
			<line
				key={'e' + next()}
				className={'arrow' + (improper ? ' imp' : '')}
				x1={x1}
				y1={y}
				x2={x2}
				y2={y}
				markerEnd={improper ? 'url(#pairs-head-imp)' : 'url(#pairs-head)'}
			/>,
		);
	};
	const arrowDown = (x: number, y1: number, y2: number): void => {
		edges.push(
			<line
				key={'e' + next()}
				className="arrow"
				x1={x}
				y1={y1}
				x2={x}
				y2={y2}
				markerEnd="url(#pairs-head)"
			/>,
		);
	};

	/** The slash that means `()`. Drawn IN the slot — `()` is not a thing to point at. */
	const slashCell = (path: string, x: number, y: number): void => {
		shapes.push(
			<g key={'s' + next()} className={'nil ' + stateOf(path)}>
				<line x1={x + 2} y1={y + CELL - 2} x2={x + CELL - 2} y2={y + 2} />
			</g>,
		);
		hits.push(
			<rect
				key={'h' + next()}
				className="hit"
				x={x}
				y={y}
				width={CELL}
				height={CELL}
				{...handlers(path)}
			/>,
		);
	};

	/** A blanked slot: the shape is shown, the content is withheld. */
	const blankCell = (path: string, x: number, y: number): Box => {
		shapes.push(
			<rect
				key={'s' + next()}
				className={'slot ' + stateOf(path)}
				x={x}
				y={y}
				width={CELL}
				height={CELL}
				rx={3}
			/>,
		);
		hits.push(
			<rect
				key={'h' + next()}
				className="hit"
				x={x}
				y={y}
				width={CELL}
				height={CELL}
				{...handlers(path)}
			/>,
		);
		return { w: CELL, h: CELL };
	};

	const atomBox = (
		leaf: string,
		path: string,
		x: number,
		y: number,
		improper: boolean,
	): Box => {
		const label = labelOf(leaf);
		const width = atomWidth(label);
		shapes.push(
			<g key={'s' + next()} className={'atom ' + (improper ? 'imp ' : '') + stateOf(path)}>
				<rect x={x} y={y} width={width} height={ATOM_H} rx={improper ? ATOM_H / 2 : 4} />
				<text x={x + width / 2} y={y + ATOM_H / 2} textAnchor="middle" dominantBaseline="central">
					{label}
				</text>
			</g>,
		);
		hits.push(
			<rect
				key={'h' + next()}
				className="hit"
				x={x}
				y={y}
				width={width}
				height={ATOM_H}
				{...handlers(path)}
			/>,
		);
		return { w: width, h: ATOM_H };
	};

	/**
	 * Draw one cdr chain left to right, with each car's contents hanging below.
	 *
	 * `x` is the left edge of the first pair, `y` the top of the chain row. The
	 * width of a slot is the wider of the pair box and whatever its car draws
	 * below it, which is what stops a deep car from colliding with the next pair.
	 */
	const drawChain = (first: readonly [ConsSexp, ConsSexp], path: string, x: number, y: number): Box => {
		const chain: Array<{ readonly pair: readonly [ConsSexp, ConsSexp]; readonly path: string }> = [];
		let node: ConsSexp = first;
		let walk = path;
		while (isConsPair(node)) {
			chain.push({ pair: node, path: walk });
			walk = walk + '.1';
			node = node[1];
		}
		const terminal = node; // null, or an atom — the improper case
		const terminalPath = walk;
		/** The dotted tail's atom, or `null` when this chain ends properly. */
		const tailAtom: string | null =
			terminal !== null && !isConsPair(terminal) ? terminal : null;

		let cursor = x;
		let right = x;
		let carDepth = 0;
		let hasCar = false;

		chain.forEach((entry, index) => {
			const last = index === chain.length - 1;
			const carPath = entry.path + '.0';
			const car = entry.pair[0];
			const improperTail = last && tailAtom !== null;

			shapes.push(
				<g key={'s' + next()} className={'pair ' + (improperTail ? 'has-imp ' : '') + stateOf(entry.path)}>
					<rect x={cursor} y={y} width={PAIR_W} height={CELL} />
					<line x1={cursor + CELL} y1={y} x2={cursor + CELL} y2={y + CELL} />
				</g>,
			);
			hits.push(
				<rect
					key={'h' + next()}
					className="hit"
					x={cursor}
					y={y}
					width={PAIR_W}
					height={CELL}
					{...handlers(entry.path)}
				/>,
			);
			/*
			 * THE ZOOM AFFORDANCE — a request to draw only this cell.
			 *
			 * It calls `onSelect` with exactly what clicking the cell already
			 * sends, so it grants no power the diagram did not have and cannot
			 * hurt an exercise that reads selection as an answer. What it adds
			 * is the invitation, which matters here more than anywhere: this is
			 * the view that runs off the screen, and "you may look at just this
			 * part" is not something a box-and-pointer diagram says by itself.
			 *
			 * Only on a cell that OWNS a path — a structural cdr cell in the
			 * element projection has none, and a zoom button that sent `null`
			 * would clear the selection instead of narrowing it. Revealed on
			 * hover, which here is state rather than CSS, because the hit rect
			 * sits above the shape and `:hover` would never reach it.
			 */
			if (linkOf(entry.path) !== null && localHover === entry.path) {
				hits.push(
					<g
						key={'h' + next()}
						className="zoom"
						onClick={(event) => {
							event.stopPropagation();
							onSelect(linkOf(entry.path));
						}}
					>
						<title>draw only this cell</title>
						<circle cx={cursor + PAIR_W} cy={y} r={6.5} />
						<text x={cursor + PAIR_W} y={y} textAnchor="middle" dominantBaseline="central">
							⤢
						</text>
					</g>,
				);
			}

			// ── the car slot ──
			let slot = PAIR_W;
			if (isBlank(carPath)) {
				dot(cursor + CELL / 2, y + CELL / 2, false);
				arrowDown(cursor + CELL / 2, y + CELL, y + CELL + GAP_Y);
				const box = blankCell(carPath, cursor, y + CELL + GAP_Y);
				hasCar = true;
				carDepth = Math.max(carDepth, box.h);
				slot = Math.max(PAIR_W, box.w);
			} else if (car === null) {
				slashCell(carPath, cursor, y);
			} else {
				dot(cursor + CELL / 2, y + CELL / 2, false);
				arrowDown(cursor + CELL / 2, y + CELL, y + CELL + GAP_Y);
				const box =
					isConsPair(car)
						? drawChain(car, carPath, cursor, y + CELL + GAP_Y)
						: atomBox(car, carPath, cursor, y + CELL + GAP_Y, false);
				hasCar = true;
				carDepth = Math.max(carDepth, box.h);
				slot = Math.max(PAIR_W, box.w);
			}
			right = Math.max(right, cursor + slot);

			// ── the cdr slot: the whole point of this view ──
			if (!last) {
				dot(cursor + CELL + CELL / 2, y + CELL / 2, false);
				const nextX = cursor + slot + GAP_X;
				arrowRight(cursor + PAIR_W + 2, nextX - 2, y + CELL / 2, false);
				cursor = nextX;
				right = Math.max(right, cursor + PAIR_W);
				return;
			}

			if (tailAtom === null) {
				// PROPER: the chain ends. A slash, and no arrow anywhere.
				if (isBlank(terminalPath)) blankCell(terminalPath, cursor + CELL, y);
				else slashCell(terminalPath, cursor + CELL, y);
				right = Math.max(right, cursor + PAIR_W);
				return;
			}

			// IMPROPER: the cdr holds an ATOM. Accent cell, accent arrow, and the
			// atom sits ON THE ROW — never below it, where a car would be.
			dot(cursor + CELL + CELL / 2, y + CELL / 2, true);
			const tailX = cursor + PAIR_W + GAP_X;
			arrowRight(cursor + PAIR_W + 2, tailX - 2, y + CELL / 2, true);
			const box =
				isBlank(terminalPath)
					? blankCell(terminalPath, tailX, y)
					: atomBox(tailAtom, terminalPath, tailX, y + (CELL - ATOM_H) / 2, true);
			right = Math.max(right, tailX + box.w);
		});

		return { w: right - x, h: CELL + (hasCar ? GAP_Y + carDepth : 0) };
	};

	/** A pointer's origin. Every slot that points at something wears one. */
	function dot(cx: number, cy: number, improper: boolean): void {
		shapes.push(
			<circle key={'s' + next()} className={'dot' + (improper ? ' imp' : '')} cx={cx} cy={cy} r={2.6} />,
		);
	}

	const place = (sexp: ConsSexp, path: string, x: number, y: number): Box => {
		if (isBlank(path)) return blankCell(path, x, y);
		if (sexp === null) {
			slashCell(path, x, y);
			return { w: CELL, h: CELL };
		}
		if (!isConsPair(sexp)) return atomBox(sexp, path, x, y, false);
		return drawChain(sexp, path, x, y);
	};

	// THE ROOTS. Under focus there is exactly one and it is the focused cell:
	// this view draws IT, not the whole diagram with a cell picked out. Cons
	// paths stay real — `place` starts at the focused path and appends — so
	// `blanks`, `marked`, `hovered`, `selected` and `onSelect` all keep working
	// across a focus change without the caller translating anything.
	const roots: ReadonlyArray<readonly [ConsSexp, string]> =
		focused.path === null
			? consTree.map((sexp, index) => [sexp, '$.' + index] as const)
			: [[focused.cell as ConsSexp, focused.path] as const];

	let cursorY = PAD;
	let widest = PAD;
	roots.forEach(([sexp, path]) => {
		const box = place(sexp, path, PAD, cursorY);
		widest = Math.max(widest, PAD + box.w);
		cursorY += box.h + FORM_GAP;
	});
	const width = widest + PAD;
	const height = Math.max(CELL + PAD * 2, cursorY - FORM_GAP + PAD);

	/**
	 * THE CONTEXT STRIP — which projection is on screen, and, under focus, how
	 * much is not drawn plus the two ways back out.
	 *
	 * The remainder is a COUNT and not a stub. A half-drawn pointer coming in
	 * from the left was the tempting alternative and it is the one thing this
	 * diagram must not draw: every arrow here is a cdr or a car, and an arrow
	 * from nowhere would be a pointer whose source the learner is invited to
	 * reason about and cannot see.
	 *
	 * THE WAY OUT GOES THROUGH `onSelect` — there is no `onFocus`, and the
	 * exercise owns the focus. These are requests, rendered only once a focus is
	 * in force, which is proof the exercise drives one. The step out is taken in
	 * the CALLER's path language, whichever that is, so it lands where the
	 * caller expects.
	 */
	const shownCount = focused.cell === undefined ? null : countCons(focused.cell);
	const totalCount = consTree.reduce((sum: number, sexp) => sum + countCons(sexp), 0);
	const up = focus === null || focus === undefined ? null : parentOf(focus);
	const strip = (
		<div className="ctx">
			<span className="proj">cons cells</span>
			{focused.missed ? (
				<span className="miss">that focus is not in this tree — drawing all of it</span>
			) : focused.unreachable ? (
				<span className="miss">
					that focus has no cell here — the cons surface has no node for it — so the
					whole diagram is drawn
				</span>
			) : shownCount === null ? null : (
				<>
					<span className="count">
						showing {shownCount} of {totalCount} cells
					</span>
					{up === null ? null : (
						<button type="button" onClick={() => onSelect(up as SexpPath)} title="draw the cell around this one">
							↑ out
						</button>
					)}
					<button type="button" onClick={() => onSelect(null)} title="draw the whole diagram again">
						all
					</button>
				</>
			)}
		</div>
	);

	return (
		<div className="view-pairs" onMouseLeave={() => { setLocalHover(null); onHover(null); }}>
			<style>{STYLE}</style>

			{strip}

			{consTree.length === 0 ? (
				<p className="empty">
					No pairs at all — this source builds nothing to draw. A box-and-pointer
					diagram of nothing is an empty page, which is the honest picture.
				</p>
			) : (
				<svg
					className="stage"
					width={width}
					height={height}
					viewBox={`0 0 ${width} ${height}`}
					role="img"
					aria-label="box and pointer diagram"
					onMouseLeave={() => { setLocalHover(null); onHover(null); }}
					onClick={() => { setLocalSelect(null); onSelect(null); }}
				>
					<defs>
						<marker
							id="pairs-head"
							viewBox="0 0 8 8"
							refX={7}
							refY={4}
							markerWidth={7}
							markerHeight={7}
							orient="auto"
							markerUnits="userSpaceOnUse"
						>
							<path className="head" d="M0 0 L8 4 L0 8 Z" />
						</marker>
						<marker
							id="pairs-head-imp"
							viewBox="0 0 8 8"
							refX={7}
							refY={4}
							markerWidth={8}
							markerHeight={8}
							orient="auto"
							markerUnits="userSpaceOnUse"
						>
							<path className="head imp" d="M0 0 L8 4 L0 8 Z" />
						</marker>
					</defs>
					{edges}
					{shapes}
					{hits}
				</svg>
			)}

			{mode === 'full' && failures.length > 0 && (
				<p className="broken">
					drawn anyway — {failures.length} failure{failures.length === 1 ? '' : 's'}:{' '}
					{[...new Set(failures.map((failure) => failure.cause))].join(' · ')}
				</p>
			)}
		</div>
	);
};

/**
 * HOW TO READ THIS PICTURE — and this view needs it more than any other in the
 * family. It shipped with no way in: a reader who has never seen a cons cell was
 * given a grid of squares and arrows and left to infer the rules.
 *
 * THE FOUR CHANNELS OF THE IMPROPER TAIL ARE SPELLED OUT, deliberately and at
 * length relative to everything else here, because that marking is the single
 * most important thing this view draws — it is the reason the view exists, the
 * one place where a dotted tail is a SHAPE and not a convention — and it is
 * spread across four properties at once (the box's stroke, the dot, the arrow's
 * weight, and an atom sitting ON the chain row in a pill rather than hanging
 * below in a rectangle). Four simultaneous cues that all mean one thing are
 * unreadable unless someone says so once.
 */
const Legend = () => (
	<div className="legend-pairs">
		<style>{LEGEND_STYLE}</style>
		<p className="head">A pair is two slots: the car on the left, the cdr on the right.</p>
		<span>
			<Chip kind="chain" /> cdr points on to the next pair — the list continues
		</span>
		<span>
			<Chip kind="nil" /> a slash means <code>()</code> — the list ends here
		</span>
		<span>
			<svg width={30} height={30} aria-hidden="true">
				<rect className="c" x={0.5} y={0.5} width={17} height={11} />
				<line className="c" x1={9} y1={0.5} x2={9} y2={11.5} />
				<circle className="d" cx={4.5} cy={6} r={1.7} />
				<line className="a" x1={4.5} y1={12} x2={4.5} y2={19} markerEnd="" />
				<rect className="c" x={0.5} y={19.5} width={9} height={8} rx={2} />
			</svg>
			whatever the car holds hangs BELOW it
		</span>
		<p className="imp-head">
			When the cdr holds an atom the list is <strong>improper</strong> — a dotted
			tail, <code>(1 2 . 3)</code>. Four things change at once, and they all mean
			that:
		</p>
		<ol className="channels">
			<li>
				<span className="sw stroke" /> the pair's box is stroked in the accent
			</li>
			<li>
				<span className="sw dot" /> its cdr dot is the accent
			</li>
			<li>
				<span className="sw arrow" /> the arrow out is thicker, and the accent
			</li>
			<li>
				<span className="sw pill" /> the atom sits <em>on the chain row</em> in a
				rounded pill — never below, where a car would be
			</li>
		</ol>
	</div>
);

const LEGEND_STYLE = `
.legend-pairs {
	--imp: #b8500f;
	display: flex; flex-wrap: wrap; gap: .3rem .9rem; align-items: center;
	font: 11px/1.5 system-ui, sans-serif; opacity: .9;
}
@media (prefers-color-scheme: dark) { .legend-pairs { --imp: #f59e5a; } }
.legend-pairs > span { display: inline-flex; gap: .35rem; align-items: center; }
.legend-pairs .head, .legend-pairs .imp-head { flex-basis: 100%; margin: .2rem 0 0; }
.legend-pairs .imp-head { color: var(--imp); }
.legend-pairs code { font: 11px/1 ui-monospace, monospace; }
.legend-pairs .channels { flex-basis: 100%; margin: .1rem 0 0; padding-left: 1.3rem;
	display: flex; flex-direction: column; gap: .15rem; }
.legend-pairs .channels li { padding-left: .1rem; }
.legend-pairs .sw { display: inline-block; vertical-align: middle; margin-right: .3rem; }
.legend-pairs .sw.stroke { width: 14px; height: 10px; border: 1.8px solid var(--imp); }
.legend-pairs .sw.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--imp); }
.legend-pairs .sw.arrow { width: 16px; height: 0; border-top: 2px solid var(--imp); }
.legend-pairs .sw.pill { width: 16px; height: 9px; border-radius: 4.5px; border: 1.8px solid var(--imp); }
.legend-pairs .chip .c { fill: none; stroke: currentColor; stroke-width: 1; }
.legend-pairs .chip .d { fill: currentColor; }
.legend-pairs .chip .a { stroke: currentColor; stroke-width: 1; }
.legend-pairs .chip.imp .a, .legend-pairs .chip.imp .d { stroke: var(--imp); fill: var(--imp); }
.legend-pairs .chip.imp .pill { stroke: var(--imp); stroke-width: 1.4; }
.legend-pairs svg .c { fill: none; stroke: currentColor; stroke-width: 1; }
.legend-pairs svg .d { fill: currentColor; }
.legend-pairs svg .a { stroke: currentColor; stroke-width: 1; }
`;

/** The legend's miniatures. Same three shapes, at a sixth of the size. */
const Chip = ({ kind }: { readonly kind: 'chain' | 'nil' | 'imp' }) => (
	<svg className={'chip ' + kind} width={38} height={14} viewBox="0 0 38 14" aria-hidden="true">
		<rect className="c" x={0.5} y={1.5} width={17} height={11} />
		<line className="c" x1={9} y1={1.5} x2={9} y2={12.5} />
		{kind === 'nil' ? (
			<line className="c" x1={10} y1={11} x2={16.5} y2={3} />
		) : (
			<>
				<circle className="d" cx={13} cy={7} r={1.7} />
				<line className="a" x1={18} y1={7} x2={26} y2={7} />
				{kind === 'chain' ? (
					<>
						<rect className="c" x={27.5} y={1.5} width={10} height={11} />
						<line className="c" x1={32.5} y1={1.5} x2={32.5} y2={12.5} />
					</>
				) : (
					<rect className="c pill" x={27.5} y={3} width={10} height={8} rx={4} />
				)}
			</>
		)}
	</svg>
);

/**
 * Two channels only, and both are structural: STROKE WEIGHT separates a box
 * from an arrow, and ONE ACCENT HUE is reserved — the whole file over — for the
 * improper tail. Nothing here is coloured by what a leaf says, because a cons
 * diagram is a picture of shape and a hue would be a second claim about it.
 */
const STYLE = `
.view-pairs {
	--imp: #b8500f;
	font: 11px/1.4 ui-monospace, monospace;
}
@media (prefers-color-scheme: dark) { .view-pairs { --imp: #f59e5a; } }

/* THE LEGEND IS NOT DRAWN HERE ANY MORE. It moved to View.legend, which the
   shell shows in its help disclosure: a legend belongs to the picture, not to
   eleven exercises re-explaining it, and switching the view should switch it.
   Wave 3 section 2, and why the inline bar is gone rather than duplicated. */

.view-pairs .ctx {
	display: flex; flex-wrap: wrap; gap: .45rem; align-items: center;
	font: 11px/1.4 system-ui, sans-serif; margin-bottom: .6rem;
}
.view-pairs .ctx .proj { padding: 0 .3rem; border: 1px solid #8886; border-radius: 3px;
	font: 10px/1.5 ui-monospace, monospace; letter-spacing: .03em; opacity: .8; }
.view-pairs .ctx .count { opacity: .6; }
.view-pairs .ctx .miss { color: var(--imp); }
.view-pairs .ctx button {
	font: 11px/1 system-ui, sans-serif; padding: .22rem .4rem; cursor: pointer;
	border: 1px solid #8886; border-radius: 5px; background: transparent; color: inherit;
}
.view-pairs .ctx button:hover { border-color: currentColor; }

.view-pairs .zoom { cursor: pointer; }
.view-pairs .zoom circle { fill: #8883; stroke: currentColor; stroke-width: 1.2; }
.view-pairs .zoom text { fill: currentColor; font: 9px/1 system-ui, sans-serif; }

.view-pairs .empty { font-family: system-ui, sans-serif; opacity: .7; max-width: 34rem; }
.view-pairs .broken {
	margin-top: .6rem; font: 11px/1.4 ui-monospace, monospace; color: #d55; opacity: .85;
}
.view-pairs .stage { display: block; max-width: 100%; overflow: visible; }

.view-pairs .pair rect { fill: none; stroke: currentColor; stroke-width: 1.2; }
.view-pairs .pair line { stroke: currentColor; stroke-width: 1.2; }
.view-pairs .pair.has-imp rect { stroke: var(--imp); }

.view-pairs .dot { fill: currentColor; }
.view-pairs .dot.imp { fill: var(--imp); }

.view-pairs .arrow { stroke: currentColor; stroke-width: 1.2; }
.view-pairs .arrow.imp { stroke: var(--imp); stroke-width: 2; }
.view-pairs .head { fill: currentColor; }
.view-pairs .head.imp { fill: var(--imp); }

.view-pairs .nil line { stroke: currentColor; stroke-width: 1.2; }

.view-pairs .atom rect { fill: none; stroke: currentColor; stroke-width: 1; opacity: .55; }
.view-pairs .atom text { fill: currentColor; font: 11px/1 ui-monospace, monospace; }
.view-pairs .atom.imp rect { stroke: var(--imp); stroke-width: 1.8; opacity: 1; }
.view-pairs .atom.imp text { fill: var(--imp); font-weight: 700; }

.view-pairs .slot { fill: none; stroke: currentColor; stroke-width: 1.2; stroke-dasharray: 3 2.5; opacity: .75; }

.view-pairs .hit { fill: transparent; cursor: pointer; }

.view-pairs .is-hovered rect, .view-pairs .is-hovered line, .view-pairs .is-hovered circle { stroke-width: 2.4; }
.view-pairs .is-hovered text { font-weight: 700; }
.view-pairs .is-hovered rect { fill: #8883; }
.view-pairs .is-selected rect { fill: #8885; }
.view-pairs .is-selected rect, .view-pairs .is-selected line { stroke-width: 2.4; }
.view-pairs .mark-target rect { fill: color-mix(in srgb, currentColor 14%, transparent); stroke-dasharray: 4 2; }
.view-pairs .mark-right rect { fill: #2a855a55; }
.view-pairs .mark-wrong rect { fill: #d5555555; }
.view-pairs .mark-dim { opacity: .3; }
`;

const view: View = {
	id: 'pairs',
	label: 'box and pointer',
	blurb:
		"SICP's own diagram: cons cells, cdr running right, cars hanging below — the one picture where a dotted tail is a shape and not a convention.",
	needsSource: false,
	/**
	 * CONS ALONE. Box-and-pointer IS the cons projection drawn; there is no
	 * element-array reading of it, and offering one would mean drawing a picture
	 * of pairs from data that has none.
	 */
	projections: ['cons'],
	render: Pairs,
	legend: Legend,
};

export default view;
