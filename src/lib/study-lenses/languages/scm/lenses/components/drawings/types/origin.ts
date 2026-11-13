import type {
	SexpSequence,
	SkimResult,
} from '../../../../lib/skimming/types.js';

/**
 * Where a drawing's tree comes from: a source and its skim, or a synthetic
 * tree nobody typed.
 *
 * @remarks
 * A lens hands the shell its origin once; the shell gathers the source facts
 * from it for each shape it needs.
 */
type Origin =
	| { readonly source: string; readonly skim: SkimResult }
	| { readonly source: null; readonly tree: SexpSequence };

export default Origin;
