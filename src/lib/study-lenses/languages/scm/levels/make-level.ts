import collectDemands from './collect-demands.js';
import LADDER from './ladder.js';
import LEVEL_KEYS from './level-keys.js';
import type Demand from './types/demand.js';
import type LevelFacts from './types/level-facts.js';
import type LevelViolation from './types/level-violation.js';
import type SchemeLevel from './types/scheme-level.js';

type LevelKey = (typeof LEVEL_KEYS)[number];
type Rung = NonNullable<(typeof LADDER)[string]>;

/**
 * Build the level a key names: its label, its validate over the program's
 * demands, and its reference.
 *
 * @remarks
 * **Rank and label.** A level's rank is its key's index in `LEVEL_KEYS`. Its
 * label is `L`, the rank, a space, and the key's text after its first `-`:
 * `l1-procedures` → `L1 procedures`.
 *
 * **Validate.** `validate(facts)` collects the program's demands with
 * `collectDemands` and keeps, in their order, each whose admitting level ranks
 * above this level's, or is `null`. Each kept demand becomes a violation with
 * the demand's `feature`, `path` and `admittingLevel`, the span `facts.byPath`
 * gives that path, and a message. A kept demand whose path `facts.byPath` has
 * no span for throws an `Error` whose message contains that path: the facts
 * did not come from one read. The list of violations — empty where no demand
 * is kept — and each violation are frozen.
 *
 * **The message.** The feature is written in backticks where it is a name (it
 * holds no space) and as it is where it is a structure (it does): `` `set!` ``,
 * `a body of several expressions`. Then:
 * - admitted at some level: `<feature> is not admitted at <this label>; it is
 *   admitted from <the admitting level's label>.` — for example
 *   ``"`set!` is not admitted at L1 procedures; it is admitted from L3 state."``
 * - admitted at none: `<feature> is admitted at no level.` — for example
 *   ``"`display` is admitted at no level."``
 *
 * **The reference.** `docs.reference` is markdown made from the ladder. Its
 * first line is `## ` and the label. Then a blank line and, at rank 0,
 * `Admits:`, or above it, `Admits what <the label one rank below> admits, and:`.
 * Then a blank line and one line for each kind among `keyword`, `primitive`,
 * `structure`, in that order, that has a row whose level is this one:
 * `- keywords: `, `- primitives: ` or `- structures: `, followed by those rows'
 * features in the ladder's order, joined by `, `, each written as in a
 * message. Lines are joined by a newline, with none at the end. For example,
 * L0's reference is:
 *
 * ```markdown
 * ## L0 arithmetic
 *
 * Admits:
 *
 * - primitives: `+`, `-`, `*`, `/`, `<`, `=`, `>`
 * ```
 *
 * The level and its `docs` are frozen. Building a level never throws for a key
 * of `LEVEL_KEYS`.
 *
 * Properties: the levels nest — for any program, every violation at a level is
 * also a violation at each level below it, by feature and path; at the highest
 * level, L5 metacircular, the violations are exactly the demands no level
 * admits.
 */
export default function makeLevel(key: LevelKey): SchemeLevel {
	const rank = rankOf(key);
	const label = labelOf(key);

	function validate(facts: LevelFacts): readonly LevelViolation[] {
		const violations = collectDemands(facts)
			.filter((demand) => isRefusedAt(demand, rank))
			.map((demand) => toViolation(demand, label, facts));
		return Object.freeze(violations);
	}

	return Object.freeze({
		key,
		label,
		validate,
		docs: Object.freeze({ reference: referenceOf(rank) }),
	});
}

const KINDS = [
	['keyword', 'keywords'],
	['primitive', 'primitives'],
	['structure', 'structures'],
] as const;

function rankOf(key: LevelKey): number {
	return LEVEL_KEYS.indexOf(key);
}

function labelOf(key: LevelKey): string {
	return `L${rankOf(key)} ${key.slice(key.indexOf('-') + 1)}`;
}

function isRefusedAt(demand: Demand, rank: number): boolean {
	return demand.admittingLevel === null || rankOf(demand.admittingLevel) > rank;
}

function writeFeature(feature: string): string {
	return feature.includes(' ') ? feature : `\`${feature}\``;
}

function toViolation(
	demand: Demand,
	label: string,
	facts: LevelFacts,
): LevelViolation {
	const span = facts.byPath[demand.path];
	if (span === undefined) {
		throw new Error(
			`no span for ${demand.path}: the facts did not come from one read`,
		);
	}
	const feature = writeFeature(demand.feature);
	const message =
		demand.admittingLevel === null
			? `${feature} is admitted at no level.`
			: `${feature} is not admitted at ${label}; it is admitted from ${labelOf(demand.admittingLevel)}.`;
	// the span is the read's, already frozen to the bottom; freezing deeper would reach into the caller's facts
	return Object.freeze({
		feature: demand.feature,
		message,
		path: demand.path,
		span,
		admittingLevel: demand.admittingLevel,
	});
}

function referenceOf(rank: number): string {
	const key = LEVEL_KEYS[rank];
	const admits =
		rank === 0
			? 'Admits:'
			: `Admits what ${labelOf(LEVEL_KEYS[rank - 1])} admits, and:`;
	// every row is a rung; the record's `| undefined` is for lookups by an arbitrary symbol
	const rows = (Object.entries(LADDER) as [string, Rung][]).filter(
		([, rung]) => rung.level === key,
	);
	const lines = KINDS.flatMap(([kind, plural]) => kindLine(rows, kind, plural));
	return [`## ${labelOf(key)}`, '', admits, '', ...lines].join('\n');
}

function kindLine(
	rows: readonly (readonly [string, Rung])[],
	kind: Rung['kind'],
	plural: string,
): string[] {
	const features = rows
		.filter(([, rung]) => rung.kind === kind)
		.map(([feature]) => writeFeature(feature));
	return features.length === 0 ? [] : [`- ${plural}: ${features.join(', ')}`];
}
