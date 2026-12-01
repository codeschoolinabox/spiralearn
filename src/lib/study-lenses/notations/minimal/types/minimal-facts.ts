import type { Span, StaticEntity } from '../../../contracts/map/types.js';

/**
 * What the `minimal` module's stages know of a `minimal` program: each number
 * it read, with its place in the canonical source, and their sum.
 *
 * @remarks
 * `numbers` holds the numbers read before the reading stage stopped — all of
 * them where it did not fail. Each is a static entity: its `id` is
 * `number:<index>`, the index its place among the program's words, from zero;
 * its `stage` is `reading`; its `span` is always present. They are the
 * objects the embodiment's entwinement indexes. `total` is their sum, or
 * `null` where reading failed and no total can be stated.
 */
type MinimalFacts = {
	readonly numbers: ReadonlyArray<
		StaticEntity & {
			readonly value: number;
			readonly span: Span;
		}
	>;
	readonly total: number | null;
};

export default MinimalFacts;
