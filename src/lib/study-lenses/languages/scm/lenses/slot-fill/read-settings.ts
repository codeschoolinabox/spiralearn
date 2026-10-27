import type { LensConfig } from '../../../../contracts/lenses/types.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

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
	overrides: Partial<LensConfig> = {},
): Settings {
	return freezeInPlace({
		fraction: readOwn(overrides, 'fraction', isFraction, DEFAULTS.fraction),
		decoys: readOwn(overrides, 'decoys', isDecoyCount, DEFAULTS.decoys),
		showSource: readOwn(
			overrides,
			'showSource',
			isBoolean,
			DEFAULTS.showSource,
		),
		seed: readOwn(overrides, 'seed', isSeed, DEFAULTS.seed),
	} satisfies Settings);
}

const DEFAULTS: Settings = freezeInPlace({
	fraction: 0.5,
	decoys: 0,
	showSource: false,
	seed: 1,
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

function isFraction(value: unknown): value is number {
	return (
		typeof value === 'number' &&
		Number.isFinite(value) &&
		value >= 0 &&
		value <= 1
	);
}

function isDecoyCount(value: unknown): value is number {
	return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isSeed(value: unknown): value is number {
	return typeof value === 'number' && Number.isSafeInteger(value);
}

function isBoolean(value: unknown): value is boolean {
	return typeof value === 'boolean';
}
