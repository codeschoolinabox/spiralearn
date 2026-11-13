import type DrawingMode from '../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../lib/shapes/types/shape.js';
import type WeightMetric from '../../../lib/shapes/types/weight-metric.js';
import type { SexpPath } from '../../../lib/skimming/types.js';
import type Feedback from '../../components/drawings/shell/types/feedback.js';
import type KnobValue from '../../components/drawings/shell/types/knob-value.js';
import type LensNeeds from '../../components/drawings/shell/types/lens-needs.js';
import type Annotation from '../../components/drawings/types/annotation.js';

/**
 * One thing that happened to the harness: a control moved, or the shell
 * reported what the learner pointed at.
 *
 * @remarks
 * `hover`, `select` and `focus` carry an elements-grammar path or nothing —
 * the shell has already crossed it back. `annotate` carries a whole
 * annotation, so a blank on a `before` target cannot be asked for. `clear`
 * drops every handed path; `reset` returns to the initial state.
 */
type HarnessEvent =
	| {
			readonly kind: 'program';
			readonly source: string;
			readonly pick: string | null;
	  }
	| { readonly kind: 'synthetic'; readonly synthetic: boolean }
	| { readonly kind: 'shape'; readonly shape: Shape }
	| { readonly kind: 'mode'; readonly mode: DrawingMode }
	| { readonly kind: 'drawing'; readonly drawingId: string }
	| { readonly kind: 'needs'; readonly needs: LensNeeds }
	| {
			readonly kind: 'hover' | 'select' | 'focus';
			readonly path: SexpPath | null;
	  }
	| { readonly kind: 'annotate'; readonly annotation: Annotation }
	| { readonly kind: 'clear' }
	| { readonly kind: 'knob'; readonly name: string; readonly value: KnobValue }
	| { readonly kind: 'feedback'; readonly feedback: Feedback | null }
	| {
			readonly kind: 'display';
			readonly expandAbbreviations: boolean;
			readonly weightMetric: WeightMetric;
	  }
	| { readonly kind: 'reset' };

export default HarnessEvent;
