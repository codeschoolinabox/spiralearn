import type EnvironmentOptions from './types/environment-options.js';
import type ResolvedEnvironmentOptions from './types/resolved-environment-options.js';

/**
 * A consumer's options with every gate stated, or the reason they cannot be
 * resolved.
 */
export default function resolveOptions(
	_input: EnvironmentOptions | undefined,
): ResolvedEnvironmentOptions | string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
