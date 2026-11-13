import type HarnessState from './types/harness-state.js';

/**
 * The harness as the bench first opens: `(1 2 . 3)` drawn as `tree` in the
 * elements shape, full mode, every shape and channel needed, nothing handed.
 */
const INITIAL_HARNESS: HarnessState = {
	source: '(1 2 . 3)',
	pick: null,
	synthetic: false,
	shape: 'elements',
	mode: 'full',
	drawingId: 'tree',
	needs: {
		shapes: ['elements', 'cons'],
		sourceShown: true,
		shapeOnlySkeleton: false,
		channels: ['blank', 'mark', 'ghost'],
	},
	handed: { hovered: null, selected: null, focus: null, annotations: [] },
	knobs: { depth: 2, hints: true, order: 'as written' },
	feedback: null,
	expandAbbreviations: false,
	weightMetric: 'sexps',
};

export default INITIAL_HARNESS;
