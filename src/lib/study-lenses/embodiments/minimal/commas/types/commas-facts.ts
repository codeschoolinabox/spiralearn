import type { Placed, StaticEntity } from '../../../../contracts/map/types.js';

/**
 * What the `commas` module's stages know of a program written with commas:
 * how many separators it lowered, each number it read from the lowered text,
 * and their sum.
 *
 * @remarks
 * `commas` counts the separators the lowering stage rewrote. `numbers` holds
 * the numbers read before the reading stage stopped — all of them where it
 * did not fail. Each is a static entity: its `id` is `number:<index>`, the
 * index its place among the lowered text's words, from zero; its `stage` is
 * `reading`; its `span` is its place in the lowered text and its `written`
 * its place in what the learner wrote. They are the objects the embodiment's
 * entwinement indexes. `total` is their sum, or `null` where reading failed.
 */
type CommasFacts = {
	readonly commas: number;
	readonly numbers: ReadonlyArray<
		StaticEntity & Placed & { readonly value: number }
	>;
	readonly total: number | null;
};

export default CommasFacts;
