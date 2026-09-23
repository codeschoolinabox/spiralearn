/**
 * @file The options seam: expand boolean shorthand, fill defaults, verify
 * (schema with authored wording + the cross-field co-gates), then normalize
 * to the resolved form — filters to `ResolvedNameFilter`, absent range to
 * null — and deep-freeze. The one validation boundary; nothing downstream
 * re-validates. The stages transport the semantics prepare/ pipeline (the
 * live, recursive expander) per the module README's reuse inventory.
 *
 * @param options - The raw options surface; empty is first-class (klve-017).
 * @returns The expanded, defaults-filled, frozen resolved form.
 * @throws A plain `Error` naming the violated seam rule — no typed
 *   discriminant exists for this failure by design (types.ts carries only
 *   the transform's InstrumentFailure; the seam's contract is the wording).
 *   A deliberate departure from DEV.md § 5's base-error-class convention,
 *   named rather than silent.
 */
import freezeInPlace from '../../../../../lib/utils/freeze-in-place.js';

import expandShorthand from './expand-shorthand.js';
import fillDefaults from './fill-defaults.js';
import OPTIONS_SCHEMA from './options-schema.js';
import type {
	ResolvedNameFilter,
	ResolvedStepInstrumentationOptions,
	StepInstrumentationOptions,
} from './types.js';
import verifyOptions from './verify-options.js';

export default function resolveOptions(
	options: StepInstrumentationOptions = {},
): ResolvedStepInstrumentationOptions {
	const expanded = expandShorthand(options, OPTIONS_SCHEMA);
	const filled = fillDefaults(expanded, OPTIONS_SCHEMA) as Record<
		string,
		unknown
	>;
	verifyOptions(filled, OPTIONS_SCHEMA);
	const normalized = normalize(filled);
	// WHY the cast: the JSON schema is the structural authority for the
	// expanded shape (types.ts's own note on the resolved type); the seam
	// builds by schema and the live contract probe pins ResolvedNameFilter.
	return freezeInPlace(normalized) as ResolvedStepInstrumentationOptions;
}

/** The five filter addresses — the ResidualOptions names (types.ts). */
const FILTER_ADDRESSES = [
	['expression', 'variables'],
	['expression', 'operators'],
	['expression', 'properties'],
	['expression', 'functions'],
	['statements', 'variables'],
] as const;

/** Filters → {mode, names}; absent range → null. Fresh objects throughout
 * (the filled clone is this function's own working copy). */
function normalize(filled: Record<string, unknown>): Record<string, unknown> {
	for (const [layer, category] of FILTER_ADDRESSES) {
		const holder = (filled[layer] as Record<string, unknown> | undefined)?.[
			category
		] as Record<string, unknown> | undefined;
		if (holder && typeof holder === 'object') {
			// eslint-disable-next-line functional/immutable-data -- normalizing the seam's own working clone in place before it freezes
			holder['filter'] = resolveNameFilter(holder['filter']);
		}
	}
	// eslint-disable-next-line functional/immutable-data -- normalizing the seam's own working clone in place before it freezes
	filled['range'] = filled['range'] ?? null;
	return filled;
}

/** klve-080: an empty list does not count as provided and filters nothing;
 * mode is 'none' exactly when the names list is empty. */
function resolveNameFilter(raw: unknown): ResolvedNameFilter {
	const lists =
		typeof raw === 'object' && raw !== null
			? (raw as { include?: readonly string[]; exclude?: readonly string[] })
			: {};
	const include = lists.include ?? [];
	const exclude = lists.exclude ?? [];
	if (include.length > 0) {
		return { mode: 'include', names: include };
	}
	if (exclude.length > 0) {
		return { mode: 'exclude', names: exclude };
	}
	return { mode: 'none', names: [] };
}
