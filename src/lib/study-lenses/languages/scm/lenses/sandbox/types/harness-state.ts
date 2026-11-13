import type DrawingMode from '../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../lib/shapes/types/shape.js';
import type WeightMetric from '../../../lib/shapes/types/weight-metric.js';
import type Feedback from '../../components/drawings/shell/types/feedback.js';
import type HandedPaths from '../../components/drawings/shell/types/handed-paths.js';
import type KnobValue from '../../components/drawings/shell/types/knob-value.js';
import type LensNeeds from '../../components/drawings/shell/types/lens-needs.js';

/**
 * Everything the harness — the bench's stand-in lens — holds: the program,
 * what it hands the shell, and the controls' settings.
 *
 * @remarks
 * `source` is the program's text; `pick` names the corpus program it came
 * from as `level/file`, or nothing once the text is typed; `synthetic` hands
 * the shell the program's tree without its source. `handed` is always in the
 * elements grammar: switching the shape never re-keys it. `knobs` holds the
 * fixture knobs' values by name; `feedback` is the harness's own message for
 * the feedback region. Plain data throughout, so the whole state can be kept
 * across a reload.
 */
type HarnessState = {
	readonly source: string;
	readonly pick: string | null;
	readonly synthetic: boolean;
	readonly shape: Shape;
	readonly mode: DrawingMode;
	readonly drawingId: string;
	readonly needs: LensNeeds;
	readonly handed: HandedPaths;
	readonly knobs: Readonly<Record<string, KnobValue>>;
	readonly feedback: Feedback | null;
	readonly expandAbbreviations: boolean;
	readonly weightMetric: WeightMetric;
};

export default HarnessState;
