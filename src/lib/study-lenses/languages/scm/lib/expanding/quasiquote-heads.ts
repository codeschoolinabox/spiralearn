import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

/**
 * The heads of quasiquotation, in both spellings, each by the role it plays in
 * the unquote level.
 *
 * @remarks
 * Skimming keeps the abbreviation as typed — `` `x `` is ``["`", "x"]`` — so
 * the walk meets both the character and the long name, and treats them alike.
 * A `quasiquote` head raises the level by one; an `unquote` or
 * `unquote-splicing` head lowers it, and its operand is code when the level
 * reaches zero. An unquote met at level zero — outside any quasiquote — is
 * malformed.
 *
 * Its own list rather than `shapes/`' abbreviation table, which has an ordinary
 * prototype: a lookup here must miss on `Object.prototype`'s names.
 */
const QUASIQUOTE_HEADS: Readonly<
	Record<string, 'quasiquote' | 'unquote' | undefined>
> = freezeInPlace(
	Object.assign(
		Object.create(null) as Record<string, 'quasiquote' | 'unquote'>,
		{
			'`': 'quasiquote',
			quasiquote: 'quasiquote',
			',': 'unquote',
			unquote: 'unquote',
			',@': 'unquote',
			'unquote-splicing': 'unquote',
		},
	),
);

export default QUASIQUOTE_HEADS;
