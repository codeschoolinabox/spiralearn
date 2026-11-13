import type DrawingMode from '../../../../lib/shapes/types/drawing-mode.js';
import type WeightMetric from '../../../../lib/shapes/types/weight-metric.js';
import type { SexpPath } from '../../../../lib/skimming/types.js';

import type Annotation from './annotation.js';
import type SourceFacts from './source-facts.js';

/**
 * What a drawing is handed: the source facts, and the lens's state over them.
 *
 * @remarks
 * Every path here — `hovered`, `selected`, `focus` and each annotation's
 * target — is already in the grammar of `shape`: the shell re-keys what the
 * lens handed down before a drawing sees it, and a drawing never crosses
 * anything. `tree` is not necessarily the lens's own: it may be a skeleton
 * nobody typed. In `skeleton` mode a drawing reads neither `spans` nor
 * `source`, unless its capability block declares otherwise, and `kinds` is
 * empty. `onHover` and `onSelect` report a path back up in the same grammar;
 * the shell crosses it back to the lens's. `focus` draws only that subtree,
 * or emphasises it, as the drawing declares.
 */
type DrawingProperties = SourceFacts & {
	readonly mode: DrawingMode;
	readonly annotations: ReadonlyArray<Annotation>;
	readonly hovered: SexpPath | null;
	readonly selected: SexpPath | null;
	readonly onHover: (path: SexpPath | null) => void;
	readonly onSelect: (path: SexpPath | null) => void;
	readonly expandAbbreviations: boolean;
	readonly weightMetric: WeightMetric;
	readonly focus: SexpPath | null;
};

export default DrawingProperties;
