import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

/**
 * Keywords this module does not expand: a form headed by one passes through
 * verbatim and is flagged `unknown-keyword`.
 *
 * @remarks
 * A keyword is recognised by name in head position, never by scope, so a
 * program that rebinds one of these names is not detected. A head on no list
 * — not here, not in the kernel, not in the macro set — is an application, and
 * is neither expanded nor flagged.
 *
 * The list is R7RS's syntax this module leaves alone, plus `cons-stream`
 * (SICP's special form) and two MIT forms a SICP reader meets.
 *
 * A null-prototype record, so a head that spells an `Object.prototype` member
 * is a miss rather than an inherited hit.
 */
const UNKNOWN_KEYWORDS: Readonly<Record<string, true | undefined>> =
	freezeInPlace(
		Object.assign(Object.create(null) as Record<string, true>, {
			'define-syntax': true,
			'let-syntax': true,
			'letrec-syntax': true,
			'syntax-rules': true,
			'syntax-error': true,
			'define-record-type': true,
			'define-values': true,
			'let-values': true,
			'let*-values': true,
			'case-lambda': true,
			parameterize: true,
			guard: true,
			delay: true,
			'delay-force': true,
			'cons-stream': true,
			'named-lambda': true,
			'fluid-let': true,
			'cond-expand': true,
			include: true,
			'include-ci': true,
			import: true,
			'define-library': true,
		}),
	);

export default UNKNOWN_KEYWORDS;
