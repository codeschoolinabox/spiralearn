import { existsSync } from 'node:fs';
import path from 'node:path';

import { Linter } from 'eslint';
import eslintPluginImport from 'eslint-plugin-import';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import config, { STUDY_LENSES_REGIONS } from '../../eslint.config.mjs';

// The permanent test of Zone 2c, the study-lenses boundary zones. It lints
// in-memory importers against the live zone object with an UNTYPED parser:
// under the repo's typed parser an eslint run for a known filename lints the
// file on disk, not the text given. The zones resolve every
// import, and eslint-plugin-import skips one it cannot resolve, so every
// fixture's target must exist on disk — or a wrong path passes vacuously.
// Plain JavaScript in a .ts file, as in study-lenses-shelves.test.ts.

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PACKAGE = 'src/lib/study-lenses';
const IMPORTER = '__zone-fixture__.ts';
const zoneBlock = config.find(
	(block) => block.rules?.['import/no-restricted-paths'] !== undefined,
);
const zones = zoneBlock.rules['import/no-restricted-paths'][1].zones;
const linter = new Linter({ configType: 'flat', cwd: ROOT });
const lintConfig = [
	{
		files: ['**/*.ts'],
		languageOptions: {
			parser: tseslint.parser,
			ecmaVersion: 2022,
			sourceType: 'module',
		},
		plugins: { import: eslintPluginImport },
		settings: zoneBlock.settings,
		rules: {
			'import/no-restricted-paths':
				zoneBlock.rules['import/no-restricted-paths'],
		},
	},
];

// Tier 1 between regions, tier 2 between languages, nested shelves — a lib/
// and a components/ — and the package's components/ edges.
const FIRES = [
	['orchestrate', 'languages/scm/lenses/components/drawings/shorten-label.ts'],
	['orchestrate', 'languages/js/lib/scoping/derive-scope-usage.ts'],
	['orchestrate', 'languages/js/lib/screening/parse-settings.ts'],
	['orchestrate', 'lenses/lib/js-keywords.ts'],
	['contracts/levels', 'languages/js/lib/engine/evaluate.ts'],
	['contracts/levels', 'languages/js/lib/distilling/types.ts'],
	['contracts/levels', 'languages/js/lib/screening/types.ts'],
	['contracts', 'components/create-react-mount/index.ts'],
	['lib', 'components/create-react-mount/index.ts'],
	['components', 'lenses/minimal/index.ts'],
	['components', 'languages/js/embodiments/js/index.ts'],
	['components', 'orchestrate/derive-study.ts'],
	['languages/scm', 'languages/js/embodiments/js/types.ts'],
	['languages/scm', 'languages/js/lib/scoping/types.ts'],
	['languages/js', 'languages/scm/lib/reading/is-atom.ts'],
	['lenses', 'orchestrate/lib/composing/built-in-lenses.ts'],
	['lenses', 'languages/js/lib/distilling/types.ts'],
	['lib', 'languages/js/lib/scoping/types.ts'],
	['lib', 'languages/js/lib/distilling/types.ts'],
	['languages/js/lenses', 'lenses/lib/js-keywords.ts'],
	['orchestrate', 'languages/js/evaluators/lib/execution-handle/types.ts'],
	['lenses', 'orchestrate/editor/lib/create-editor.ts'],
	['languages/js', 'lenses/writeme/lib/code-lines.ts'],
	['orchestrate', 'lenses/parsons/lib/best-lise.ts'],
];
// Public surfaces, contracts, a region's own shelves, the dated exception,
// what the package's components/ may import and who may import it, and one
// reach between two members of a region, which is the shelf test's.
const SILENT = [
	['orchestrate', 'languages/js/lib/distilling/assemble-parse-facts.ts'],
	['orchestrate', 'languages/js/embodiments/js/index.ts'],
	['lib', 'contracts/evaluators/types.ts'],
	['components', 'contracts/lenses/types.ts'],
	['components', 'lib/utils/deep-freeze.ts'],
	['lenses', 'components/create-react-mount/index.ts'],
	['orchestrate', 'components/create-react-mount/index.ts'],
	['languages/js/lenses', 'contracts/lenses/types.ts'],
	['languages/js/lenses', 'languages/js/lib/scoping/types.ts'],
	[
		'languages/js/lenses',
		'languages/js/evaluators/lib/execution-handle/types.ts',
	],
];

describe('the zone fixtures', () => {
	it('name targets that exist on disk', () => {
		expect(
			[...FIRES, ...SILENT]
				.map(([, target]) => target)
				.filter((target) => !existsSync(path.join(ROOT, PACKAGE, target))),
		).toEqual([]);
	});
});

describe('Zone 2c — reaches the zones refuse', () => {
	it.each(FIRES)('%s → %s', (from, target) => {
		expect(reports(from, target)).toBeGreaterThan(0);
	});
});

describe('Zone 2c — reaches the zones allow', () => {
	it.each(SILENT)('%s → %s', (from, target) => {
		expect(reports(from, target)).toBe(0);
	});
});

// The package's components/ edges, by shape on the live object; the fixtures
// above lint the same edges against its first member.
describe("Zone 2c — the package's components/", () => {
	it('is a region', () => {
		expect(STUDY_LENSES_REGIONS).toContain('components');
	});

	it.each(['contracts', 'lib'])('is refused to %s', (region) => {
		expect(hasZone(region, 'components/**/*')).toBe(true);
	});

	it.each(['lenses', 'languages', 'orchestrate'])('refuses %s', (region) => {
		expect(hasZone('components', `${region}/**/*`)).toBe(true);
	});

	it.each(['lib', 'contracts'])('may import %s', (region) => {
		expect(hasZone('components', `${region}/**/*`)).toBe(false);
	});

	it("refuses a member's nested shelf to the other regions", () => {
		expect(hasZone('orchestrate', 'components/*/**/lib/**/*')).toBe(true);
	});
});

describe('Zone 2c — its globs', () => {
	it('each sit inside one region or the languages/ axis, so evaluators-deprecated/ is in none', () => {
		expect(
			zones
				.flatMap((zone) => [zone.target, zone.from].flat())
				.filter(
					(glob) =>
						![...STUDY_LENSES_REGIONS, 'languages'].some((region) =>
							glob.startsWith(`./${PACKAGE}/${region}/`),
						),
				),
		).toEqual([]);
	});
});

function reports(from, target) {
	const importer = `${PACKAGE}/${from}/${IMPORTER}`;
	const relative = path.posix.relative(
		path.posix.dirname(importer),
		`${PACKAGE}/${target}`,
	);
	const specifier = `${relative.startsWith('.') ? '' : './'}${relative.replace(/\.ts$/, '.js')}`;
	const messages = linter.verify(
		`import value from '${specifier}';\nexport default value;\n`,
		lintConfig,
		{ filename: path.join(ROOT, importer) },
	);
	const fatal = messages.find((message) => message.fatal);
	if (fatal) throw new Error(`${importer}: ${fatal.message}`);
	return messages.filter(
		(message) => message.ruleId === 'import/no-restricted-paths',
	).length;
}

function hasZone(target, from) {
	return zones.some(
		(zone) =>
			[zone.target].flat().includes(`./${PACKAGE}/${target}/**/*`) &&
			[zone.from].flat().includes(`./${PACKAGE}/${from}`),
	);
}
