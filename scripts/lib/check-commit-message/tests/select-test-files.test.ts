import { describe, expect, it } from 'vitest';
import selectTestFiles from '../select-test-files.mjs';

describe('selectTestFiles', () => {
	describe('zero', () => {
		it('no changed paths select nothing', () => {
			expect(selectTestFiles([])).toEqual([]);
		});
	});

	describe('one', () => {
		it('a .test.ts file is kept', () => {
			expect(selectTestFiles([changed('a.test.ts')])).toStrictEqual([
				changed('a.test.ts'),
			]);
		});
	});

	describe('many', () => {
		it('the kept paths keep their order', () => {
			const selected = selectTestFiles([
				changed('b.test.ts'),
				changed('b.ts'),
				changed('a.test.tsx'),
			]);
			expect(selected.map((kept) => kept.path)).toEqual([
				'b.test.ts',
				'a.test.tsx',
			]);
		});

		it('a non-test path is dropped from any position', () => {
			const selected = selectTestFiles([
				changed('a.ts'),
				changed('a.test.ts'),
				changed('b.test.tsx'),
				changed('z.ts'),
			]);
			expect(selected.map((kept) => kept.path)).toEqual([
				'a.test.ts',
				'b.test.tsx',
			]);
		});
	});

	describe('boundaries', () => {
		it.each([['a.test.tsx'], ['x.browser.test.ts'], ['deep/dir/a.test.ts']])(
			'%s is kept',
			(path) => {
				expect(selectTestFiles([changed(path)])).toHaveLength(1);
			},
		);

		it.each([['a.ts'], ['test.ts'], ['a.test.ts.md'], ['a.spec.ts']])(
			'%s is dropped',
			(path) => {
				expect(selectTestFiles([changed(path)])).toEqual([]);
			},
		);

		it('a deleted test file is kept', () => {
			expect(
				selectTestFiles([
					{
						path: 'gone.test.ts',
						base: { mode: '100644', objectId: OBJECT },
						index: null,
					},
				]),
			).toHaveLength(1);
		});
	});
});

function changed(path: string) {
	return { path, base: null, index: { mode: '100644', objectId: OBJECT } };
}

const OBJECT = 'a'.repeat(40);
