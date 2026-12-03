import { RuleTester } from '@typescript-eslint/rule-tester';
import { afterAll, describe, it } from 'vitest';

import rule from '../index.mjs';

// vitest.config has globals off, so RuleTester's default global hooks aren't
// present — wire vitest's in so cases register as real tests.
RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

// The rule reads no file: a case's filename need not exist, and the package
// root is any absolute directory.
const ROOT = '/repo/src/lib/study-lenses';
const OPTIONS = [
	{
		packageRoot: ROOT,
		regions: ['contracts', 'lenses', 'languages/js', 'orchestrate'],
		libExceptions: { 'languages/js': { distilling: ['orchestrate'] } },
		listedEdges: [],
	},
];
const EVALUATOR = `${ROOT}/evaluators/javascript/index.ts`;
const SHELF = {
	messageId: 'shelf',
	data: {
		importer: 'evaluators/javascript/index.ts',
		shelf: 'evaluators/minimal/lib',
	},
} as const;

const ruleTester = new RuleTester();

ruleTester.run('study-lenses-axes', rule as never, {
	valid: [
		{
			code: "import total from '../minimal/total/index.js';\nexport default total;",
			filename: EVALUATOR,
			options: OPTIONS,
		},
		{
			code: "import js from '../../javascript/js/index.js';\nexport default js;",
			filename: `${ROOT}/embodiments/lykn/lykn/index.ts`,
			options: OPTIONS,
		},
		{
			code: "import { parse } from 'acorn';\nexport default parse;",
			filename: EVALUATOR,
			options: OPTIONS,
		},
		{
			code: 'export const load = (where: string) => import(where);',
			filename: EVALUATOR,
			options: OPTIONS,
		},
		{
			code: "import x from '../study-lenses/lenses/parsons/lib/best-lise.js';\nexport default x;",
			filename: '/repo/src/lib/utils/x.ts',
			options: OPTIONS,
		},
		{
			code: "import facts from '../languages/js/lib/distilling/assemble-parse-facts.js';\nexport default facts;",
			filename: `${ROOT}/orchestrate/derive-study.ts`,
			options: OPTIONS,
		},
		{
			code: "import x from '../minimal/lib/x.js';\nexport default x;",
			filename: EVALUATOR,
			options: [
				{
					...OPTIONS[0],
					listedEdges: [
						{
							importer: 'evaluators/javascript',
							target: 'evaluators/minimal/lib/x.js',
						},
					],
				},
			],
		},
		{
			code: "import x from '../minimal/lib/x.js';\nexport default x;",
			filename: 'nowhere/x.ts',
			options: OPTIONS,
		},
		{
			code: 'export const load = () => import(`../minimal/lib/x.js`);',
			filename: EVALUATOR,
			options: OPTIONS,
		},
		{
			code: "const x = load('../minimal/lib/x.js');\nexport default x;",
			filename: EVALUATOR,
			options: OPTIONS,
		},
		{
			code: "const x = loader.require('../minimal/lib/x.js');\nexport default x;",
			filename: EVALUATOR,
			options: OPTIONS,
		},
	],
	invalid: [
		{
			code: "import x from '../minimal/lib/x.js';\nexport default x;",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "import type X from '../minimal/lib/x.js';\nexport type { X };",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "export { default } from '../minimal/lib/x.js';",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "export type { default } from '../minimal/lib/x.js';",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "export * from '../minimal/lib/x.js';",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "export const load = () => import('../minimal/lib/x.js');",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "export type X = import('../minimal/lib/x.js').X;",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "import X = require('../minimal/lib/x.js');\nexport default X;",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "const x = require('../minimal/lib/x.js');\nexport default x;",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF],
		},
		{
			code: "import lens from '../../../lenses/minimal/index.js';\nexport default lens;",
			filename: `${ROOT}/evaluators/minimal/total/index.ts`,
			options: OPTIONS,
			errors: [
				{
					messageId: 'axis',
					data: { importerRoot: 'evaluators', targetRoot: 'lenses/' },
				},
			],
		},
		{
			code: "import readme from '../../../README.md?raw';\nexport default readme;",
			filename: `${ROOT}/evaluators/minimal/total/index.ts`,
			options: OPTIONS,
			errors: [
				{
					messageId: 'axis',
					data: { importerRoot: 'evaluators', targetRoot: "the package's top" },
				},
			],
		},
		{
			name: 'reports on the specifier literal itself',
			code: "import x from '../minimal/lib/x.js';\nexport default x;",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [{ ...SHELF, line: 1, column: 15, endLine: 1, endColumn: 36 }],
		},
		{
			code: "import a from '../minimal/lib/a.js';\nimport b from '../minimal/lib/b.js';\nexport default [a, b];",
			filename: EVALUATOR,
			options: OPTIONS,
			errors: [SHELF, SHELF],
		},
	],
});

new RuleTester({
	languageOptions: { parserOptions: { tsconfigRootDir: '/repo' } },
}).run('study-lenses-axes, a relative filename', rule as never, {
	valid: [],
	invalid: [
		{
			name: 'resolves a relative filename against context.cwd',
			code: "import x from '../minimal/lib/x.js';\nexport default x;",
			filename: 'src/lib/study-lenses/evaluators/javascript/index.ts',
			options: OPTIONS,
			errors: [SHELF],
		},
	],
});
