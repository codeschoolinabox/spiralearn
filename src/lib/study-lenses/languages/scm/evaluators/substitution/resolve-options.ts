import type ResolvedSubstitutionOptions from './types/resolved-substitution-options.js';
import type SubstitutionOptions from './types/substitution-options.js';

/**
 * The options with every gate stated, or the reason they cannot be.
 *
 * @remarks
 * Keys are checked as own keys against the known gates, so an inherited name
 * such as `toString` or `__proto__` is an unknown key, refused.
 */
export default function resolveOptions(
	_options: SubstitutionOptions | undefined,
): ResolvedSubstitutionOptions | string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
