import { describe, expect, it } from 'vitest';
import selectRegularFiles from '../select-regular-files.mjs';

describe('selectRegularFiles', () => {
	describe('zero', () => {
		it('no changed paths select nothing', () => {
			expect(selectRegularFiles([])).toEqual([]);
		});
	});

	describe('one', () => {
		it('a regular file the hook index holds is kept', () => {
			expect(selectRegularFiles([changed('a.md', '100644')])).toStrictEqual([
				changed('a.md', '100644'),
			]);
		});
	});

	describe('many', () => {
		it('the kept paths keep their order', () => {
			const selected = selectRegularFiles([
				changed('b.md', '100644'),
				changed('a.md', '100644'),
			]);
			expect(selected.map((kept) => kept.path)).toEqual(['b.md', 'a.md']);
		});
	});

	describe('boundaries', () => {
		it('an executable regular file is kept', () => {
			expect(selectRegularFiles([changed('run.sh', '100755')])).toHaveLength(1);
		});

		it.each([['120000'], ['160000']])('mode %s is dropped', (mode) => {
			expect(selectRegularFiles([changed('x.md', mode)])).toEqual([]);
		});

		it('a deleted path is dropped', () => {
			expect(selectRegularFiles([changed('gone.md', null)])).toEqual([]);
		});

		it('a symlink turned into a regular file is kept', () => {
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

		it('a regular file turned into a symlink is dropped', () => {
			expect(
				selectRegularFiles([
					{
						path: 'shape.md',
						base: { mode: '100644', objectId: OBJECT },
						index: { mode: '120000', objectId: OBJECT },
					},
				]),
			).toEqual([]);
		});

		it('a dropped path does not shift the order of the paths kept around it', () => {
			const selected = selectRegularFiles([
				changed('a.md', '120000'),
				changed('b.md', '100644'),
				changed('c.md', '100644'),
			]);
			expect(selected.map((kept) => kept.path)).toEqual(['b.md', 'c.md']);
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
