import type { LensConfig } from '../../../../contracts/lenses/types.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type Shape from '../../lib/shapes/types/shape.js';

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
	overrides: Partial<LensConfig> = {},
): Settings {
	return freezeInPlace({
		skeleton: readOwn(overrides, 'skeleton', isBoolean, DEFAULTS.skeleton),
		shape: readOwn(overrides, 'shape', isShape, DEFAULTS.shape),
	} satisfies Settings);
}

const DEFAULTS: Settings = freezeInPlace({
	skeleton: false,
	shape: 'elements',
} satisfies Settings);

// An own key only: an inherited one is not something the host gave.
function readOwn<Value>(
	overrides: Partial<LensConfig>,
	key: keyof Settings,
	isUsable: (value: unknown) => value is Value,
	fallback: Value,
): Value {
	if (!Object.hasOwn(overrides, key)) return fallback;
	const given: unknown = overrides[key];
	return isUsable(given) ? given : fallback;
}

function isBoolean(value: unknown): value is boolean {
	return typeof value === 'boolean';
}

function isShape(value: unknown): value is Shape {
	return value === 'elements' || value === 'cons';
}
