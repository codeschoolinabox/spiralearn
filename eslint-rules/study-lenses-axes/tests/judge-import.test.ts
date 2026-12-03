import { describe, expect, it } from 'vitest';

import judgeImport from '../judge-import.mjs';

// The live exception shape, shared by every row so a row shows only its edge:
// a dated exception and a listed edge, as eslint.config.mjs keeps them.
const EXCEPTIONS = {
	regions: [
		'contracts',
		'lenses',
		'languages/js',
		'languages/scm',
		'orchestrate',
	],
	libExceptions: { 'languages/js': { distilling: ['orchestrate'] } },
	listedEdges: [
		{
			importer: 'languages/scm/embodiments/scm',
			target: 'languages/scm/lib/lib/lexing/scan.js',
		},
	],
};

describe('judgeImport', () => {
	describe('out of scope', () => {
		it('an importer on evaluators-deprecated is allowed', () => {
			expect(
				judgeImport(
					{
						importer: 'evaluators-deprecated/danger/index.ts',
						target: 'lenses/minimal/lib/x.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});

		it('a target on evaluators-deprecated is allowed', () => {
			expect(
				judgeImport(
					{
						importer: 'evaluators/minimal/total/index.ts',
						target: 'evaluators-deprecated/danger/index.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});

		it('an importer on orchestrate-deprecated is allowed', () => {
			expect(
				judgeImport(
					{
						importer: 'orchestrate-deprecated/rail/index.tsx',
						target: 'lenses/parsons/lib/best-lise.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});

		it('a target on orchestrate-deprecated from an axis is allowed', () => {
			expect(
				judgeImport(
					{
						importer: 'embodiments/minimal/bare/build.ts',
						target: 'orchestrate-deprecated/derive-study.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});

		it("a directory specifier naming a deprecated tree's folder is allowed", () => {
			expect(
				judgeImport(
					{
						importer: 'evaluators/minimal/total/index.ts',
						target: 'evaluators-deprecated',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});

		it('a root that only begins with deprecated is in scope', () => {
			expect(
				judgeImport(
					{
						importer: 'evaluators/minimal/total/index.ts',
						target: 'deprecated-x/index.js',
					},
					EXCEPTIONS,
				),
			).toEqual({
				allowed: false,
				reason: 'axis',
				importerRoot: 'evaluators',
				targetRoot: 'deprecated-x',
			});
		});
	});

	describe('one evaluator, its own language', () => {
		it('a sibling evaluator of one language is allowed', () => {
			expect(
				judgeImport(
					{
						importer: 'evaluators/minimal/ledger/index.ts',
						target: 'evaluators/minimal/total/index.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});
	});

	describe('allowed on the axes', () => {
		it.each([
			['evaluators/javascript/index.ts', 'evaluators/minimal/total/index.js'],
			[
				'evaluators/javascript/index.ts',
				'evaluators/minimal/total/running-total/index.js',
			],
			[
				'evaluators/javascript/index.ts',
				'evaluators/minimal/types/minimal-program.js',
			],
			['evaluators/minimal/total/index.ts', 'evaluators/minimal/lib/sum.js'],
			['evaluators/minimal/total/index.ts', 'contracts/evaluators/types.js'],
			['evaluators/minimal/total/index.ts', 'lib/utils/deep-freeze.js'],
			['evaluators/minimal/total/index.ts', 'lib'],
			[
				'embodiments/minimal/bare/build.ts',
				'embodiments/minimal/catalogs/en.js',
			],
			['embodiments/lykn/lykn/index.ts', 'embodiments/javascript/js/index.js'],
			[
				'embodiments/lykn/lykn/index.ts',
				'embodiments/javascript/tokenizer/index.js',
			],
			[
				'embodiments/minimal/bare/build.ts',
				'embodiments/python/catalogs/en.js',
			],
			[
				'embodiments/minimal/catalogs/en.ts',
				'embodiments/minimal/bare/index.js',
			],
			[
				'embodiments/lykn/lykn/index.ts',
				'evaluators/javascript/types/program.js',
			],
			['embodiments/minimal/bare/build.ts', 'evaluators/minimal/index.js'],
			['embodiments/minimal/bare/build.ts', 'contracts/embodiments/types.js'],
			[
				'embodiments/minimal/bare/build.ts',
				'lib/embodiment-brand/freeze-and-brand.js',
			],
		])('%s → %s is allowed', (importer, target) => {
			expect(judgeImport({ importer, target }, EXCEPTIONS)).toEqual({
				allowed: true,
			});
		});
	});

	describe('refused for a shelf', () => {
		it.each([
			[
				'evaluators/javascript/index.ts',
				'evaluators/minimal/lib/sum.js',
				'evaluators/minimal/lib',
			],
			[
				'evaluators/minimal/tally/index.ts',
				'evaluators/minimal/total/lib/sum.js',
				'evaluators/minimal/total/lib',
			],
			[
				'embodiments/lykn/lykn/index.ts',
				'embodiments/javascript/js/lib/tokenize.js',
				'embodiments/javascript/js/lib',
			],
			[
				'embodiments/minimal/bare/build.ts',
				'evaluators/minimal/total/components/view/index.js',
				'evaluators/minimal/total/components',
			],
			[
				'orchestrate/derive-study.ts',
				'languages/js/lib/scoping/types.js',
				'languages/js/lib',
			],
			[
				'lenses/quiz/index.tsx',
				'lenses/parsons/lib/best-lise.js',
				'lenses/parsons/lib',
			],
			[
				'languages/js/lenses/quiz/index.tsx',
				'languages/js/evaluators/lib/execution-handle/types.js',
				'languages/js/evaluators/lib',
			],
			[
				'evaluators/javascript/index.ts',
				'evaluators/minimal/lib',
				'evaluators/minimal/lib',
			],
			[
				'embodiments/lykn/lykn/index.ts',
				'embodiments/javascript/js/components',
				'embodiments/javascript/js/components',
			],
		])('%s → %s is refused at %s', (importer, target, shelf) => {
			expect(judgeImport({ importer, target }, EXCEPTIONS)).toEqual({
				allowed: false,
				reason: 'shelf',
				shelf,
			});
		});
	});

	describe('shelves reached up', () => {
		it.each([
			['lenses/quiz/index.tsx', 'lenses/lib/js-keywords.js'],
			[
				'evaluators/minimal/total/running-total/index.ts',
				'evaluators/minimal/total/lib/sum.js',
			],
			['orchestrate/derive-study.ts', 'lib/utils/deep-freeze.js'],
		])('%s → %s is allowed', (importer, target) => {
			expect(judgeImport({ importer, target }, EXCEPTIONS)).toEqual({
				allowed: true,
			});
		});
	});

	describe('the exceptions', () => {
		it('a dated exception lets its region through', () => {
			expect(
				judgeImport(
					{
						importer: 'orchestrate/derive-study.ts',
						target: 'languages/js/lib/distilling/assemble-parse-facts.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});

		it('a dated exception does not let another region through', () => {
			expect(
				judgeImport(
					{
						importer: 'lenses/parsons/index.tsx',
						target: 'languages/js/lib/distilling/assemble-parse-facts.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: false, reason: 'shelf', shelf: 'languages/js/lib' });
		});

		it('a directory specifier naming a shelf inside an excepted leaf is refused', () => {
			expect(
				judgeImport(
					{
						importer: 'orchestrate/derive-study.ts',
						target: 'languages/js/lib/distilling/lib',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: false, reason: 'shelf', shelf: 'languages/js/lib' });
		});

		it('a listed edge lets its one file through', () => {
			expect(
				judgeImport(
					{
						importer: 'languages/scm/embodiments/scm/index.ts',
						target: 'languages/scm/lib/lib/lexing/scan.js',
					},
					EXCEPTIONS,
				),
			).toEqual({ allowed: true });
		});

		it('any one of several listed edges lets its file through', () => {
			expect(
				judgeImport(
					{
						importer: 'languages/scm/embodiments/scm/index.ts',
						target: 'languages/scm/lib/lib/lexing/scan.js',
					},
					{
						...EXCEPTIONS,
						listedEdges: [
							{
								importer: 'languages/other/embodiments/other',
								target: 'languages/other/lib/x.js',
							},
							...EXCEPTIONS.listedEdges,
						],
					},
				),
			).toEqual({ allowed: true });
		});

		it('a listed edge does not let the file beside it through', () => {
			expect(
				judgeImport(
					{
						importer: 'languages/scm/embodiments/scm/index.ts',
						target: 'languages/scm/lib/lib/lexing/types.js',
					},
					EXCEPTIONS,
				),
			).toEqual({
				allowed: false,
				reason: 'shelf',
				shelf: 'languages/scm/lib/lib',
			});
		});
	});

	describe('refused for an axis', () => {
		it.each([
			[
				'evaluators/minimal/total/index.ts',
				'embodiments/minimal/minimal/index.js',
				'evaluators',
				'embodiments',
			],
			[
				'evaluators/minimal/total/index.ts',
				'lenses/minimal/index.js',
				'evaluators',
				'lenses',
			],
			[
				'evaluators/minimal/total/index.ts',
				'orchestrate/derive-study.js',
				'evaluators',
				'orchestrate',
			],
			[
				'evaluators/minimal/total/index.ts',
				'components/create-react-mount/index.js',
				'evaluators',
				'components',
			],
			[
				'evaluators/minimal/total/index.ts',
				'languages/js/embodiments/js/index.js',
				'evaluators',
				'languages',
			],
			[
				'embodiments/minimal/bare/build.ts',
				'components',
				'embodiments',
				'components',
			],
			['evaluators/minimal/total/index.ts', 'README.md', 'evaluators', ''],
			['embodiments/minimal/bare/build.ts', 'README.md', 'embodiments', ''],
			[
				'evaluators/minimal/total/index.ts',
				'evaluators-extra/x.js',
				'evaluators',
				'evaluators-extra',
			],
			[
				'evaluators/minimal/total/index.ts',
				'lenses/old-deprecated',
				'evaluators',
				'lenses',
			],
			[
				'embodiments/minimal/bare/build.ts',
				'lenses/minimal/index.js',
				'embodiments',
				'lenses',
			],
			[
				'embodiments/minimal/bare/build.ts',
				'orchestrate/derive-study.js',
				'embodiments',
				'orchestrate',
			],
			[
				'embodiments/minimal/bare/build.ts',
				'components/create-react-mount/index.js',
				'embodiments',
				'components',
			],
			[
				'embodiments/minimal/bare/build.ts',
				'languages/scm/embodiments/scm/index.js',
				'embodiments',
				'languages',
			],
			[
				'languages/js/lenses/quiz/index.tsx',
				'evaluators/minimal/total/index.js',
				'languages',
				'evaluators',
			],
			[
				'languages/scm/embodiments/scm/index.ts',
				'embodiments/minimal/bare/index.js',
				'languages',
				'embodiments',
			],
		])(
			'%s → %s is refused, %s to %s',
			(importer, target, importerRoot, targetRoot) => {
				expect(judgeImport({ importer, target }, EXCEPTIONS)).toEqual({
					allowed: false,
					reason: 'axis',
					importerRoot,
					targetRoot,
				});
			},
		);
	});

	describe('no verdict off the axes', () => {
		it.each([
			[
				'lenses/minimal/index.ts',
				'evaluators/minimal/total/running-total/index.js',
			],
			['lenses/minimal/index.ts', 'embodiments/minimal/minimal/index.js'],
			['orchestrate/derive-study.ts', 'embodiments/minimal/minimal/index.js'],
			['contracts/levels/types.ts', 'evaluators/minimal/total/index.js'],
			[
				'languages/js/evaluators/intercept/enrich-event.ts',
				'languages/js/embodiments/js/types.js',
			],
			['evaluators-extra/x.ts', 'lenses/minimal/index.js'],
		])('%s → %s is allowed', (importer, target) => {
			expect(judgeImport({ importer, target }, EXCEPTIONS)).toEqual({
				allowed: true,
			});
		});
	});

	describe('order', () => {
		it('a shelf refusal comes before an axis refusal', () => {
			expect(
				judgeImport(
					{
						importer: 'evaluators/minimal/total/index.ts',
						target: 'lenses/parsons/lib/best-lise.js',
					},
					EXCEPTIONS,
				),
			).toEqual({
				allowed: false,
				reason: 'shelf',
				shelf: 'lenses/parsons/lib',
			});
		});
	});

	describe('interfaces', () => {
		it('the verdict is frozen', () => {
			expect(
				Object.isFrozen(
					judgeImport(
						{
							importer: 'evaluators/minimal/total/index.ts',
							target: 'lenses/minimal/index.js',
						},
						EXCEPTIONS,
					),
				),
			).toBe(true);
		});
	});
});
