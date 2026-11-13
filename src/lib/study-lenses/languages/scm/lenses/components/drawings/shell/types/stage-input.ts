import type DrawingProperties from '../../types/drawing-properties.js';
import type SourceFacts from '../../types/source-facts.js';

import type HandedPaths from './handed-paths.js';

/**
 * What the shell's stage core takes: the lens's state in the elements grammar,
 * and the source facts of both the elements shape and the shape on screen.
 *
 * @remarks
 * Built by the shell, never by a lens: the shell gathers both sets of facts
 * from the lens's origin in one mode, so the facts and `mode` cannot disagree.
 * `elements` types the facts, not the paths: a path is an unbranded string, so
 * a path a lens holds in any other grammar compiles — it declines as `'absent'`
 * when it names no node, and is announced; one that happens to name an
 * elements node crosses as that node, a stated limit. `onScreen.shape` is the shape the
 * learner chose; when it is `'elements'`, `onScreen` is `elements` itself.
 */
type StageInput = Pick<
	DrawingProperties,
	'mode' | 'expandAbbreviations' | 'weightMetric'
> & {
	readonly elements: SourceFacts & { readonly shape: 'elements' };
	readonly onScreen: SourceFacts;
	readonly handed: HandedPaths;
};

export default StageInput;
