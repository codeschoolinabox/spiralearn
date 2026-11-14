import type { LensConfig } from '../../../../contracts/lenses/types.js';

import type Settings from './types/settings.js';

/**
 * The lens's settings from its configuration, each field its default where the
 * configuration gives no usable value.
 *
 * @remarks
 * The lens's configuration factory and its reading of a resolved
 * configuration, in one, as slot-fill's `readSettings` is. Each field is read
 * from an own key of the overrides and kept when usable, else replaced by its
 * default:
 *
 * - `skeleton` — a boolean; default `false`;
 * - `shape` — exactly the string `'elements'` or `'cons'`; default
 *   `'elements'`.
 *
 * No overrides, a key absent, a key present with `undefined`, an inherited key
 * and a value of the wrong kind (`'true'`, `1`, `'Cons'`, `'cons '`, `null`, an
 * array) all take the default; any other key is ignored. Reading a result again
 * returns an equal result. Returns a new object with exactly these two keys,
 * frozen; the overrides are neither changed nor frozen.
 */
export default function readSettings(
	_overrides: Partial<LensConfig> = {},
): Settings {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
