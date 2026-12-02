import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
	STUDY_LENSES_LANGUAGE_FOLDER_SHARED,
	STUDY_LENSES_LIB_EXCEPTIONS,
	STUDY_LENSES_REGIONS,
	STUDY_LENSES_SHELF_EDGE_EXCEPTIONS,
} from '../../eslint.config.mjs';
import {
	isExceptedEdge,
	isListedEdge,
	relativeSpecifiers,
	violatedShelf,
} from '../study-lenses-shelves.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PACKAGE = 'src/lib/study-lenses/';
// Not a region and outside every zone: the deprecated tree is the human's to
// delete, and its imports are not the package's own.
const DEPRECATED = `${PACKAGE}evaluators-deprecated/`;
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const EXCEPTIONS = {
	'languages/js': { distilling: ['contracts', 'orchestrate'] },
};

describe('violatedShelf — reaches that go up or across', () => {
	it("allows a module's own shelf", () => {
		expect(
			violatedShelf(
				'lenses/writeme/index.tsx',
				'lenses/writeme/lib/code-lines.js',
			),
		).toBeNull();
	});

	it("allows an enclosing directory's shelf", () => {
		expect(
			violatedShelf(
				'languages/js/lenses/quiz/index.tsx',
				'languages/js/lib/questioning/quizzing/generate-quiz.js',
			),
		).toBeNull();
	});

	it("allows the package's lib/", () => {
		expect(
			violatedShelf('orchestrate/index.tsx', 'lib/utils/deep-freeze-except.js'),
		).toBeNull();
	});

	it("allows a sibling's public surface", () => {
		expect(
			violatedShelf(
				'orchestrate/index.tsx',
				'languages/js/embodiments/js/types.js',
			),
		).toBeNull();
	});

	it('allows one member of a shelf to take another', () => {
		expect(
			violatedShelf(
				'languages/js/lib/scoping/derive-scope-usage.ts',
				'languages/js/lib/distilling/types.js',
			),
		).toBeNull();
	});

	it("allows a test file its module's shelf", () => {
		expect(
			violatedShelf(
				'lenses/writeme/tests/code-lines.test.ts',
				'lenses/writeme/lib/code-lines.js',
			),
		).toBeNull();
	});

	it("allows a shelf member the package's lib/", () => {
		expect(
			violatedShelf(
				'languages/js/lib/scoping/derive-scope-usage.ts',
				'lib/utils/deep-freeze-except.js',
			),
		).toBeNull();
	});

	it('allows a directory whose name only begins with lib', () => {
		expect(
			violatedShelf('orchestrate/index.tsx', 'languages/js/library/x.js'),
		).toBeNull();
	});
});

describe('violatedShelf — reaches that go down', () => {
	it("reports a reach into a sibling region's lib/", () => {
		expect(
			violatedShelf(
				'orchestrate/derive-study.ts',
				'languages/js/lib/distilling/assemble-parse-facts.js',
			),
		).toBe('languages/js/lib');
	});

	it("reports a reach into a sibling's components/", () => {
		expect(
			violatedShelf(
				'lenses/parsons/index.tsx',
				'languages/scm/lenses/components/drawings/boxes/index.js',
			),
		).toBe('languages/scm/lenses/components');
	});

	it("reports a reach into a sibling kind's shelf inside one region", () => {
		expect(
			violatedShelf(
				'languages/js/lenses/quiz/index.tsx',
				'languages/js/evaluators/lib/execution-handle/types.js',
			),
		).toBe('languages/js/evaluators/lib');
	});

	it("reports a reach into a sibling module's own shelf", () => {
		expect(
			violatedShelf(
				'lenses/parsons/index.tsx',
				'lenses/writeme/lib/code-lines.js',
			),
		).toBe('lenses/writeme/lib');
	});

	it('reports a reach into a shelf nested inside a shelf', () => {
		expect(
			violatedShelf(
				'languages/scm/sandbox/dev-server.mjs',
				'languages/scm/lib/lib/lexing/scan.js',
			),
		).toBe('languages/scm/lib/lib');
	});

	it('reports a reach from a test file like any other importer', () => {
		expect(
			violatedShelf(
				'languages/js/lenses/quiz/tests/quiz.test.tsx',
				'languages/js/evaluators/lib/execution-handle/types.js',
			),
		).toBe('languages/js/evaluators/lib');
	});

	it('reports a sibling whose name only begins with the holder', () => {
		expect(
			violatedShelf(
				'lenses/writeme-extra/index.tsx',
				'lenses/writeme/lib/code-lines.js',
			),
		).toBe('lenses/writeme/lib');
	});

	it('reports the outermost shelf the importer cannot reach', () => {
		expect(
			violatedShelf(
				'orchestrate/derive-study.ts',
				'languages/js/lib/distilling/lib/order.js',
			),
		).toBe('languages/js/lib');
	});
});

describe('isExceptedEdge', () => {
	it('excepts a leaf to a region the exceptions name', () => {
		expect(
			isExceptedEdge(
				'orchestrate/derive-study.ts',
				'languages/js/lib/distilling/assemble-parse-facts.js',
				STUDY_LENSES_REGIONS,
				EXCEPTIONS,
			),
		).toBe(true);
	});

	it('reads the importer region of a nested importer', () => {
		expect(
			isExceptedEdge(
				'contracts/levels/types.ts',
				'languages/js/lib/distilling/types.js',
				STUDY_LENSES_REGIONS,
				EXCEPTIONS,
			),
		).toBe(true);
	});

	it('does not except a leaf to a region the exceptions do not name', () => {
		expect(
			isExceptedEdge(
				'lenses/parsons/index.tsx',
				'languages/js/lib/distilling/types.js',
				STUDY_LENSES_REGIONS,
				EXCEPTIONS,
			),
		).toBe(false);
	});

	it('does not except a leaf the exceptions do not list', () => {
		expect(
			isExceptedEdge(
				'orchestrate/derive-study.ts',
				'languages/js/lib/screening/types.js',
				STUDY_LENSES_REGIONS,
				EXCEPTIONS,
			),
		).toBe(false);
	});

	it("does not except a same-named leaf on a shelf below the region's own", () => {
		expect(
			isExceptedEdge(
				'orchestrate/derive-study.ts',
				'languages/js/evaluators/lib/distilling/types.js',
				STUDY_LENSES_REGIONS,
				EXCEPTIONS,
			),
		).toBe(false);
	});

	it("does not except a reach below the excepted leaf's own shelf", () => {
		expect(
			isExceptedEdge(
				'orchestrate/derive-study.ts',
				'languages/js/lib/distilling/lib/order.js',
				STUDY_LENSES_REGIONS,
				EXCEPTIONS,
			),
		).toBe(false);
	});
});

describe('isListedEdge', () => {
	const LISTED = {
		importer: 'languages/scm/embodiments/scm',
		target: 'languages/scm/lib/lib/lexing/scan.js',
	};

	it('lists the exact edge', () => {
		expect(
			isListedEdge(
				'languages/scm/embodiments/scm/index.ts',
				'languages/scm/lib/lib/lexing/scan.js',
				LISTED,
			),
		).toBe(true);
	});

	it("lists the edge from the module's tests", () => {
		expect(
			isListedEdge(
				'languages/scm/embodiments/scm/tests/index.test.ts',
				'languages/scm/lib/lib/lexing/scan.js',
				LISTED,
			),
		).toBe(true);
	});

	it('does not list a directory whose name only begins with the listed one', () => {
		expect(
			isListedEdge(
				'languages/scm/embodiments/scm-x/index.ts',
				'languages/scm/lib/lib/lexing/scan.js',
				LISTED,
			),
		).toBe(false);
	});

	it('does not list another file beside the listed target', () => {
		expect(
			isListedEdge(
				'languages/scm/embodiments/scm/index.ts',
				'languages/scm/lib/lib/lexing/types.js',
				LISTED,
			),
		).toBe(false);
	});
});

describe('relativeSpecifiers', () => {
	it('reads a static import', () => {
		expect(relativeSpecifiers("import a from './a.js';")).toEqual(['./a.js']);
	});

	it('reads a type-only re-export', () => {
		expect(
			relativeSpecifiers("export type { A } from '../lib/a/types.js';"),
		).toEqual(['../lib/a/types.js']);
	});

	it('reads a dynamic import', () => {
		expect(relativeSpecifiers("const a = await import('./a.js');")).toEqual([
			'./a.js',
		]);
	});

	it('skips a package specifier', () => {
		expect(relativeSpecifiers("import { parse } from 'acorn';")).toEqual([]);
	});

	it('skips a string that only looks like a path', () => {
		expect(
			relativeSpecifiers("const route = '../lib/lib/lexing/scan.js';"),
		).toEqual([]);
	});

	it('reads a require call', () => {
		expect(relativeSpecifiers("const a = require('./a.js');")).toEqual([
			'./a.js',
		]);
	});

	it('skips a require of a computed path', () => {
		expect(relativeSpecifiers('const a = require(where);')).toEqual([]);
	});

	it('reads every specifier of a file, in source order', () => {
		expect(
			relativeSpecifiers(
				"import a from './a.js';\nimport b from './b.js';\nexport type { C } from '../lib/c.js';",
			),
		).toEqual(['./a.js', './b.js', '../lib/c.js']);
	});
});

describe("the package's tree", () => {
	const files = execFileSync('git', ['ls-files', PACKAGE], {
		cwd: ROOT,
		encoding: 'utf8',
	})
		.split('\n')
		.filter((file) => file !== '' && !file.startsWith(DEPRECATED))
		.filter((file) => existsSync(path.join(ROOT, file)))
		.map((file) => file.slice(PACKAGE.length));
	const edges = files
		.filter((file) => CODE.test(file))
		.flatMap((importer) =>
			relativeSpecifiers(
				readFileSync(path.join(ROOT, PACKAGE, importer), 'utf8'),
			).map((specifier) => ({
				importer,
				target: path.posix.join(path.posix.dirname(importer), specifier),
			})),
		)
		.filter(({ target }) => !target.startsWith('../'));
	const shelves = new Set(
		files.flatMap((file) =>
			path.posix
				.dirname(file)
				.split('/')
				.flatMap((segment, index, segments) =>
					segment === 'lib' || segment === 'components'
						? [segments.slice(0, index + 1).join('/')]
						: [],
				),
		),
	);
	const reachesDown = (edge) =>
		violatedShelf(edge.importer, edge.target) !== null;

	it('lists more than 500 of its files', () => {
		expect(files.length).toBeGreaterThan(500);
	});

	it('reads more than 1000 relative imports inside the package', () => {
		expect(edges.length).toBeGreaterThan(1000);
	});

	it('finds at least ten shelves', () => {
		expect(shelves.size).toBeGreaterThanOrEqual(10);
	});

	it("reaches down into no sibling's shelf, the dated exceptions aside", () => {
		expect(
			edges
				.filter(reachesDown)
				.filter(
					(edge) =>
						!isExceptedEdge(
							edge.importer,
							edge.target,
							STUDY_LENSES_REGIONS,
							STUDY_LENSES_LIB_EXCEPTIONS,
						),
				)
				.filter(
					(edge) =>
						!STUDY_LENSES_SHELF_EDGE_EXCEPTIONS.some((listed) =>
							isListedEdge(edge.importer, edge.target, listed),
						),
				)
				.map((edge) => `${edge.importer} → ${edge.target}`),
		).toEqual([]);
	});

	it('uses every shelf edge it lists', () => {
		expect(
			STUDY_LENSES_SHELF_EDGE_EXCEPTIONS.filter(
				(listed) =>
					!edges
						.filter(reachesDown)
						.some((edge) => isListedEdge(edge.importer, edge.target, listed)),
			).map((listed) => `${listed.importer} → ${listed.target}`),
		).toEqual([]);
	});

	it('uses every dated exception it lists', () => {
		expect(
			Object.entries(STUDY_LENSES_LIB_EXCEPTIONS).flatMap(([region, leaves]) =>
				Object.entries(leaves).flatMap(([leaf, permitted]) =>
					permitted
						.filter(
							(consumer) =>
								!edges.filter(reachesDown).some((edge) =>
									isExceptedEdge(
										edge.importer,
										edge.target,
										STUDY_LENSES_REGIONS,
										{
											[region]: { [leaf]: [consumer] },
										},
									),
								),
						)
						.map((consumer) => `${region}/lib/${leaf} for ${consumer}`),
				),
			),
		).toEqual([]);
	});

	it('holds no .tsx or .jsx file inside a lib/', () => {
		expect(
			files.filter(
				(file) => /(^|\/)lib\//.test(file) && /\.(tsx|jsx)$/.test(file),
			),
		).toEqual([]);
	});

	it('gives every component with a React view a plain TypeScript core', () => {
		const components = new Set(
			files.flatMap((file) => {
				const match = /^(.*?(?:^|\/)components\/[^/]+)\//.exec(file);
				return match ? [match[1]] : [];
			}),
		);
		expect(
			[...components].filter((component) => {
				const inside = files.filter((file) => file.startsWith(`${component}/`));
				return (
					inside.some((file) => /\.(tsx|jsx)$/.test(file)) &&
					!inside.some(
						(file) => /\.ts$/.test(file) && !/\.(test|d)\.ts$/.test(file),
					)
				);
			}),
		).toEqual([]);
	});

	it.each(['languages', 'evaluators', 'embodiments'])(
		'holds no shelf on the axis %s/',
		(axis) => {
			expect(
				files.filter((file) =>
					new RegExp(`^${axis}/(lib|components)/`).test(file),
				),
			).toEqual([]);
		},
	);

	// A directory no list names is in none of the pair zones: a notation made
	// without its entry would import any other notation unrefused. On the axis
	// evaluators/ a region is a language's directory.
	it('lists every directory of the axis evaluators/ as a region', () => {
		expect(
			[
				...new Set(
					files
						.filter((file) => file.startsWith('evaluators/'))
						.map((file) => file.split('/').slice(0, 2).join('/'))
						.filter((member) => member.split('/')[1] !== 'README.md'),
				),
			].filter((member) => !STUDY_LENSES_REGIONS.includes(member)),
		).toEqual([]);
	});

	// On the axis embodiments/ a region is a module's directory inside its
	// language's folder; the folder's own shared directories are no region, and
	// its files are not a module's.
	it('lists every module directory of the axis embodiments/ as a region', () => {
		expect(
			[
				...new Set(
					files
						.filter((file) => file.startsWith('embodiments/'))
						.map((file) => file.split('/'))
						.filter((segments) => segments.length > 3)
						.filter(
							(segments) =>
								!STUDY_LENSES_LANGUAGE_FOLDER_SHARED.includes(segments[2]),
						)
						.map((segments) => segments.slice(0, 3).join('/')),
				),
			].filter((member) => !STUDY_LENSES_REGIONS.includes(member)),
		).toEqual([]);
	});
});
