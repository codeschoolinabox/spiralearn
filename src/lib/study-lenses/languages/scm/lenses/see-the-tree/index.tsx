import React from 'react';
import type { ReactElement } from 'react';

import type {
	Embodiment,
	Snippet,
} from '../../../../contracts/embodiments/types.js';
import type {
	GenericLens,
	GenericLensProperties,
} from '../../../../contracts/lenses/types.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import schemeModule from '../../embodiments/scm/index.js';
import type { SexpPath } from '../../lib/skimming/types.js';
import Exercise from '../components/drawings/shell/exercise.jsx';
import type Knob from '../components/drawings/shell/types/knob.js';
import type LensNeeds from '../components/drawings/shell/types/lens-needs.js';
import tree from '../components/drawings/tree/index.js';
import type Drawing from '../components/drawings/types/drawing.js';

import describeFailures from './describe-failures.js';
import describeNode from './describe-node.js';
import markFailures from './mark-failures.js';
import readSettings from './read-settings.js';
import readSkim from './read-skim.js';
import type PointingMove from './types/pointing-move.js';
import type Pointing from './types/pointing.js';
import type Settings from './types/settings.js';
import updatePointing from './update-pointing.js';

/** What the learner has done on one mount; disposable, never persisted. */
type WorkingState = {
	readonly pointing: Pointing;
	readonly skeleton: boolean;
	readonly shape: Settings['shape'];
	readonly drawingId: string;
};

/**
 * The see-the-tree lens: a Scheme program as its tree beside its text, each
 * lighting the other, with a way in and a way back out.
 */
const seeTheTreeLens: GenericLens = Object.freeze({
	name: 'see-the-tree',
	label: 'see the tree',
	phase: 'source',
	applicability: isSeeTheTreeApplicable,
	config: readSettings,
	main: SeeTheTree,
});

/**
 * Whether the pair is a Scheme program's: an embodiment the Scheme module built.
 *
 * @remarks
 * True exactly when the embodiment is present and the Scheme module's guard
 * (read from the module object) accepts its facts — a broken program's
 * embodiment included; false for no embodiment, for `null` facts and for any
 * facts the guard refuses. Reads the embodiment alone — never the snippet, so
 * a snippet's `lang` neither admits nor refuses it. Pure and total.
 *
 * Property-tested over arbitrary facts: true exactly when the guard is.
 *
 * @remarks No Stryker: other — its one expression is pinned by its example and
 * property tests, and it shares its file with the UI component, which opts out.
 */
function isSeeTheTreeApplicable(
	_snippet: Snippet,
	embodiment?: Embodiment,
): boolean {
	return embodiment !== undefined && schemeModule.guard(embodiment.facts);
}

/**
 * Seat the program in the drawings' shell and follow the learner's pointing.
 *
 * @remarks
 * **Mount.** The settings are `readSettings(config)`, read once: a later
 * `config` changes nothing (the host remounts the lens, keyed by the source,
 * for a new program). The skim is `readSkim(embodiment)` — its `TypeError`
 * for a pair the gate refused is not caught. The working state starts with the
 * pointing all `null` (hovered, selected, focus), shape only at
 * `settings.skeleton`, the shape at `settings.shape`, and the drawing `'tree'`.
 *
 * **Once per skim** (memoized on the skim object and the source it came from —
 * the same per mount, the host keying by source; a hover, a click, a knob, a
 * shape or a drawing change none of them): the origin `{ source:
 * snippet.source, skim }`, the failure marks `markFailures(skim)`, and the
 * failure message `describeFailures(skim.failures)`.
 *
 * **What it renders** is the drawings' shell `Exercise` alone, handed:
 *
 * - `id` `'see-the-tree'`;
 * - `task` the text `Point at any part of the picture or of the text beside
 *   it: each lights the other. Click a part to make it the whole picture; the
 *   trail above it climbs back out.`;
 * - `status` the text `describeNode(skim, pointing, skeleton)`, `skeleton`
 *   shape only's state;
 * - `help` three `<p>`s, in order, their text exactly: `A form is a box; the
 *   parts inside it hang below it, in order. Point at a box or at its text and
 *   both light up, brackets and all.` · `Shape only draws every leaf the same
 *   and names nothing, so you read the shape alone; the text steps aside while
 *   it is on.` · `In the cons shape, a list is a chain of pairs. A pair in the
 *   middle of the chain stands for the rest of the list — a sublist nobody
 *   typed — so no text belongs to it, and pointing at it lights nothing.` (the
 *   cons lesson the prototype said on the hover; the shell drops such a hover
 *   silently, so the help says it);
 * - `feedback` the once-per-skim failure message (`null` for a program read
 *   whole);
 * - `knobs` exactly one: `{ kind: 'toggle', name: 'skeleton', label: 'shape
 *   only', value: skeleton, describe }`, `describe(true)` `every leaf the same
 *   mark, nothing named, the text set aside` and `describe(false)` `every name
 *   showing, the text beside the picture`;
 * - `drawings` `[tree]` — `tree`'s entry, `../components/drawings/tree/index.ts`,
 *   imported by hand — and `drawingId` the drawing chosen;
 * - `needs` `{ shapes: ['elements', 'cons'], sourceShown: true,
 *   shapeOnlySkeleton: false, channels: ['mark'] }` (README § What crosses the
 *   boundary, "What it declares to the shell");
 * - `origin` the once-per-skim origin, `shape` the shape, `mode` `'skeleton'`
 *   while shape only is on and `'full'` otherwise, `expandAbbreviations`
 *   `false`, `weightMetric` `'sexps'`;
 * - `handed` the pointing's three paths with `annotations` the once-per-skim
 *   failure marks.
 *
 * **What the shell reports**, each path already in the elements grammar,
 * becomes the next working state:
 *
 * - `onHover(path)` → the pointing after `updatePointing(pointing, { kind:
 *   'hover', path })`; `onSelect(path)` → after `{ kind: 'select', path }`;
 *   `onFocus(path)` → after `{ kind: 'focus', path }`;
 * - `onKnob(name, value)` → shape only becomes `value` where `name` is
 *   `'skeleton'` and `value` a boolean; any other name or value changes
 *   nothing;
 * - `onShape(shape)` → the shape; `onDrawing(id)` → the drawing chosen, as
 *   given (the shell says so on the stage where `id` names none).
 *
 * A knob, a shape or a drawing leaves the pointing as it was, so a selection
 * and a focus made in one shape are the shell's to cross into the next (the
 * user twin's Journey 3, step 5). Every string reaches the shell as text,
 * never markup.
 *
 * @remarks No property tests: UI component — its rules are the six core
 * functions', each property-tested in its own file, and the gate's.
 *
 * @remarks No Stryker: UI component.
 */
function SeeTheTree(properties: GenericLensProperties): ReactElement {
	const skim = readSkim(properties.embodiment);
	const { source } = properties.snippet;
	const [settings] = React.useState(() => readSettings(properties.config));
	const [state, setState] = React.useState(() => startFrom(settings));
	const { pointing, skeleton, shape, drawingId } = state;
	const once = React.useMemo(
		() => ({
			origin: { source, skim },
			marks: markFailures(skim),
			message: describeFailures(skim.failures),
		}),
		[source, skim],
	);
	const handed = React.useMemo(
		() => ({ ...pointing, annotations: once.marks }),
		[pointing, once.marks],
	);
	const knobs: readonly Knob[] = [
		{
			kind: 'toggle',
			name: 'skeleton',
			label: 'shape only',
			value: skeleton,
			describe: describeShapeOnly,
		},
	];
	return (
		<Exercise
			id="see-the-tree"
			task={TASK}
			status={describeNode(skim, pointing, skeleton)}
			help={HELP}
			feedback={once.message}
			knobs={knobs}
			onKnob={(name, value) =>
				setState((current) => setKnob(current, name, value))
			}
			drawings={DRAWINGS}
			drawingId={drawingId}
			needs={NEEDS}
			onDrawing={(id) => setState((current) => ({ ...current, drawingId: id }))}
			origin={once.origin}
			shape={shape}
			onShape={(next) => setState((current) => ({ ...current, shape: next }))}
			mode={skeleton ? 'skeleton' : 'full'}
			expandAbbreviations={false}
			weightMetric="sexps"
			handed={handed}
			onHover={(path) => setState((current) => point(current, 'hover', path))}
			onSelect={(path) => setState((current) => point(current, 'select', path))}
			onFocus={(path) => setState((current) => point(current, 'focus', path))}
		/>
	);
}

const TASK =
	'Point at any part of the picture or of the text beside it: each lights the other. Click a part to make it the whole picture; the trail above it climbs back out.';

const HELP = (
	<>
		<p>
			A form is a box; the parts inside it hang below it, in order. Point at a
			box or at its text and both light up, brackets and all.
		</p>
		<p>
			Shape only draws every leaf the same and names nothing, so you read the
			shape alone; the text steps aside while it is on.
		</p>
		<p>
			In the cons shape, a list is a chain of pairs. A pair in the middle of the
			chain stands for the rest of the list — a sublist nobody typed — so no
			text belongs to it, and pointing at it lights nothing.
		</p>
	</>
);

const DRAWINGS: readonly Drawing[] = Object.freeze([tree]);

const NEEDS: LensNeeds = freezeInPlace({
	shapes: ['elements', 'cons'],
	sourceShown: true,
	shapeOnlySkeleton: false,
	channels: ['mark'],
} satisfies LensNeeds);

function startFrom(settings: Settings): WorkingState {
	return {
		pointing: freezeInPlace({ hovered: null, selected: null, focus: null }),
		skeleton: settings.skeleton,
		shape: settings.shape,
		drawingId: 'tree',
	};
}

function point(
	state: WorkingState,
	kind: PointingMove['kind'],
	path: SexpPath | null,
): WorkingState {
	return { ...state, pointing: updatePointing(state.pointing, { kind, path }) };
}

function setKnob(
	state: WorkingState,
	name: string,
	value: number | boolean | string,
): WorkingState {
	return name === 'skeleton' && typeof value === 'boolean'
		? { ...state, skeleton: value }
		: state;
}

function describeShapeOnly(on: boolean): string {
	return on
		? 'every leaf the same mark, nothing named, the text set aside'
		: 'every name showing, the text beside the picture';
}

export default seeTheTreeLens;
