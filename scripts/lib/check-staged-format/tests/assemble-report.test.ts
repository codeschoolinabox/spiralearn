import { describe, expect, it } from 'vitest';
import assembleReport from '../assemble-report.mjs';

describe('assembleReport', () => {
	describe('zero', () => {
		it.skip('no outcomes pass', () => {
			expect(assembleReport([]).exitCode).toBe(0);
		});

		it.skip('no outcomes print nothing', () => {
			expect(assembleReport([]).text).toBe('');
		});
	});

	describe('one', () => {
		it.skip('a formatted path reports no finding', () => {
			expect(assembleReport([outcome('a.md', 'formatted')]).findings).toEqual(
				[],
			);
		});

		it.skip('an unformatted path blocks', () => {
			expect(assembleReport([outcome('a.md', 'unformatted')]).exitCode).toBe(1);
		});

		it.skip('an unformatted path is one error finding of the commit-blob check', () => {
			expect(
				assembleReport([outcome('a.md', 'unformatted')]).findings,
			).toStrictEqual([
				{
					path: 'a.md',
					line: null,
					check: 'commit-blob',
					severity: 'error',
					message: expect.stringContaining('npx prettier --write'),
				},
			]);
		});
	});

	describe('many', () => {
		it.skip('every unformatted path is named, in order', () => {
			const report = assembleReport([
				outcome('b.md', 'unformatted'),
				outcome('ok.md', 'formatted'),
				outcome('a.md', 'unformatted'),
			]);
			expect(report.findings.map((finding) => finding.path)).toEqual([
				'b.md',
				'a.md',
			]);
		});

		it.skip('the text names every unformatted path', () => {
			const report = assembleReport([
				outcome('b.md', 'unformatted'),
				outcome('a.md', 'unformatted'),
			]);
			expect(report.text).toMatch(/b\.md[\s\S]*a\.md/);
		});
	});

	describe('boundaries', () => {
		it.skip('an unparseable path blocks', () => {
			expect(
				assembleReport([outcome('x.json', 'unparseable', 'Unexpected token')])
					.exitCode,
			).toBe(1);
		});

		it.skip("an unparseable path's finding carries prettier's detail", () => {
			expect(
				assembleReport([outcome('x.json', 'unparseable', 'Unexpected token')])
					.findings[0]?.message,
			).toContain('Unexpected token');
		});

		it.skip("an unparseable path's fix names .prettierignore for a file malformed on purpose", () => {
			expect(
				assembleReport([outcome('x.json', 'unparseable', 'Unexpected token')])
					.findings[0]?.message,
			).toContain('.prettierignore');
		});
	});
});

function outcome(
	path: string,
	result: 'formatted' | 'unformatted' | 'unparseable',
	detail: string | null = null,
) {
	return { path, outcome: result, detail };
}
