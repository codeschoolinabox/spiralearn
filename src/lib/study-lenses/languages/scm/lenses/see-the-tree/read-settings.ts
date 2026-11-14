import type { LensConfig } from '../../../../contracts/lenses/types.js';

import type Settings from './types/settings.js';

/**
 * The lens's settings from its configuration, each field its default where the
 * configuration gives no usable value.
 */
export default function readSettings(
	_overrides: Partial<LensConfig> = {},
): Settings {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
