import type { LensConfig } from '../../../../contracts/lenses/types.js';

import type Settings from './types/settings.js';

/**
 * The lens's settings from its configuration, each field its default where the
 * configuration gives no usable value.
 *
 * @remarks
 * The lens's configuration factory and its reading of a resolved
 * configuration, in one. Each field is read from an own key of the overrides
 * and kept when usable, else replaced by its default:
 *
 * - `fraction` — a finite number from 0 to 1, both included; default `0.5`;
 * - `decoys` — a whole number, zero or more (`Number.isInteger`); default `0`;
 * - `showSource` — a boolean; default `false`;
 * - `seed` — a safe integer (`Number.isSafeInteger`), negative included;
 *   default `1`.
 *
 * No overrides, a key absent, a key present with `undefined`, an inherited key
 * and a value of the wrong kind or range all take the default; any other key is
 * ignored. So every result passes the core's control check, and reading a
 * result again returns an equal result. Returns a new object with exactly these
 * four keys, frozen.
 */
export default function readSettings(
	_overrides?: Partial<LensConfig>,
): Settings {
	throw new Error('readSettings: not implemented');
}
