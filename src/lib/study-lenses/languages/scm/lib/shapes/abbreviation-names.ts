import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

/**
 * What each reader abbreviation is called when it is spelled out.
 *
 * @remarks
 * The reader keeps sugar AS TYPED: `'x` is the two-member branch `["'", "x"]`, a
 * branch with no brackets. Expanding the head by name is a **one-lexeme
 * substitution, not a structural invention** — measured: `'()` folds to the same
 * two-member branch as `(quote ())`.
 *
 * That measurement is also what settled the depth question. A quoted form
 * genuinely IS a level, so a drawing stepping a level where no bracket is
 * visible was never a quirk to apologise for — it just had no name until now.
 *
 * A FROZEN NULL-PROTOTYPE RECORD, so a leaf spelled `constructor` or `toString`
 * — legal Scheme symbols — is a miss rather than an inherited member.
 */
const ABBREVIATION_NAMES: Readonly<Record<string, string>> = freezeInPlace(
	Object.assign(Object.create(null) as Record<string, string>, {
		"'": 'quote',
		'`': 'quasiquote',
		',': 'unquote',
		',@': 'unquote-splicing',
	}),
);

export default ABBREVIATION_NAMES;
