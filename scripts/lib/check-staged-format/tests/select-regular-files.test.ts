import { describe, expect, it } from 'vitest';
import selectRegularFiles from '../select-regular-files.mjs';

describe('selectRegularFiles', () => {
	describe('zero', () => {
		it.skip('no changed paths select nothing', () => {
			expect(selectRegularFiles([])).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('a regular file the hook index holds is kept', () => {
			expect(selectRegularFiles([changed('a.md', '100644')])).toStrictEqual([
				changed('a.md', '100644'),
			]);
		});
	});

	describe('many', () => {
		it.skip('the kept paths keep their order', () => {
			const selected = selectRegularFiles([
				changed('b.md', '100644'),
				changed('a.md', '100644'),
			]);
			expect(selected.map((kept) => kept.path)).toEqual(['b.md', 'a.md']);
		});
	});

	describe('boundaries', () => {
		it.skip('an executable regular file is kept', () => {
			expect(selectRegularFiles([changed('run.sh', '100755')])).toHaveLength(1);
		});

		it.skip.each([['120000'], ['160000']])('mode %s is dropped', (mode) => {
			expect(selectRegularFiles([changed('x.md', mode)])).toEqual([]);
		});

		it.skip('a deleted path is dropped', () => {
			expect(selectRegularFiles([changed('gone.md', null)])).toEqual([]);
		});

		it.skip('a symlink turned into a regular file is kept', () => {
			expect(
				selectRegularFiles([
					{
						path: 'shape.md',
						base: { mode: '120000', objectId: OBJECT },
						index: { mode: '100644', objectId: OBJECT },
					},
				]),
			).toHaveLength(1);
		});
	});
});

function changed(path: string, indexMode: string | null) {
	return {
		path,
		base: null,
		index: indexMode === null ? null : { mode: indexMode, objectId: OBJECT },
	};
}

const OBJECT = 'a'.repeat(40);
