import consFromTree from '../../../lib/shapes/cons-from-tree.js';
import type Shape from '../../../lib/shapes/types/shape.js';
import skim from '../../../lib/skimming/skim.js';
import type SourceFacts from '../../components/drawings/types/source-facts.js';

/**
 * Source facts for a test, built without the drawings' gathering (a stub
 * until its slice lands): the skim's tree and spans, its derived cons tree,
 * no leaf classes and no cons spans.
 */
export default function sourceFactsFixture(
	source: string,
	shape: Shape,
): SourceFacts {
	const skimmed = skim(source);
	return {
		tree: skimmed.tree,
		spans: skimmed.spans,
		source,
		failures: skimmed.failures,
		kinds: {},
		cons: consFromTree(skimmed.tree),
		consSpans: null,
		shape,
	};
}
