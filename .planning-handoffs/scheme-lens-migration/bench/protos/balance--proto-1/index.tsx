/**
 * @file balance--proto-1 — the tree you TYPED beside the tree you MEANT.
 *
 * The exercise only exists because `skim` is lenient: it hands back a tree AND
 * the failures, with spans. So a broken source is not an error screen, it is a
 * picture of a consequence — `(((` really does build `[[[[]]]]`, and the four
 * nested empty boxes on the right are the whole lesson.
 *
 * The student repairs in place: arm a delimiter, click the gap it belongs in,
 * and the failure disappears as the tree re-shapes. `source` is a prop we
 * cannot write, so the edited copy lives here and `skim` is called locally.
 *
 * ─── WAVE 3: THE WALL COMES DOWN ─────────────────────────────────────────────
 *
 * This file's own author wrote that it "may simply read as busy", and listed
 * why: SEVEN simultaneous surfaces — verdict line, tool tray, marked source,
 * depth ribbon, diagnosis list, tree, legend. Every one was good. All seven at
 * once were a wall. That is not a content problem, it is a disclosure problem,
 * and the shell is the fix. What happened to each:
 *
 *   verdict line   → `task` (one imperative) + `status` (one line of state).
 *   tool tray      → kept, moved BESIDE the source where it acts. It is not
 *                    chrome; it is the instrument, and it belongs on the stage.
 *   marked source  → THE STAGE. Everything else is subordinate to it now.
 *   depth ribbon   → DELETED. `skyline` is a first-class view drawing depth per
 *                    character on the source, and the ribbon was always a
 *                    private, worse copy of it. One click in the picker gets it
 *                    back, better, and every other exercise gets it too.
 *   diagnosis list → ONE diagnosis in the feedback slot. The rest are disclosed
 *                    behind it, and clicking one makes it the visible one. A
 *                    learner repairs one thing at a time; a list of four
 *                    simultaneous complaints is how a beginner is taught that
 *                    a compiler hates them.
 *   tree           → delegated to `props.view`. The hand-rolled tree went with
 *                    it: eight registered views draw the consequence better
 *                    than one private renderer, and `arcs` in particular draws
 *                    `)))` as three dashed stubs that never land, which is the
 *                    exact picture this exercise wanted its dashed edge for.
 *                    The one thing kept verbatim is the JSON shape line — no
 *                    view prints `[[[[]]]]`, and that string is the punchline.
 *   legend         → `View.legend`, owned by the picture, shown in `help`.
 *
 * KEPT, deliberately and without change:
 *   - `applicability: (skim) => !skim.ok`. The only proto in the bench with a
 *     gate, and it works — it refuses 8 of 14 samples and says why.
 *   - the seeded **break it** button. Given a balanced source it removes one
 *     REAL delimiter, so the exercise has something to do on every sample
 *     instead of only on the broken half.
 *   - the five help tiers, now a NAMED CHOICE rather than a slider. They were
 *     never a range: `helpOf` was five plateaus cut out of 0–100, and a learner
 *     dragging from 44 to 46 crossed from "named" to "pointed at" with nothing
 *     on screen to say a boundary had been passed. Named, they are choosable.
 */

import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import skimSource from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim.js';
import skimCons from '/Users/master/Documents/0-teach-code/0-spiralearn/0-curriculum-committee/0-curricula/src/lib/study-lenses/lib/scheming/skimming/skim-cons.js';
import type {
	Proto,
	ProtoProperties,
	SexpPath,
	SkimResult,
	SourceFailure,
	SourceFailureCause,
	ViewProperties,
} from '../../harness/contract.js';
import { classifyLeaves, makeRandom, sexpAt, walkSexps } from '../../harness/contract.js';
import { Exercise, PathTrail, ViewPicker } from '../../harness/shell/index.js';
import type { Feedback, Knob, KnobValue } from '../../harness/shell/index.js';

// ─── copy ─────────────────────────────────────────────────────────────────────

type Family = 'bracket' | 'run' | 'token';
type Copy = { readonly title: string; readonly why: string; readonly family: Family };

/** Explanations, not diagnostics. Each one says what SKIM DID, not what you broke. */
const COPY: Record<SourceFailureCause, Copy> = {
	'unclosed-list': {
		title: 'this bracket was opened and never closed',
		why: 'Everything after it fell inside the box it opened. skim closed the box for you at the last thing it found, so the tree still draws — the picture beside the source is what that cost.',
		family: 'bracket',
	},
	'unexpected-close': {
		title: 'a closing bracket with nothing open',
		why: 'There was no box here to close, so skim wrote the complaint down and threw the bracket away. A close on its own builds nothing: look at the picture.',
		family: 'bracket',
	},
	'delimiter-mismatch': {
		title: 'closed with the wrong kind of bracket',
		why: 'You opened round and closed square (or the other way round). skim closed the box anyway and noted it once — one typo, one complaint, not two.',
		family: 'bracket',
	},
	'dangling-prefix': {
		title: 'a quote mark with nothing to quote',
		why: "A ' , ` , , , ,@ or #; has to sit in front of something. This one reached the end of its box with nothing after it, so it was dropped — it is not in the tree at all.",
		family: 'token',
	},
	'unterminated-string': {
		title: 'a string that never ends',
		why: 'A " opens a string, and every character after it is text — parentheses included. With no closing ", the rest of your source became string contents, which is why so little reached the tree.',
		family: 'run',
	},
	'invalid-escape': {
		title: 'a backslash skim does not recognise',
		why: 'Only \\a \\b \\t \\n \\r \\" and \\\\ are escapes. This one is taken literally and the string keeps going, so the damage stops at these two characters.',
		family: 'run',
	},
	'unterminated-block-comment': {
		title: 'a block comment that never ends',
		why: '#| runs until |# . There is no |# , so everything from here on is comment — and comments leave no shape behind.',
		family: 'run',
	},
	'misplaced-dot': {
		title: 'a dot where one cannot go',
		why: 'A skimmed form is a flat list of elements, so a dot is an ordinary leaf here. If you are seeing this, something upstream changed.',
		family: 'token',
	},
	'unreadable-token': {
		title: 'skim could not tell what this is',
		why: 'It is not a number, not a symbol, not a string. It is not in the tree — nothing was built from it.',
		family: 'token',
	},
};

// ─── repairs ──────────────────────────────────────────────────────────────────

type Repair =
	| { readonly kind: 'insert'; readonly at: number; readonly text: string; readonly label: string }
	| { readonly kind: 'erase'; readonly at: number; readonly len: number; readonly label: string }
	| { readonly kind: 'replace'; readonly at: number; readonly len: number; readonly text: string; readonly label: string };

const applyRepair = (source: string, repair: Repair): string => {
	if (repair.kind === 'insert') return source.slice(0, repair.at) + repair.text + source.slice(repair.at);
	if (repair.kind === 'erase') return source.slice(0, repair.at) + source.slice(repair.at + repair.len);
	return source.slice(0, repair.at) + repair.text + source.slice(repair.at + repair.len);
};

type BranchSpan = { readonly path: SexpPath; readonly start: number; readonly end: number };

const repairFor = (
	failure: SourceFailure,
	source: string,
	byStart: Map<number, BranchSpan>,
	byEnd: Map<number, BranchSpan>,
): Repair | null => {
	const { start, end } = failure.span;
	const text = source.slice(start, end);
	const len = end - start;

	switch (failure.cause) {
		case 'unclosed-list': {
			const close = source[start] === '[' ? ']' : ')';
			const branch = byStart.get(start);
			return {
				kind: 'insert',
				at: branch ? branch.end : source.length,
				text: close,
				label: `add the ${close} it is waiting for`,
			};
		}
		case 'unexpected-close':
			return { kind: 'erase', at: start, len, label: `delete this ${text}` };
		case 'delimiter-mismatch': {
			const branch = byEnd.get(end);
			const open = branch ? source[branch.start] : '(';
			const want = open === '[' ? ']' : ')';
			return { kind: 'replace', at: start, len, text: want, label: `change ${text} into ${want}, to match the ${open}` };
		}
		case 'dangling-prefix':
			return { kind: 'erase', at: start, len, label: `delete the ${text} with nothing after it` };
		case 'unterminated-string':
			return { kind: 'insert', at: end, text: '"', label: 'close the string with "' };
		case 'invalid-escape':
			return { kind: 'erase', at: start, len: 1, label: 'drop the backslash' };
		case 'unterminated-block-comment':
			return { kind: 'insert', at: end, text: ' |#', label: 'close the comment with |#' };
		default:
			return null;
	}
};

// ─── the help gradient, as five named tiers ───────────────────────────────────
//
// It was `difficulty < 20 ? 3 : difficulty < 45 ? 2 : …` — five plateaus wearing
// a continuum's clothes, which is wave finding #1 in one line of code. The tiers
// are unchanged; only their addressability is. The slider still picks the
// OPENING tier, then the learner owns it.

type Tier = 'walked-through' | 'named' | 'pointed-at' | 'counted' | 'cold';

const TIERS: ReadonlyArray<{
	readonly value: Tier;
	readonly label: string;
	readonly level: number;
	readonly says: string;
}> = [
	{ value: 'walked-through', label: 'walked through', level: 3, says: 'marked, named, explained, and one click repairs it' },
	{ value: 'named', label: 'named', level: 2, says: 'marked and named, with the reason — you make the repair' },
	{ value: 'pointed-at', label: 'pointed at', level: 1, says: 'marked in the source, but not named' },
	{ value: 'counted', label: 'counted', level: 0, says: 'how many and which lines, nothing more' },
	{ value: 'cold', label: 'cold', level: -1, says: 'only that something is wrong — read the picture' },
];

const tierFor = (difficulty: number): Tier =>
	difficulty < 20
		? 'walked-through'
		: difficulty < 45
			? 'named'
			: difficulty < 70
				? 'pointed-at'
				: difficulty < 90
					? 'counted'
					: 'cold';

const levelOf = (tier: Tier): number => TIERS.find((entry) => entry.value === tier)?.level ?? 1;

const EMPTY_BLANKS: ReadonlySet<SexpPath> = new Set<SexpPath>();

// ─── the view ─────────────────────────────────────────────────────────────────

const Balance = (properties: ProtoProperties) => {
	const { source, skim: harnessSkim, difficulty, seed, views, view, selectView } = properties;
	// Read defensively: the projection axis landed after this proto did.
	const projection = properties.projection ?? 'elements';
	const selectProjection = properties.selectProjection ?? (() => {});
	const expandAbbreviations = properties.expandAbbreviations ?? true;
	const weightMetric = properties.weightMetric ?? 'sexps';

	const [base, setBase] = useState(source);
	const [draft, setDraft] = useState(source);
	const [tool, setTool] = useState<string | null>(null); // a delimiter to insert, or '⌫'
	const [selected, setSelected] = useState<number | null>(null);
	const [hoverPath, setHoverPath] = useState<SexpPath | null>(null);
	const [pinned, setPinned] = useState<SexpPath | null>(null);
	const [typing, setTyping] = useState(false);

	// Re-sync when the harness's textarea changes under us.
	if (base !== source) {
		setBase(source);
		setDraft(source);
		setSelected(null);
		setPinned(null);
	}

	const result: SkimResult = useMemo(
		() => (draft === source ? harnessSkim : skimSource(draft)),
		[draft, source, harnessSkim],
	);

	// The harness's slider picks the opening tier; the knob then owns it.
	const suggested = tierFor(difficulty);
	const [tier, setTier] = useState<Tier>(suggested);
	const [lastSuggested, setLastSuggested] = useState<Tier>(suggested);
	if (lastSuggested !== suggested) {
		setLastSuggested(suggested);
		setTier(suggested);
	}

	const help = levelOf(tier);
	const showMarks = help >= 1;
	const showCauses = help >= 2;
	const showFix = help >= 3;
	const edited = draft !== source;

	// Branch geometry: every bracketed form's extent, addressable both ways.
	const { byStart, byEnd, pathAt, branchCount, leafCount, deepest } = useMemo(() => {
		const starts = new Map<number, BranchSpan>();
		const ends = new Map<number, BranchSpan>();
		const at = new Array<SexpPath | null>(draft.length).fill(null);
		let branches = 0;
		let leaves = 0;
		let max = 0;

		walkSexps(result.tree, (sexp, path, level) => {
			const span = result.spans[path];
			if (typeof sexp === 'string') {
				leaves += 1;
			} else {
				branches += 1;
				max = Math.max(max, level + 1);
			}
			if (!span) return;
			for (let index = span.start; index < Math.min(span.end, draft.length); index += 1) {
				at[index] = path;
			}
			if (typeof sexp === 'string') return;
			const entry = { path, start: span.start, end: span.end };
			if (!starts.has(span.start)) starts.set(span.start, entry);
			ends.set(span.end, entry);
		});

		return {
			byStart: starts,
			byEnd: ends,
			pathAt: at,
			branchCount: branches,
			leafCount: leaves,
			deepest: max,
		};
	}, [result, draft]);

	const unclosedStarts = useMemo(
		() => new Set(result.failures.filter((f) => f.cause === 'unclosed-list').map((f) => f.span.start)),
		[result],
	);

	const repairs = useMemo(
		() => result.failures.map((failure) => repairFor(failure, draft, byStart, byEnd)),
		[result, draft, byStart, byEnd],
	);

	/** The ONE diagnosis on screen. Never a list; the rest are disclosed behind it. */
	const active =
		result.failures.length === 0
			? null
			: selected !== null && selected < result.failures.length
				? selected
				: 0;

	// Which characters carry which failure, first one wins.
	const marks = useMemo(() => {
		const owner = new Array<number>(draft.length).fill(-1);
		result.failures.forEach((failure, index) => {
			for (let i = failure.span.start; i < Math.min(failure.span.end, draft.length); i += 1) {
				if (owner[i] === -1) owner[i] = index;
			}
		});
		return owner;
	}, [result, draft]);

	// The extent the SELECTED unclosed bracket swallowed.
	const swallowed = useMemo(() => {
		if (active === null) return null;
		const failure = result.failures[active];
		if (!failure || failure.cause !== 'unclosed-list') return null;
		const branch = byStart.get(failure.span.start);
		return branch ? { start: branch.start, end: branch.end } : null;
	}, [active, result, byStart]);

	const hoverSpan = hoverPath ? result.spans[hoverPath] : undefined;

	const armFailure = (index: number) => {
		setSelected(index);
		const repair = repairs[index];
		if (!repair) return;
		setTool(repair.kind === 'insert' ? repair.text : '⌫');
	};

	/** Delete one REAL delimiter — a bracket the tree is actually made of, or a
	 *  string's quote. Never a bracket that is only a character inside a string. */
	const breakIt = () => {
		const spots = new Set<number>();
		byStart.forEach((branch) => {
			spots.add(branch.start);
			if (branch.end - 1 > branch.start) spots.add(branch.end - 1);
		});
		if (spots.size === 0) {
			walkSexps(result.tree, (sexp, path) => {
				const span = result.spans[path];
				if (typeof sexp === 'string' && span && draft[span.start] === '"') spots.add(span.start);
			});
		}
		const choices = [...spots].sort((a, b) => a - b);
		if (choices.length === 0) return;
		const pick = choices[Math.floor(makeRandom(seed)() * choices.length)] ?? choices[0]!;
		setDraft(draft.slice(0, pick) + draft.slice(pick + 1));
		setSelected(null);
		setPinned(null);
	};

	// ─── source, character by character — THE STAGE ────────────────────────────

	const arming = tool !== null && tool !== '⌫';
	const erasing = tool === '⌫';

	const sourceBody: ReactNode[] = [];
	for (let i = 0; i <= draft.length; i += 1) {
		if (arming) {
			const at = i;
			sourceBody.push(
				<span className="gap" key={`g${i}`}>
					<i
						role="button"
						tabIndex={-1}
						title={`insert ${tool} here`}
						onClick={() => setDraft(draft.slice(0, at) + tool + draft.slice(at))}
					>
						{tool}
					</i>
				</span>,
			);
		}
		if (i === draft.length) break;

		const character = draft[i] ?? '';
		const owner = marks[i] ?? -1;
		const failure = owner >= 0 ? result.failures[owner] : undefined;
		const classes = ['ch'];
		if (failure && showMarks) {
			classes.push('f', COPY[failure.cause].family);
			if (owner === active) classes.push('sel');
		}
		if (hoverSpan && i >= hoverSpan.start && i < hoverSpan.end) classes.push('hi');
		if (swallowed && i > swallowed.start && i < swallowed.end) classes.push('swallow');

		const index = i;
		sourceBody.push(
			<span
				key={i}
				className={classes.join(' ')}
				title={failure && showCauses ? COPY[failure.cause].title : undefined}
				onMouseEnter={() => setHoverPath(pathAt[index] ?? null)}
				onMouseLeave={() => setHoverPath(null)}
				onClick={() => {
					if (erasing) {
						setDraft(draft.slice(0, index) + draft.slice(index + 1));
						return;
					}
					if (owner >= 0 && showMarks) setSelected(owner);
					else setPinned(pathAt[index] ?? null);
				}}
			>
				{character}
			</span>,
		);
	}

	// ─── the picture: whichever view is chosen, drawing the DRAFT ──────────────
	// The hand-rolled tree that used to live here is gone. Eight registered views
	// draw this better, and the exercise's own signal — "you opened it and never
	// closed it" — is carried by `marked`, which is the contract's channel for
	// exactly that and works in every view at once.

	const markedPaths = useMemo(() => {
		const map = new Map<SexpPath, 'target' | 'right' | 'wrong' | 'dim'>();
		for (const start of unclosedStarts) {
			const branch = byStart.get(start);
			if (branch) map.set(branch.path, 'wrong');
		}
		if (active !== null) {
			const failure = result.failures[active];
			const branch = failure ? byStart.get(failure.span.start) : undefined;
			if (branch) map.set(branch.path, 'target');
		}
		return map;
	}, [unclosedStarts, byStart, active, result]);

	const draftCons = useMemo(() => {
		try {
			const consed = skimCons(draft);
			return { tree: consed.tree, spans: consed.spans, ok: consed.ok };
		} catch {
			return null;
		}
	}, [draft]);

	// Focus only ever a BRANCH: zooming a picture to a single leaf costs the
	// learner the whole drawing and gains them one word they can already read.
	const focusPath = pinned !== null && typeof sexpAt(result.tree, pinned) !== 'string' ? pinned : null;

	const viewProperties = {
		tree: result.tree,
		spans: result.spans,
		source: draft,
		failures: result.failures,
		mode: 'full',
		blanks: EMPTY_BLANKS,
		marked: markedPaths,
		hovered: hoverPath,
		selected: pinned,
		onHover: (path: SexpPath | null) => setHoverPath(path),
		onSelect: (path: SexpPath | null) => setPinned(path),
		expandAbbreviations,
		weightMetric,
		// Lexed from the DRAFT, not from the harness's source: the learner has
		// been editing, and the bench's `kinds` address text that no longer exists.
		kinds: classifyLeaves(draft, result.tree, result.spans),
		focus: focusPath,
		cons: draftCons,
		projection,
	} as unknown as ViewProperties;

	const Picture = view?.render;

	const emptyWhy = (): string => {
		const causes = new Set(result.failures.map((failure) => failure.cause));
		// Naming the cause here is the same disclosure the tier governs — at
		// `cold` and `counted` this paragraph was handing back the answer the
		// feedback slot had just withheld.
		if (!showCauses && draft.trim() !== '') {
			return 'Nothing was built from what you typed. The picture is blank because there is no shape to draw, not because the picture failed — which is itself the clue.';
		}
		if (draft.trim() === '') return 'Nothing typed yet. An empty source is a sequence of zero forms — that is a real answer, not a failure.';
		if (causes.has('unterminated-string')) return 'The opening " swallowed the rest of the source as text, so nothing outside it was left to build with.';
		if (causes.has('unterminated-block-comment')) return '#| ran to the end of the source, so everything after it is comment — and comments carry no shape.';
		if (causes.has('unexpected-close')) {
			const n = result.failures.filter((failure) => failure.cause === 'unexpected-close').length;
			return `${n} closing bracket${n === 1 ? '' : 's'} with nothing open. Each one was written down and thrown away. Closing brackets on their own build nothing at all — that is why this side is blank.`;
		}
		if (causes.has('unreadable-token')) return 'skim could not classify what you typed, so nothing was built from it.';
		return 'Comments and discarded forms leave no shape behind — the source is not empty, but the tree is.';
	};

	// ─── the shell's regions ───────────────────────────────────────────────────

	const count = result.failures.length;
	const lines = [...new Set(result.failures.map((failure) => failure.span.startPosition.line))];

	const task: ReactNode = result.ok
		? edited
			? 'Balanced. Press “break it” and put it back again.'
			: 'Nothing is broken — press “break it”, then repair what it takes out.'
		: arming
			? `Click the gap in the source where that ${tool} belongs.`
			: erasing
				? 'Click the character to delete.'
				: 'Repair the source: arm a bracket in the tray, then click the gap it belongs in.';

	// The status line answers to the TIER too. `cold` promises only that something
	// is wrong, and a status line quietly printing "3 problems · line 1" beside it
	// would hand back everything the tier withholds — measured on `)))` at
	// difficulty 95, where it did exactly that.
	const status: ReactNode = result.ok
		? `balanced · ${branchCount} bracket${branchCount === 1 ? '' : 's'} · ${deepest} deep · ${leafCount} leaf${leafCount === 1 ? '' : 'ves'}${edited ? ' · edited' : ''}`
		: help < 0
			? `unbalanced · help: cold${edited ? ' · edited' : ''}`
			: `${count} problem${count === 1 ? '' : 's'} · line${lines.length === 1 ? '' : 's'} ${lines.join(', ')} · help: ${tier}${edited ? ' · edited' : ''}`;

	const diagnosisCard = (index: number): ReactNode => {
		const failure = result.failures[index]!;
		const copy = COPY[failure.cause];
		const text = draft.slice(failure.span.start, failure.span.end);
		return (
			<>
				<b className={'dx-title ' + copy.family}>
					{showCauses ? copy.title : 'something is wrong right here'}
				</b>{' '}
				<span className="where">
					line {failure.span.startPosition.line}, col {failure.span.startPosition.column}
					{text.trim() === '' ? '' : ` · ${JSON.stringify(text.length > 24 ? `${text.slice(0, 24)}…` : text)}`}
					{showCauses ? ` · ${failure.cause}` : ''}
				</span>
			</>
		);
	};

	const others = result.failures
		.map((_, index) => index)
		.filter((index) => index !== active);

	const feedback: Feedback | null = result.ok
		? {
				tone: 'right',
				message:
					branchCount === 0
						? `Balanced — by having nothing to balance. ${leafCount} atom${leafCount === 1 ? '' : 's'} side by side and not one bracket.`
						: `Balanced. All ${branchCount} bracket${branchCount === 1 ? '' : 's'} you opened have their close, ${deepest} deep at the deepest.`,
				detail:
					branchCount === 0 ? (
						<p>
							Worth noticing on its own: a source is a <em>sequence</em> of forms, so this is{' '}
							{leafCount} of them, not one. The outer array is not a bracket you typed.
						</p>
					) : (
						<p>
							Switch the picture to <b>skyline</b> and you can watch it: the depth climbs and
							comes all the way back down, and that shape <em>is</em> balance. Press{' '}
							<b>break it</b> and watch it fail to return.
						</p>
					),
			}
		: help < 0
			? {
					tone: 'wrong',
					message: 'Something in here is unbalanced.',
					detail: (
						<p>
							No further help at this setting. The picture beside the source is what skim built
							out of what you typed — work backwards from there, or turn <b>help</b> up under
							settings.
						</p>
					),
				}
			: help === 0
				? {
						tone: 'wrong',
						message: `${count} place${count === 1 ? '' : 's'} do not line up. Line${lines.length === 1 ? '' : 's'} ${lines.join(', ')}.`,
						detail: (
							<p>
								Nothing is marked in the source at this setting, on purpose. Turn <b>help</b> up
								under settings to have them pointed at, named, or walked through.
							</p>
						),
					}
				: active === null
					? null
					: {
							tone: 'wrong',
							message: (
								<span className="dx-line">
									{count > 1 ? (
										<span className="of">
											{active + 1} of {count} ·
										</span>
									) : null}
									{diagnosisCard(active)}
									{showFix && repairs[active] ? (
										<button
											type="button"
											className="bal-btn fix"
											onClick={() => {
												setDraft(applyRepair(draft, repairs[active]!));
												setSelected(null);
												setPinned(null);
											}}
										>
											{repairs[active]!.label}
										</button>
									) : null}
								</span>
							),
							detail: (
								<div className="dx-detail">
									{showCauses ? <p className="why">{COPY[result.failures[active]!.cause].why}</p> : null}
									{others.length > 0 ? (
										<>
											<p className="rest-head">
												{others.length} other problem{others.length === 1 ? '' : 's'} — repair
												one at a time; each one changes the tree, and the next may go away on
												its own.
											</p>
											<ul className="rest">
												{others.map((index) => (
													<li key={index}>
														<button
															type="button"
															className="link"
															onClick={() => armFailure(index)}
															onMouseEnter={() =>
																setHoverPath(
																	byStart.get(result.failures[index]!.span.start)?.path ?? null,
																)
															}
															onMouseLeave={() => setHoverPath(null)}
														>
															{diagnosisCard(index)}
														</button>
													</li>
												))}
											</ul>
										</>
									) : null}
								</div>
							),
						};

	const knobs: ReadonlyArray<Knob> = [
		{
			kind: 'choice',
			name: 'help',
			label: 'help',
			value: tier,
			options: TIERS.map((entry) => ({ value: entry.value, label: entry.label })),
			describe: (value) => TIERS.find((entry) => entry.value === value)?.says ?? '',
		},
	];

	const onKnob = (name: string, value: KnobValue) => {
		if (name === 'help') setTier(value as Tier);
	};

	const tools: ReactNode = (
		<>
			<ViewPicker
				views={views}
				view={view}
				selectView={selectView}
				projection={projection}
				selectProjection={selectProjection}
			/>
			<div className="bal-tools">
				<button type="button" className="bal-btn" aria-pressed={typing} onClick={() => setTyping(!typing)}>
					{typing ? 'done typing' : 'type instead'}
				</button>
				<button
					type="button"
					className="bal-btn"
					onClick={breakIt}
					disabled={!result.ok || (branchCount === 0 && !draft.includes('"'))}
					title="Remove one real delimiter — a bracket the tree is actually made of — so you can put it back."
				>
					break it (seed {seed})
				</button>
				<button
					type="button"
					className="bal-btn"
					onClick={() => {
						setDraft(source);
						setSelected(null);
						setPinned(null);
					}}
					disabled={!edited}
				>
					reset
				</button>
			</div>
		</>
	);

	const helpBody: ReactNode = (
		<div className="bal-help">
			<p>
				<b>skim is lenient, and that is the whole exercise.</b> A broken source is not an
				error screen: skim hands back a tree <em>and</em> the complaints, with spans. So the
				picture beside your source is never empty for lack of trying — it is the{' '}
				<em>consequence</em> of what you typed. <code>(((</code> really does build{' '}
				<code>[[[[]]]]</code>, and those four nested empty boxes are the lesson.
			</p>
			<p>
				<b>The shape line</b> above the picture is the tree printed literally. No drawn view
				prints it, and it is the fastest way to see that a stray <code>)</code> builds
				nothing at all.
			</p>
			<p>
				<b>A box marked wrong</b> is one skim had to finish for you — you opened it and never
				closed it, so it kept swallowing until the source ran out. The box marked{' '}
				<em>target</em> is the one the feedback is talking about.
			</p>
			<p>
				<b>Clicking a form pins it</b>, and a pinned form becomes the picture’s root —
				measured: five of the eight views redraw the focused sexp alone, and the three drawn
				on the source text emphasise it instead, because cutting up the text is not a
				zoom. The breadcrumb above the stage is how you get back out; its{' '}
				<b>whole source</b> crumb undoes it.
			</p>
			<p>
				<b>Depth per character</b> used to be drawn here as a private ribbon. It is now the{' '}
				<b>skyline</b> view — pick it above and it draws on the source itself, climbing and
				failing to come back down when a bracket is still open at the end.
			</p>
		</div>
	);

	return (
		<Exercise
			id="balance--proto-1"
			task={task}
			status={status}
			feedback={feedback}
			knobs={knobs}
			onKnob={onKnob}
			tools={tools}
			view={view}
			help={helpBody}
			trail={<PathTrail path={pinned} tree={result.tree} onNavigate={setPinned} rootLabel="whole source" />}
		>
			<div className="balance--proto-1">
				<style>{STYLE}</style>

				<div className="cols">
					<div className="src-side">
						<div className="tray" role="group" aria-label="repair tools">
							{[')', ']', '(', '"'].map((character) => (
								<button
									key={character}
									type="button"
									className="bal-btn mono"
									aria-pressed={tool === character}
									title={`arm ${character}, then click a gap in the source`}
									onClick={() => setTool(tool === character ? null : character)}
								>
									{character}
								</button>
							))}
							<button
								type="button"
								className="bal-btn mono"
								aria-pressed={erasing}
								title="arm the eraser, then click a character"
								onClick={() => setTool(erasing ? null : '⌫')}
							>
								⌫
							</button>
						</div>

						{typing ? (
							<textarea
								className="edit"
								spellCheck={false}
								value={draft}
								onChange={(event) => {
									setDraft(event.target.value);
									setSelected(null);
									setPinned(null);
								}}
							/>
						) : (
							<div className={`src${arming ? ' arming' : ''}${erasing ? ' erasing' : ''}`}>
								{sourceBody.length === 0 ? <span className="empty">(nothing yet)</span> : sourceBody}
							</div>
						)}
					</div>

					<div className="pic-side">
						<code className="shape">{JSON.stringify(result.tree)}</code>
						{result.tree.length === 0 ? (
							<p className="nothing">
								<strong>Nothing.</strong> {emptyWhy()}
							</p>
						) : null}
						<div className="picture">
							{Picture ? <Picture {...viewProperties} /> : null}
						</div>
					</div>
				</div>
			</div>
		</Exercise>
	);
};

// ─── style ────────────────────────────────────────────────────────────────────

const STYLE = `
.balance--proto-1 {
	--line: #8884; --bracket: #c2560b; --run: #7c3aed; --token: #1d4ed8;
	font: 13px/1.6 system-ui, sans-serif; min-width: 0;
}
@media (prefers-color-scheme: dark) {
	.balance--proto-1 { --bracket: #f4a261; --run: #c4b5fd; --token: #93c5fd; }
}

.balance--proto-1 .cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	gap: .9rem; align-items: start; }
@media (max-width: 900px) { .balance--proto-1 .cols { grid-template-columns: minmax(0, 1fr); } }

.balance--proto-1 .src-side { display: flex; gap: .5rem; align-items: flex-start; min-width: 0; }
.balance--proto-1 .tray { display: flex; flex-direction: column; gap: .25rem; flex: 0 0 auto; }
.balance--proto-1 .pic-side { min-width: 0; display: flex; flex-direction: column; gap: .4rem; }
.balance--proto-1 .picture { min-width: 0; overflow: auto; }

.balance--proto-1 .bal-btn {
	font: 12px/1 system-ui, sans-serif; padding: .35rem .55rem; border: 1px solid var(--line);
	border-radius: 6px; background: transparent; color: inherit; cursor: pointer;
}
.balance--proto-1 .bal-btn.mono { font: 14px/1 ui-monospace, monospace; min-width: 2.2rem; }
.balance--proto-1 .bal-btn[aria-pressed='true'] { background: #8883; font-weight: 700; outline: 1px solid var(--bracket); }
.balance--proto-1 .bal-btn:disabled { opacity: .35; cursor: default; }
.bal-tools { display: inline-flex; gap: .35rem; flex-wrap: wrap; align-items: center; }
.bal-tools .bal-btn {
	font: 12px/1 system-ui, sans-serif; padding: .35rem .55rem; border: 1px solid #8884;
	border-radius: 6px; background: transparent; color: inherit; cursor: pointer;
}
.bal-tools .bal-btn:disabled { opacity: .35; cursor: default; }

.balance--proto-1 .src { font: 14px/1.9 ui-monospace, monospace; white-space: pre; overflow-x: auto;
	padding: .3rem .4rem; border: 1px solid var(--line); border-radius: 8px; flex: 1 1 auto; min-width: 0; }
.balance--proto-1 .ch { border-radius: 3px; }
.balance--proto-1 .ch.hi { background: #8883; }
.balance--proto-1 .ch.swallow { background: #8882; }
.balance--proto-1 .ch.f { font-weight: 700; color: var(--bracket); outline: 1px solid var(--bracket); outline-offset: 1px; cursor: pointer; }
.balance--proto-1 .ch.f.run { color: var(--run); outline-color: var(--run); }
.balance--proto-1 .ch.f.token { color: var(--token); outline-color: var(--token); }
.balance--proto-1 .ch.f.sel { outline-width: 2px; background: #8884; }
.balance--proto-1 .src.erasing .ch:hover { outline: 1px solid var(--bracket); background: #8884; cursor: crosshair; }
.balance--proto-1 .gap { display: inline-block; width: 0; position: relative; }
.balance--proto-1 .gap > i {
	position: absolute; left: -.45ch; top: -.2em; width: .9ch; height: 1.4em; display: flex;
	align-items: center; justify-content: center; font-style: normal; color: var(--bracket);
	opacity: .16; cursor: pointer; border-radius: 3px;
}
.balance--proto-1 .gap > i:hover { opacity: 1; background: #8884; outline: 2px solid var(--bracket); }

.balance--proto-1 .shape { display: block; font: 12px/1.5 ui-monospace, monospace; opacity: .6;
	overflow-x: auto; white-space: pre; }
.balance--proto-1 .nothing { margin: 0; max-width: 54ch; font: 13px/1.6 system-ui, sans-serif; }
.balance--proto-1 .nothing strong { font-size: 15px; color: var(--bracket); }
.balance--proto-1 .empty { opacity: .45; font-style: italic; font-size: 11px; }
.balance--proto-1 textarea.edit {
	width: 100%; min-height: 8rem; font: 14px/1.9 ui-monospace, monospace; background: transparent;
	color: inherit; border: 1px solid var(--line); border-radius: 6px; padding: .4rem; resize: vertical;
}

.dx-line { display: inline-flex; flex-wrap: wrap; gap: .4rem; align-items: baseline; }
.dx-line .of { font: 11px/1.4 ui-monospace, monospace; opacity: .55; }
.dx-title { font-weight: 650; }
.dx-title.bracket { color: #c2560b; }
.dx-title.run { color: #7c3aed; }
.dx-title.token { color: #1d4ed8; }
@media (prefers-color-scheme: dark) {
	.dx-title.bracket { color: #f4a261; }
	.dx-title.run { color: #c4b5fd; }
	.dx-title.token { color: #93c5fd; }
}
.dx-line .where, .dx-detail .where { font: 11px/1.4 ui-monospace, monospace; opacity: .55; }
.dx-line .fix { border-color: currentColor; }
.dx-detail .why { margin: 0 0 .5rem; max-width: 60ch; opacity: .85; }
.dx-detail .rest-head { margin: 0 0 .3rem; font-size: 12px; opacity: .7; max-width: 60ch; }
.dx-detail .rest { list-style: none; margin: 0; padding: 0; display: flex;
	flex-direction: column; gap: .25rem; }
.dx-detail .rest .link { border: 0; background: none; color: inherit; padding: .1rem 0;
	text-align: left; cursor: pointer; font: inherit; text-decoration: underline dotted; }

.bal-help p { margin: 0 0 .5rem; max-width: 64ch; }
.bal-help code { font-family: ui-monospace, monospace; font-size: 12px; }
`;

const proto: Proto = {
	applicability: (skim) => !skim.ok,
	refusal:
		'Nothing is unbalanced here. This exercise repairs broken parens, so it has nothing to teach on well-formed source — pick one of the BROKEN samples.',
	id: 'balance--proto-1',
	label: 'balance the parens',
	blurb:
		'Repair a broken source in place — arm a bracket, click where it belongs — and watch the picture skim built come back into shape beside it.',
	view: Balance,
};

export default proto;
