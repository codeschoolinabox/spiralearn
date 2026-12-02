import { existsSync } from 'node:fs';
import path from 'node:path';

import { Linter } from 'eslint';
import eslintPluginImport from 'eslint-plugin-import';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import config, {
	STUDY_LENSES_LANGUAGE_FOLDER_SHARED,
	STUDY_LENSES_NOTATIONS,
	STUDY_LENSES_REGIONS,
} from '../../eslint.config.mjs';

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

// Tier 1 between regions, tier 2 between a language left under languages/ and
// any other, nested shelves — a lib/ and a components/ — the package's
// components/ edges, and the notation edges.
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
	['components', 'evaluators/minimal/total/index.ts'],
	['components', 'embodiments/minimal/minimal/index.ts'],
	['contracts', 'lib/utils/deep-freeze.ts'],
	['contracts', 'lenses/minimal/index.ts'],
	['contracts', 'evaluators/minimal/total/index.ts'],
	['contracts', 'embodiments/minimal/minimal/index.ts'],
	['contracts', 'orchestrate/derive-study.ts'],
	['evaluators/minimal', 'lenses/minimal/index.ts'],
	['evaluators/minimal', 'languages/js/embodiments/js/index.ts'],
	['languages/js', 'evaluators/minimal/total/index.ts'],
	['languages/js', 'embodiments/minimal/catalogs/en.ts'],
	['evaluators/minimal', 'embodiments/minimal/minimal/index.ts'],
	['evaluators/minimal', 'embodiments/minimal/catalogs/en.ts'],
	['embodiments/minimal/catalogs', 'languages/js/embodiments/js/index.ts'],
	[
		'embodiments/minimal/catalogs',
		'languages/js/lib/scoping/derive-scope-usage.ts',
	],
	['embodiments/minimal/catalogs', 'embodiments/minimal/bare/index.ts'],
	['embodiments/minimal/minimal', 'lenses/minimal/index.ts'],
	['embodiments/minimal/bare', 'embodiments/minimal/minimal/index.ts'],
	['embodiments/minimal/minimal', 'embodiments/minimal/bare/index.ts'],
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
// what the package's components/ may import and who may import it, one reach
// between two members of a region, which is the shelf test's, and a language
// under evaluators/ importing another's files, a nested member's and its
// types/ among them.
const SILENT = [
	['evaluators/javascript', 'evaluators/minimal/total/index.ts'],
	['evaluators/javascript', 'evaluators/minimal/total/running-total/index.ts'],
	['evaluators/javascript', 'evaluators/minimal/types/minimal-program.ts'],
	['orchestrate', 'languages/js/lib/distilling/assemble-parse-facts.ts'],
	['orchestrate', 'languages/js/embodiments/js/index.ts'],
	['lib', 'contracts/evaluators/types.ts'],
	['components', 'contracts/lenses/types.ts'],
	['components', 'lib/utils/deep-freeze.ts'],
	['lenses', 'components/create-react-mount/index.ts'],
	['orchestrate', 'components/create-react-mount/index.ts'],
	['contracts/levels', 'contracts/embodiments/types.ts'],
	['lenses', 'evaluators/minimal/total/running-total/index.ts'],
	['lenses', 'embodiments/minimal/minimal/index.ts'],
	['embodiments/minimal/minimal', 'evaluators/minimal/total/index.ts'],
	['embodiments/minimal/bare', 'embodiments/minimal/catalogs/en.ts'],
	['embodiments/minimal/catalogs', 'evaluators/minimal/total/index.ts'],
	['embodiments/minimal/minimal', 'contracts/embodiments/types.ts'],
	['embodiments/minimal/minimal', 'lib/embodiment-brand/freeze-and-brand.ts'],
	['evaluators/minimal', 'contracts/embodiments/types.ts'],
	['evaluators/minimal', 'lib/embodiment-brand/freeze-and-brand.ts'],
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

	it.each(['lenses', 'languages', 'evaluators', 'embodiments', 'orchestrate'])(
		'refuses %s',
		(region) => {
			expect(hasZone('components', `${region}/**/*`)).toBe(true);
		},
	);

	it.each(['lib', 'contracts'])('may import %s', (region) => {
		expect(hasZone('components', `${region}/**/*`)).toBe(false);
	});

	it("refuses a member's nested shelf to the other regions", () => {
		expect(hasZone('orchestrate', 'components/*/**/lib/**/*')).toBe(true);
	});
});

// Regions that hold no file are held by shape: a language under evaluators/
// and a notation before its directory is made. No language under evaluators/
// holds a shelf yet, so its shelf zones are held by shape alone.
describe('Zone 2c — regions held by shape', () => {
	it.each([
		'evaluators/text',
		'evaluators/markdown',
		'evaluators/iota',
		'evaluators/lambda-calculus',
		'evaluators/scheme',
		'evaluators/javascript',
		'evaluators/python',
	])(
		'%s is a region a language left under languages/ never imports, and whose files another language under evaluators/ imports but for its shelves',
		(region) => {
			expect(hasZone('languages/js', `${region}/**/*`)).toBe(true);
			expect(hasZone('evaluators/minimal', `${region}/**/lib/**/*`)).toBe(true);
			expect(
				hasZone('evaluators/minimal', `${region}/**/components/**/*`),
			).toBe(true);
			expect(hasZone(region, 'evaluators/minimal/**/lib/**/*')).toBe(true);
			expect(hasZone('evaluators/minimal', `${region}/**/*`)).toBe(false);
		},
	);

	it.each([
		'text/txt',
		'markdown/md',
		'iota/iota',
		'lambda-calculus/lc',
		'scheme/scm',
		'python/py',
		'python/hy',
		'javascript/js',
	])('embodiments/%s is a region', (notationPath) => {
		expect(STUDY_LENSES_REGIONS).toContain(`embodiments/${notationPath}`);
	});

	it('every notation names a language of the axis evaluators/', () => {
		expect(
			STUDY_LENSES_NOTATIONS.flatMap((notation) => notation.languages).filter(
				(language) => !STUDY_LENSES_REGIONS.includes(`evaluators/${language}`),
			),
		).toEqual([]);
	});

	it("every notation's id is its path, its folders joined by ':'", () => {
		expect(
			STUDY_LENSES_NOTATIONS.filter(
				(notation) => notation.path.split('/').join(':') !== notation.id,
			),
		).toEqual([]);
	});

	it('every notation sits in the folder of a language it produces, under a name no shared folder takes', () => {
		expect(
			STUDY_LENSES_NOTATIONS.filter(
				(notation) =>
					!notation.languages.includes(notation.path.split('/')[0]) ||
					STUDY_LENSES_LANGUAGE_FOLDER_SHARED.includes(
						notation.path.split('/').at(-1),
					),
			),
		).toEqual([]);
	});

	it('a notation refuses a notation it has no declared edge to', () => {
		expect(hasZone('embodiments/python/py', 'embodiments/python/hy/**/*')).toBe(
			true,
		);
	});

	it('a notation may import a notation along a declared edge', () => {
		expect(hasZone('embodiments/python/hy', 'embodiments/python/py/**/*')).toBe(
			false,
		);
	});

	it('a notation refuses a language it does not produce', () => {
		expect(hasZone('embodiments/python/hy', 'evaluators/scheme/**/*')).toBe(
			true,
		);
	});

	it('a notation may import the language it produces', () => {
		expect(hasZone('embodiments/python/hy', 'evaluators/python/**/*')).toBe(
			false,
		);
	});

	it("a notation refuses what another language's folder shares", () => {
		expect(
			hasZone('embodiments/python/py', 'embodiments/minimal/catalogs/**/*'),
		).toBe(true);
	});

	it("a notation may import what its own language's folder shares", () => {
		expect(
			hasZone('embodiments/minimal/bare', 'embodiments/minimal/catalogs/**/*'),
		).toBe(false);
	});

	it('evaluators refuses embodiments', () => {
		expect(hasZone('evaluators', 'embodiments/**/*')).toBe(true);
	});

	it('embodiments refuses lenses', () => {
		expect(hasZone('embodiments', 'lenses/**/*')).toBe(true);
	});

	it('evaluators refuses lenses', () => {
		expect(hasZone('evaluators', 'lenses/**/*')).toBe(true);
	});
});

describe('Tier 3 — a contract imports no framework', () => {
	const frameworkBlock = config.find(
		(block) => block.rules?.['no-restricted-imports'] !== undefined,
	);

	it('covers every file under contracts/', () => {
		expect(frameworkBlock.files).toEqual([
			'src/lib/study-lenses/contracts/**/*.{ts,tsx}',
		]);
	});

	it.each(['react', 'react-dom', 'react-dom/client'])('refuses %s', (name) => {
		const messages = linter.verify(
			`import value from '${name}';\nexport default value;\n`,
			[
				{
					files: ['**/*.ts'],
					languageOptions: {
						parser: tseslint.parser,
						ecmaVersion: 2022,
						sourceType: 'module',
					},
					rules: {
						'no-restricted-imports':
							frameworkBlock.rules['no-restricted-imports'],
					},
				},
			],
			{ filename: path.join(ROOT, PACKAGE, 'contracts', IMPORTER) },
		);
		expect(
			messages.filter((message) => message.ruleId === 'no-restricted-imports'),
		).toHaveLength(1);
	});
});

describe('Zone 2c — its globs', () => {
	it('each sit inside one region or an axis — languages/, evaluators/ or embodiments/ — so evaluators-deprecated/ is in none', () => {
		expect(
			zones
				.flatMap((zone) => [zone.target, zone.from].flat())
				.filter(
					(glob) =>
						![
							...STUDY_LENSES_REGIONS,
							'languages',
							'evaluators',
							'embodiments',
						].some((region) => glob.startsWith(`./${PACKAGE}/${region}/`)),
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
