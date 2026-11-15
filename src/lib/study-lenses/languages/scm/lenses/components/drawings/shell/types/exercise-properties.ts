import type { ReactNode } from 'react';

import type DrawingMode from '../../../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../../../lib/shapes/types/shape.js';
import type WeightMetric from '../../../../../lib/shapes/types/weight-metric.js';
import type { SexpPath } from '../../../../../lib/skimming/types.js';
import type Drawing from '../../types/drawing.js';
import type Origin from '../../types/origin.js';

import type Feedback from './feedback.js';
import type HandedPaths from './handed-paths.js';
import type KnobValue from './knob-value.js';
import type Knob from './knob.js';
import type LensNeeds from './lens-needs.js';

/**
 * What a lens hands the shell: content for each region, the origin of its
 * tree, its state in the elements grammar, and the drawings it offers — never
 * chrome.
 *
 * @remarks
 * The six regions render in a fixed order — task · status · stage · feedback ·
 * controls · help — and an empty region keeps its place. The shell renders the
 * stage itself: it gathers the source facts from `origin` for the elements
 * shape and for `shape`, in `mode`, again only when one of those three
 * changes; the trail heads the stage under a focus, the chosen drawing fills
 * it, the source pane sits beside the drawing where it is seated
 * (`LensNeeds`), and the picker sits in the controls. A segment the learner
 * points at in the source pane reports its owner through `onHover` and
 * `onSelect` as it is: the pane reads the elements facts, so nothing crosses.
 * `id` is the lens's id, used to scope the regions' element ids, and is never
 * shown. `onHover`, `onSelect` and `onFocus` report in the elements grammar:
 * the shell has already crossed the drawing's path back; a click that cannot
 * cross is announced and calls nothing, so the lens's selection stands. `feedback` is the lens's own
 * message; it shares the one feedback slot with the shell's announcements, and
 * the latest wins.
 */
type ExerciseProperties = {
	readonly id: string;
	readonly task: ReactNode;
	readonly status: ReactNode;
	readonly help: ReactNode;
	readonly feedback: Feedback | null;
	readonly knobs: ReadonlyArray<Knob>;
	readonly onKnob: (name: string, value: KnobValue) => void;
	readonly drawings: ReadonlyArray<Drawing>;
	readonly drawingId: string;
	readonly needs: LensNeeds;
	readonly onDrawing: (id: string) => void;
	readonly origin: Origin;
	readonly shape: Shape;
	readonly onShape: (shape: Shape) => void;
	readonly mode: DrawingMode;
	readonly expandAbbreviations: boolean;
	readonly weightMetric: WeightMetric;
	readonly handed: HandedPaths;
	readonly onHover: (path: SexpPath | null) => void;
	readonly onSelect: (path: SexpPath | null) => void;
	readonly onFocus: (path: SexpPath | null) => void;
};

export default ExerciseProperties;
