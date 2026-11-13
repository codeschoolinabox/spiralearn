import type { SkimResult } from '../../lib/skimming/types.js';
import type Origin from '../components/drawings/types/origin.js';

import type HarnessState from './types/harness-state.js';

/**
 * The origin of the harness's tree: the program's source and its skim, or the
 * skimmed tree alone where the harness hands a synthetic tree.
 *
 * @remarks
 * `skimmed` is the skim of `state.source`; the caller skims. Where
 * `state.synthetic` is false: `{ source: state.source, skim: skimmed }`. Where
 * it is true: `{ source: null, tree: skimmed.tree }` — the same tree, its text
 * withheld, so the drawings' synthetic-tree rules can be watched over a real
 * program. The one rule the exercise and the direct panel share.
 */
export default function makeOrigin(
	state: HarnessState,
	skimmed: SkimResult,
): Origin {
	return state.synthetic
		? { source: null, tree: skimmed.tree }
		: { source: state.source, skim: skimmed };
}
