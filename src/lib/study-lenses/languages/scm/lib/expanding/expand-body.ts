import type { SexpPath } from '../skimming/types.js';

import scanOutDefines from './scan-out-defines.js';
import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Expand a body its owner's shape check has already passed, one level deep —
 * definitions, then at least one expression — scanning the definitions out
 * into `letrec*` when that rule is admitted and every definition is well formed
 * and none unknown-headed, then expanding each of its forms.
 *
 * @remarks
 * `body` has passed `isBody`; `from` is the input path of the written form
 * that owns it (a `lambda`, a `let` family form, a procedure `define`, or the
 * written form a rewrite turned into one of these). The steps:
 *
 * 1. **Scan.** When `scan-out` is an own key of `context.forms`, the forms are
 *    `scanOutDefines(body, from)` — one `letrec*` form when it scanned, or the
 *    given array when it changed nothing (no leading definition, or one
 *    malformed or unknown-headed). When `scan-out` is not admitted, the forms
 *    are the given array.
 * 2. **Expand.** Each form is handed to `expandCode(form, context)`, in order —
 *    a definition the scan left in place included, walked where it stands, so
 *    the walk flags a malformed or unknown-headed one.
 *
 * **What it returns.** When no scan happened and every form came back as the
 * very piece it was, by identity, the given array itself; otherwise a new
 * frozen array of the expanded forms, in order.
 *
 * `expandCode` is the walk, passed in so no file imports it back (the
 * design's parameter seam); tests hand in a stand-in that marks what it was
 * given.
 *
 * The body array, its pieces and `context` are never frozen or mutated, at any
 * depth.
 *
 * Imports `scanOutDefines`.
 *
 * Properties: for any body with no leading definition, the result holds one
 * `expandCode` result per form, in order; with `scan-out` admitted and k ≥ 1
 * well-formed variable definitions leading, `expandCode` is called once, on a
 * `letrec*` form.
 */
export default function expandBody(
	body: readonly Piece[],
	from: SexpPath,
	context: WalkContext,
	expandCode: ExpandCode,
): readonly Piece[] {
	const forms = Object.hasOwn(context.forms, 'scan-out')
		? scanOutDefines(body, from)
		: body;
	const expanded = forms.map((form) => expandCode(form, context));
	const isUnchanged =
		forms === body && expanded.every((piece, index) => piece === body[index]);

	return isUnchanged ? body : Object.freeze(expanded);
}
