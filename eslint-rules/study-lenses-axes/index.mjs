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

import path from 'node:path';

import judgeImport from './judge-import.mjs';
import toImportEdge from './to-import-edge.mjs';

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
	create(context) {
		const { packageRoot, regions, libExceptions, listedEdges } =
			/** @type {RuleOptions} */ (context.options[0]);
		const exceptions = { regions, libExceptions, listedEdges };
		const filename = path.resolve(context.cwd, context.filename);

		/** @param {unknown} node A node that may be a string literal specifier. */
		function check(node) {
			const literal =
				/** @type {{ type?: string, value?: unknown } | null | undefined} */ (
					node
				);
			if (literal?.type !== 'Literal' || typeof literal.value !== 'string') {
				return;
			}
			const edge = toImportEdge(filename, literal.value, packageRoot);
			if (edge === null) return;
			const verdict = judgeImport(edge, exceptions);
			if (verdict.allowed) return;
			const reportNode = /** @type {import('estree').Node} */ (node);
			if (verdict.reason === 'shelf') {
				context.report({
					node: reportNode,
					messageId: 'shelf',
					data: { importer: edge.importer, shelf: verdict.shelf },
				});
				return;
			}
			context.report({
				node: reportNode,
				messageId: 'axis',
				data: {
					importerRoot: verdict.importerRoot,
					targetRoot:
						verdict.targetRoot === ''
							? "the package's top"
							: `${verdict.targetRoot}/`,
				},
			});
		}

		return {
			/** @param {{ source?: unknown }} node */
			ImportDeclaration: (node) => check(node.source),
			/** @param {{ source?: unknown }} node */
			ExportNamedDeclaration: (node) => check(node.source),
			/** @param {{ source?: unknown }} node */
			ExportAllDeclaration: (node) => check(node.source),
			/** @param {{ source?: unknown }} node */
			ImportExpression: (node) => check(node.source),
			/** @param {{ source?: unknown }} node */
			TSImportType: (node) => check(node.source),
			/** @param {{ expression?: unknown }} node */
			TSExternalModuleReference: (node) => check(node.expression),
			/** @param {{ callee?: { type?: string, name?: string }, arguments?: unknown[] }} node */
			CallExpression(node) {
				if (node.callee?.type !== 'Identifier') return;
				if (node.callee.name !== 'require') return;
				check(node.arguments?.[0]);
			},
		};
	},
};

export default STUDY_LENSES_AXES;
