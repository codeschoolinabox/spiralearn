import type { SexpPath } from '../../skimming/types.js';

import type ExpandCode from './expand-code.js';
import type Piece from './piece.js';
import type WalkContext from './walk-context.js';

/**
 * Expand one checked body — the body walk, handed to the walks of the forms
 * that carry a body, so they need not import it.
 *
 * @remarks
 * `from` is the input path of the WRITTEN form that owns the body: a written
 * `lambda`'s own path, or the written form a rewrite turned into the `lambda`.
 */
type ExpandBodyCode = (
	body: readonly Piece[],
	from: SexpPath,
	context: WalkContext,
	expandCode: ExpandCode,
) => readonly Piece[];

export default ExpandBodyCode;
