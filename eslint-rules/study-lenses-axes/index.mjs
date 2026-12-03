/**
 * study-lenses-axes — the ESLint rule that holds the study-lenses package's
 * import boundary by folder shape (README.md). It reads each import a linted
 * file writes, locates it as an edge between two package paths, judges the
 * edge, and reports a refusal at the specifier.
 *
 * Rules:
 * - One option object, required, its schema strict (no other key):
 *   `packageRoot` (an absolute path), `regions` (strings), `libExceptions`
 *   (an object of objects of string arrays), `listedEdges` (objects with
 *   `importer` and `target`). The rule reads no file and resolves nothing.
 * - The importing file is `context.filename` resolved against `context.cwd`.
 * - Every form that names a module by a string literal is read, a type-only
 *   one included: `import … from`, `import type … from`, `export … from`,
 *   `export type … from`, `export * from`, `import('…')`, the type
 *   `import('…').T`, `import x = require('…')`, and `require('…')`. A
 *   specifier that is not a string literal (`import(where)`) is not read.
 * - An edge `toImportEdge` gives no edge for is not judged; an edge
 *   `judgeImport` allows is not reported.
 * - A refusal is reported once, on the specifier's string literal, with
 *   `messageId` `shelf` — data `importer` and `shelf`, the edge's importer and
 *   the verdict's shelf — or `axis` — data `importerRoot`, and `targetRoot`
 *   written as `<root>/`, or `the package's top` for the root `''` — each
 *   message saying what the rule allows instead.
 * - Not fixable, and no suggestions: where a file belongs, or a piece should
 *   move, is a design decision.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 *
 * @typedef {import('./types.mjs').RuleOptions} RuleOptions
 */

/** @type {import('eslint').Rule.RuleModule} */
const STUDY_LENSES_AXES = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'hold the study-lenses import boundary by folder shape: shelves private, the evaluators/ and embodiments/ axes refused everything their rules do not allow',
		},
		schema: [
			{
				type: 'object',
				properties: {
					packageRoot: { type: 'string' },
					regions: { type: 'array', items: { type: 'string' } },
					libExceptions: {
						type: 'object',
						additionalProperties: {
							type: 'object',
							additionalProperties: {
								type: 'array',
								items: { type: 'string' },
							},
						},
					},
					listedEdges: {
						type: 'array',
						items: {
							type: 'object',
							properties: {
								importer: { type: 'string' },
								target: { type: 'string' },
							},
							required: ['importer', 'target'],
							additionalProperties: false,
						},
					},
				},
				required: ['packageRoot', 'regions', 'libExceptions', 'listedEdges'],
				additionalProperties: false,
			},
		],
		messages: {
			shelf:
				"{{importer}} reaches down into {{shelf}}/, a shelf private to the directory that holds it. Import that directory's public surface (its index.ts, its types.ts or a file of its types/), or move what both need to a shelf both reach (up-or-across).",
			axis: 'A file on {{importerRoot}}/ never imports from {{targetRoot}}: evaluators/ imports only evaluators/, contracts/ and lib/; embodiments/ also embodiments/; languages/ imports neither.',
		},
	},
	create(_context) {
		throw new Error('studyLensesAxes: not implemented');
	},
};

export default STUDY_LENSES_AXES;
