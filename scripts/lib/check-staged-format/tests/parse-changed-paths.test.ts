import { describe, expect, it } from 'vitest';
import parseChangedPaths from '../parse-changed-paths.mjs';

describe('parseChangedPaths', () => {
	describe('zero', () => {
		it.skip('an empty listing is no changed paths', () => {
			expect(parseChangedPaths('')).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('an added path has an index side and no base side', () => {
			expect(
				parseChangedPaths(record('000000', '100644', ZERO, A, 'A', 'a.md')),
			).toStrictEqual([
				{ path: 'a.md', base: null, index: { mode: '100644', objectId: A } },
			]);
		});
	});

	describe('many', () => {
		it.skip('records keep their listing order', () => {
			const raw =
				record('000000', '100644', ZERO, A, 'A', 'b.md') +
				record('100644', '100644', A, B, 'M', 'a.ts');
			expect(parseChangedPaths(raw).map((changed) => changed.path)).toEqual([
				'b.md',
				'a.ts',
			]);
		});
	});

	describe('boundaries', () => {
		it.skip('a deleted path has a base side and no index side', () => {
			expect(
				parseChangedPaths(
					record('100644', '000000', A, ZERO, 'D', 'gone.md'),
				)[0]?.index,
			).toBeNull();
		});

		it.skip('a modified path keeps both sides', () => {
			expect(
				parseChangedPaths(record('100644', '100755', A, B, 'M', 'run.sh'))[0],
			).toStrictEqual({
				path: 'run.sh',
				base: { mode: '100644', objectId: A },
				index: { mode: '100755', objectId: B },
			});
		});

		it.skip('a type change keeps its new mode', () => {
			expect(
				parseChangedPaths(record('120000', '100644', A, B, 'T', 'shape.md'))[0]
					?.index?.mode,
			).toBe('100644');
		});

		it.skip.each([['two words.md'], ['line\nbreak.md'], ['ünïcode.md']])(
			'the path %j is kept verbatim',
			(path) => {
				expect(
					parseChangedPaths(record('000000', '100644', ZERO, A, 'A', path))[0]
						?.path,
				).toBe(path);
			},
		);
	});

	describe('exceptions', () => {
		it.skip('a header with no path after it throws', () => {
			expect(() =>
				parseChangedPaths(`:000000 100644 ${ZERO} ${A} A\0`),
			).toThrow();
		});

		it.skip('a record that does not open with a colon throws', () => {
			expect(() =>
				parseChangedPaths(`000000 100644 ${ZERO} ${A} A\0a.md\0`),
			).toThrow();
		});
	});
});

function record(
	baseMode: string,
	indexMode: string,
	baseObject: string,
	indexObject: string,
	status: string,
	path: string,
): string {
	return `:${baseMode} ${indexMode} ${baseObject} ${indexObject} ${status}\0${path}\0`;
}

const ZERO = '0'.repeat(40);
const A = 'a'.repeat(40);
const B = 'b'.repeat(40);
