import type CrossingSide from '../../../../../lib/shapes/types/crossing-side.js';
import type { SexpSequence } from '../../../../../lib/skimming/types.js';

/**
 * How paths cross between the elements grammar and the shape on screen.
 *
 * @remarks
 * Three routes, chosen once per render. `same`: the elements shape is on
 * screen, and a path only has to be present. `spans`: both sides were read
 * from one source, so a path crosses by span and node class. `structure`: the
 * cons side was derived from the tree — a synthetic tree, or skeleton mode —
 * so a path crosses by position alone, with no span to anchor it.
 */
type CrossingRoute =
	| { readonly by: 'same'; readonly tree: SexpSequence }
	| {
			readonly by: 'spans';
			readonly elements: CrossingSide;
			readonly cons: CrossingSide;
	  }
	| {
			readonly by: 'structure';
			readonly elements: SexpSequence;
			readonly cons: SexpSequence;
	  };

export default CrossingRoute;
