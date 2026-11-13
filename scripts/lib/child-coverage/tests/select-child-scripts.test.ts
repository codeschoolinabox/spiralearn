import { describe, expect, it, vi } from 'vitest';
import selectChildScripts from '../select-child-scripts.mjs';

// A child's script entries as node wrote them (node v24.21.0, the spike's
// coverage-50263-…json): its entry file, and the first function of one of
// node's own scripts.
const ENTRY = {
	scriptId: '88',
	url: 'file:///private/tmp/claude-501/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula/8c903b4c-06e0-416f-bbb7-7f726b3cbc3a/scratchpad/spike/child-cov/e.mjs',
	functions: [
		{
			functionName: '',
			ranges: [{ startOffset: 0, endOffset: 170, count: 1 }],
			isBlockCoverage: true,
		},
		{
			functionName: 'f',
			ranges: [
				{ startOffset: 7, endOffset: 79, count: 1 },
				{ startOffset: 36, endOffset: 59, count: 0 },
			],
			isBlockCoverage: true,
		},
	],
};
const ENTRY_PATH =
	'/private/tmp/claude-501/-Users-master-Documents-0-teach-code-0-spiralearn-0-curriculum-committee-0-curricula/8c903b4c-06e0-416f-bbb7-7f726b3cbc3a/scratchpad/spike/child-cov/e.mjs';
const NODE_OWN = {
	scriptId: '3',
	url: 'node:internal/per_context/primordials',
	functions: [
		{
			functionName: '',
			ranges: [{ startOffset: 16148, endOffset: 16601, count: 1 }],
			isBlockCoverage: false,
		},
	],
};

function script(url: string, scriptId = '1') {
	return { scriptId, url, functions: [] };
}

function always() {
	return true;
}

function never() {
	return false;
}

describe('selectChildScripts', () => {
	describe('zero', () => {
		it('no dumps → []', () => {
			expect(selectChildScripts([], always)).toEqual([]);
		});

		it('a dump with no scripts → []', () => {
			expect(selectChildScripts([{ result: [] }], always)).toEqual([]);
		});

		it('only node’s own scripts → []', () => {
			expect(selectChildScripts([{ result: [NODE_OWN] }], always)).toEqual([]);
		});

		it('a file the run refuses → []', () => {
			expect(selectChildScripts([{ result: [ENTRY] }], never)).toEqual([]);
		});
	});

	describe('one', () => {
		it('a child’s dump, as node wrote it → its entry file only', () => {
			expect(
				selectChildScripts([{ result: [NODE_OWN, ENTRY] }], always),
			).toEqual([ENTRY]);
		});

		it('isIncluded is asked with the file’s path, not its URL', () => {
			const isIncluded = vi.fn(always);
			selectChildScripts([{ result: [ENTRY] }], isIncluded);
			expect(isIncluded).toHaveBeenCalledWith(ENTRY_PATH);
		});
	});

	describe('many', () => {
		it('the same file in two dumps → kept twice, once per child', () => {
			expect(
				selectChildScripts([{ result: [ENTRY] }, { result: [ENTRY] }], always),
			).toEqual([ENTRY, ENTRY]);
		});

		it('dumps in the order given, each in its own order', () => {
			const a = script('file:///r/a.mjs', '1');
			const b = script('file:///r/b.mjs', '2');
			const c = script('file:///r/c.mjs', '3');
			expect(
				selectChildScripts([{ result: [b, a] }, { result: [c] }], always),
			).toEqual([b, a, c]);
		});

		it('isIncluded decides per file', () => {
			const a = script('file:///r/a.mjs');
			const b = script('file:///r/b.mjs');
			expect(
				selectChildScripts([{ result: [a, b] }], (path) => path === '/r/b.mjs'),
			).toEqual([b]);
		});
	});

	describe('boundaries', () => {
		it.each([
			['an empty url', ''],
			['a node: url', 'node:fs'],
			['an http url', 'http://localhost/a.mjs'],
			['a file url with a host', 'file://host/r/a.mjs'],
			['a file url naming localhost', 'file://localhost/r/a.mjs'],
			['a file url with an encoded slash', 'file:///r/a%2Fb.mjs'],
			['a file url with a malformed escape', 'file:///r/%E9.mjs'],
			['a file url that is a lone %', 'file:///%'],
			['a dependency’s file', 'file:///r/node_modules/dep/index.js'],
			[
				'a nested dependency’s file',
				'file:///r/node_modules/a/node_modules/b/c.js',
			],
		])('%s → dropped', (_label, url) => {
			expect(selectChildScripts([{ result: [script(url)] }], always)).toEqual(
				[],
			);
		});

		it('a file whose name only contains node_modules → kept', () => {
			const entry = script('file:///r/not-node_modules.mjs');
			expect(selectChildScripts([{ result: [entry] }], always)).toEqual([
				entry,
			]);
		});

		it('a percent-encoded path → asked decoded', () => {
			const isIncluded = vi.fn(always);
			selectChildScripts(
				[{ result: [script('file:///r/a%20b.mjs')] }],
				isIncluded,
			);
			expect(isIncluded).toHaveBeenCalledWith('/r/a b.mjs');
		});

		it.each([
			['node’s own script', NODE_OWN.url],
			['a dependency’s file', 'file:///r/node_modules/dep/index.js'],
			['a file url with a host', 'file://host/r/a.mjs'],
			['a file url naming localhost', 'file://localhost/r/a.mjs'],
			['a file url with an encoded slash', 'file:///r/a%2Fb.mjs'],
			['a file url with a malformed escape', 'file:///r/%E9.mjs'],
			['a file url that is a lone %', 'file:///%'],
		])('isIncluded is never asked about %s', (_label, url) => {
			const isIncluded = vi.fn(always);
			selectChildScripts([{ result: [script(url)] }], isIncluded);
			expect(isIncluded).not.toHaveBeenCalled();
		});
	});

	describe('interface', () => {
		it('the result is frozen', () => {
			expect(
				Object.isFrozen(selectChildScripts([{ result: [ENTRY] }], always)),
			).toBe(true);
		});

		it('a kept entry is frozen to its ranges', () => {
			const [kept] = selectChildScripts([{ result: [ENTRY] }], always);
			expect(Object.isFrozen(kept.functions[1].ranges[0])).toBe(true);
		});

		it('a kept entry is a copy, not the dump’s own', () => {
			const given = structuredClone(ENTRY);
			const [kept] = selectChildScripts([{ result: [given] }], always);
			expect(kept).not.toBe(given);
		});

		it('a kept entry’s functions are a copy, not the dump’s own', () => {
			const given = structuredClone(ENTRY);
			const [kept] = selectChildScripts([{ result: [given] }], always);
			expect(kept.functions).not.toBe(given.functions);
		});

		describe('the dumps given are not frozen by it', () => {
			it('the entry', () => {
				const given = structuredClone(ENTRY);
				selectChildScripts([{ result: [given] }], always);
				expect(Object.isFrozen(given)).toBe(false);
			});

			it('its functions', () => {
				const given = structuredClone(ENTRY);
				selectChildScripts([{ result: [given] }], always);
				expect(Object.isFrozen(given.functions)).toBe(false);
			});

			it('a function', () => {
				const given = structuredClone(ENTRY);
				selectChildScripts([{ result: [given] }], always);
				expect(Object.isFrozen(given.functions[1])).toBe(false);
			});

			it('a range', () => {
				const given = structuredClone(ENTRY);
				selectChildScripts([{ result: [given] }], always);
				expect(Object.isFrozen(given.functions[1].ranges[0])).toBe(false);
			});
		});
	});
});
