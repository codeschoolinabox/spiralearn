import { describe, expect, it } from 'vitest';

import toImportEdge from '../to-import-edge.mjs';

const ROOT = '/repo/src/lib/study-lenses';

describe('toImportEdge', () => {
	describe('zero', () => {
		it('a package specifier → null', () => {
			expect(
				toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, 'acorn', ROOT),
			).toBeNull();
		});

		it('an empty specifier → null', () => {
			expect(
				toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, '', ROOT),
			).toBeNull();
		});

		it('a node: specifier → null', () => {
			expect(
				toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, 'node:path', ROOT),
			).toBeNull();
		});
	});

	describe('one', () => {
		it('a sibling file → both paths inside the package', () => {
			expect(
				toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, './a.js', ROOT),
			).toEqual({
				importer: 'evaluators/minimal/index.ts',
				target: 'evaluators/minimal/a.js',
			});
		});
	});

	describe('many', () => {
		it('two folders up and across → the target under lib/', () => {
			expect(
				toImportEdge(
					`${ROOT}/evaluators/minimal/total/index.ts`,
					'../../../lib/utils/deep-freeze.js',
					ROOT,
				),
			).toEqual({
				importer: 'evaluators/minimal/total/index.ts',
				target: 'lib/utils/deep-freeze.js',
			});
		});

		it('across languages on the embodiments axis', () => {
			expect(
				toImportEdge(
					`${ROOT}/embodiments/lykn/lykn/index.ts`,
					'../../javascript/js/index.js',
					ROOT,
				),
			).toEqual({
				importer: 'embodiments/lykn/lykn/index.ts',
				target: 'embodiments/javascript/js/index.js',
			});
		});

		it('a type-only specifier is located like any other', () => {
			expect(
				toImportEdge(
					`${ROOT}/evaluators/minimal/ledger/index.ts`,
					'../total/running-total/types/running-total-filter.js',
					ROOT,
				),
			).toEqual({
				importer: 'evaluators/minimal/ledger/index.ts',
				target:
					'evaluators/minimal/total/running-total/types/running-total-filter.js',
			});
		});
	});

	describe('boundaries', () => {
		it('a ?query is dropped', () => {
			expect(
				toImportEdge(
					`${ROOT}/evaluators/minimal/total/index.ts`,
					'./notional-machine.md?raw',
					ROOT,
				),
			).toEqual({
				importer: 'evaluators/minimal/total/index.ts',
				target: 'evaluators/minimal/total/notional-machine.md',
			});
		});

		it('a directory specifier stays the directory', () => {
			expect(
				toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, './total', ROOT),
			).toEqual({
				importer: 'evaluators/minimal/index.ts',
				target: 'evaluators/minimal/total',
			});
		});

		it('a specifier that goes down and back up is normalized', () => {
			expect(
				toImportEdge(
					`${ROOT}/evaluators/minimal/index.ts`,
					'./total/../tally/index.js',
					ROOT,
				),
			).toEqual({
				importer: 'evaluators/minimal/index.ts',
				target: 'evaluators/minimal/tally/index.js',
			});
		});

		it('a target outside the package → null', () => {
			expect(
				toImportEdge(
					`${ROOT}/evaluators/minimal/index.ts`,
					'../../../utils/x.js',
					ROOT,
				),
			).toBeNull();
		});

		it("a target that is the package's parent directory → null", () => {
			expect(
				toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, '../../..', ROOT),
			).toBeNull();
		});

		it('a target whose folder name only begins with .. stays in the package', () => {
			expect(
				toImportEdge(
					`${ROOT}/evaluators/minimal/index.ts`,
					'../../..foo/x.js',
					ROOT,
				),
			).toEqual({
				importer: 'evaluators/minimal/index.ts',
				target: '..foo/x.js',
			});
		});

		it("a target that is the package's directory itself → null", () => {
			expect(
				toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, '../..', ROOT),
			).toBeNull();
		});

		it('an importer outside the package → null', () => {
			expect(
				toImportEdge(
					'/repo/src/lib/utils/x.ts',
					'../study-lenses/lib/utils/deep-freeze.js',
					ROOT,
				),
			).toBeNull();
		});

		it('an importer in a folder whose name only begins with the package → null', () => {
			expect(
				toImportEdge(
					'/repo/src/lib/study-lenses-extra/x.ts',
					'../study-lenses/lib/utils/deep-freeze.js',
					ROOT,
				),
			).toBeNull();
		});

		it('a file at the package top → a path with no folder', () => {
			expect(
				toImportEdge(
					`${ROOT}/evaluators/minimal/index.ts`,
					'../../README.md?raw',
					ROOT,
				),
			).toEqual({
				importer: 'evaluators/minimal/index.ts',
				target: 'README.md',
			});
		});
	});

	describe('interfaces', () => {
		it('the edge is frozen', () => {
			expect(
				Object.isFrozen(
					toImportEdge(`${ROOT}/evaluators/minimal/index.ts`, './a.js', ROOT),
				),
			).toBe(true);
		});
	});

	describe('exceptions', () => {
		it('a relative filename throws a TypeError', () => {
			expect(() =>
				toImportEdge('src/lib/study-lenses/evaluators/x.ts', './a.js', ROOT),
			).toThrow(TypeError);
		});

		it('the error names the filename parameter', () => {
			expect(() =>
				toImportEdge('src/lib/study-lenses/evaluators/x.ts', './a.js', ROOT),
			).toThrow('filename');
		});

		it('a relative packageRoot throws a TypeError', () => {
			expect(() =>
				toImportEdge(
					`${ROOT}/evaluators/x.ts`,
					'./a.js',
					'src/lib/study-lenses',
				),
			).toThrow(TypeError);
		});

		it('the error names the packageRoot parameter', () => {
			expect(() =>
				toImportEdge(
					`${ROOT}/evaluators/x.ts`,
					'./a.js',
					'src/lib/study-lenses',
				),
			).toThrow('packageRoot');
		});
	});
});
