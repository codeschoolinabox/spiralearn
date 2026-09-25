import { describe, expect, it } from 'vitest';
import assembleReport from '../assemble-report.mjs';

describe('assembleReport', () => {
	describe('zero', () => {
		it('no outcomes pass', () => {
			expect(assembleReport([]).exitCode).toBe(0);
		});

		it('no outcomes print nothing', () => {
			expect(assembleReport([]).text).toBe('');
		});
	});

	describe('one', () => {
		it('a formatted path reports no finding', () => {
			expect(assembleReport([outcome('a.md', 'formatted')]).findings).toEqual(
				[],
			);
		});

		it('an unformatted path blocks', () => {
			expect(assembleReport([outcome('a.md', 'unformatted')]).exitCode).toBe(1);
		});

		it('an unformatted path is one error finding of the commit-blob check', () => {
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

		it("an unformatted path's fix names that path", () => {
			expect(
				assembleReport([outcome('lib/format-me.mjs', 'unformatted')])
					.findings[0]?.message,
			).toContain('npx prettier --write lib/format-me.mjs');
		});

		it('an unformatted path is printed', () => {
			expect(assembleReport([outcome('a.md', 'unformatted')]).text).toContain(
				'a.md',
			);
		});
	});

	describe('many', () => {
		it('every unformatted path is named, in order', () => {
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

		it('the text names every unformatted path', () => {
			const report = assembleReport([
				outcome('b.md', 'unformatted'),
				outcome('a.md', 'unformatted'),
			]);
			expect(report.text).toMatch(/b\.md[\s\S]*a\.md/);
		});

		it("each finding carries its own path's fix", () => {
			const report = assembleReport([
				outcome('b.md', 'unformatted'),
				outcome('a.md', 'unformatted'),
			]);
			expect(report.findings[1]?.message).toContain(
				'npx prettier --write a.md',
			);
		});

		it('many formatted paths pass', () => {
			expect(
				assembleReport([
					outcome('a.md', 'formatted'),
					outcome('b.md', 'formatted'),
				]).exitCode,
			).toBe(0);
		});
	});

	describe('boundaries', () => {
		it('an unparseable path blocks', () => {
			expect(
				assembleReport([outcome('x.json', 'unparseable', 'Unexpected token')])
					.exitCode,
			).toBe(1);
		});

		it("an unparseable path's finding carries prettier's detail", () => {
			expect(
				assembleReport([outcome('x.json', 'unparseable', 'Unexpected token')])
					.findings[0]?.message,
			).toContain('Unexpected token');
		});

		it("an unparseable path's fix names .prettierignore for a file malformed on purpose", () => {
			expect(
				assembleReport([outcome('x.json', 'unparseable', 'Unexpected token')])
					.findings[0]?.message,
			).toContain('.prettierignore');
		});

		it("another unparseable path's finding carries its own detail", () => {
			expect(
				assembleReport([outcome('y.ts', 'unparseable', 'Unterminated string')])
					.findings[0]?.message,
			).toContain('Unterminated string');
		});

		it("an unparseable path's .prettierignore fix names that path", () => {
			expect(
				assembleReport([outcome('y.ts', 'unparseable', 'Unterminated string')])
					.findings[0]?.message,
			).toContain('y.ts');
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
