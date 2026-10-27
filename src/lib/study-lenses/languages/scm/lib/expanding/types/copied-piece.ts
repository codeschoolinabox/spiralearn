import type { Sexp, SexpPath } from '../../skimming/types.js';

import type FlagReason from './flag-reason.js';

/**
 * A subtree the source wrote, kept whole: held by reference with its input
 * path.
 *
 * @remarks
 * Its descendants' origins are derived, never stored — the child at index `i`
 * came from `${from}.${i}`, copied — so the input is never tagged up front.
 * `flag` is set when this subtree passed through because it could not be
 * expanded.
 */
type CopiedPiece = {
	readonly kind: 'copied';
	readonly sexp: Sexp;
	readonly from: SexpPath;
	readonly flag: FlagReason | null;
};

export default CopiedPiece;
