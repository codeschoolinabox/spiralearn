import { describe, expect, it } from 'vitest';
import findFlags from '../find-flags.mjs';

const P = 'src/a/README.md';

describe('findFlags', () => {
	describe('zero', () => {
		it('the empty text has no flags', () => {
			expect(findFlags(P, '')).toEqual([]);
		});

		it('a clean text has no flags', () => {
			expect(findFlags(P, 'A run settles once.\nNothing else.\n')).toEqual([]);
		});
	});

	describe('one of each kind', () => {
		it('a parenthesised human ruling with its date', () => {
			expect(findFlags(P, 'a skip (human ruling 2026-08-13). Then')).toEqual([
				{ path: P, line: 1, kind: 'dated-ruling', text: 'ruling 2026-08-13' },
			]);
		});

		it('a date before the word', () => {
			expect(findFlags(P, 'the 2026-09-06 ruling holds')).toEqual([
				{ path: P, line: 1, kind: 'dated-ruling', text: '2026-09-06 ruling' },
			]);
		});

		it('a measured tag', () => {
			expect(findFlags(P, 'clean [measured: a probe] here')).toEqual([
				{ path: P, line: 1, kind: 'measured-tag', text: '[measured:' },
			]);
		});

		it.each([
			['adds a cell when it lands.', 'when it lands'],
			['Not built yet. No code.', 'Not built yet'],
			['it is not yet built: the', 'not yet built'],
			['("coming soon")', 'coming soon'],
		])('stale status in %j', (line, text) => {
			expect(findFlags(P, line)).toEqual([
				{ path: P, line: 1, kind: 'stale-status', text },
			]);
		});
	});

	describe('many', () => {
		it('flags in line order, kinds in kind order within a line', () => {
			const text = [
				'clean',
				'[measured: x] when it lands, (ruling 2026-01-02)',
				'Not built yet',
			].join('\n');
			expect(findFlags(P, text).map((flag) => [flag.line, flag.kind])).toEqual([
				[2, 'dated-ruling'],
				[2, 'measured-tag'],
				[2, 'stale-status'],
				[3, 'stale-status'],
			]);
		});

		it('one flag per kind per line, its first match', () => {
			expect(findFlags(P, 'ruling 2026-01-01 and ruling 2026-02-02')).toEqual([
				{ path: P, line: 1, kind: 'dated-ruling', text: 'ruling 2026-01-01' },
			]);
		});

		it('of the two ruling forms, the one that starts earliest', () => {
			expect(findFlags(P, '2026-01-01 ruling 2026-02-02')).toEqual([
				{ path: P, line: 1, kind: 'dated-ruling', text: '2026-01-01 ruling' },
			]);
		});

		it('the path comes back as given', () => {
			expect(findFlags('x/y.ts', '[measured:')[0].path).toBe('x/y.ts');
		});
	});

	describe('boundaries', () => {
		it('a date 40 characters after ruling is found, 41 is not', () => {
			expect(findFlags(P, `ruling${' '.repeat(40)}2026-01-01`)).toHaveLength(1);
			expect(findFlags(P, `ruling${' '.repeat(41)}2026-01-01`)).toEqual([]);
		});

		it('ruling 30 characters after a date is found, 31 is not', () => {
			expect(findFlags(P, `2026-01-01${' '.repeat(30)}ruling`)).toHaveLength(1);
			expect(findFlags(P, `2026-01-01${' '.repeat(31)}ruling`)).toEqual([]);
		});

		it('rulings, Ruling and RULING count; overruling does not', () => {
			expect(findFlags(P, 'Rulings 2026-01-01')).toHaveLength(1);
			expect(findFlags(P, 'RULING 2026-01-01')).toHaveLength(1);
			expect(findFlags(P, 'overruling 2026-01-01')).toEqual([]);
			expect(findFlags(P, '2026-01-01 overruling')).toEqual([]);
		});

		it('a date before two rulings takes the nearest', () => {
			expect(findFlags(P, '2026-01-01 ruling and ruling')).toEqual([
				{ path: P, line: 1, kind: 'dated-ruling', text: '2026-01-01 ruling' },
			]);
		});

		it('ruling after a date counts in any case', () => {
			expect(findFlags(P, '2026-01-01 RULING')).toHaveLength(1);
		});

		it('a date not starting 20, or not at word bounds, is no date', () => {
			expect(findFlags(P, 'ruling 1999-01-01')).toEqual([]);
			expect(findFlags(P, 'ruling 12026-01-01')).toEqual([]);
			expect(findFlags(P, 'ruling 2026-01-012')).toEqual([]);
		});

		it('ruling and a date on different lines are not found', () => {
			expect(findFlags(P, 'a ruling\n2026-01-01')).toEqual([]);
		});

		it('a measured tag needs its colon and its case', () => {
			expect(findFlags(P, '[measured 2026-11-05, git 2.50.1]')).toEqual([]);
			expect(findFlags(P, '[Measured: x]')).toEqual([]);
		});

		it('the landing phrase counts only before , . ; : or )', () => {
			expect(findFlags(P, 'null when it lands on none')).toEqual([]);
			expect(findFlags(P, 'null when it lands')).toEqual([]);
			expect(findFlags(P, 'when it lands, on time')).toHaveLength(1);
			expect(findFlags(P, '(when it lands)')).toHaveLength(1);
		});

		it('near misses at word bounds are not stale', () => {
			expect(findFlags(P, 'becoming soon')).toEqual([]);
			expect(findFlags(P, 'not yet builtin')).toEqual([]);
		});

		it('a CRLF line keeps its carriage return and its number', () => {
			expect(findFlags(P, 'a\r\n[measured: x]\r\n')).toEqual([
				{ path: P, line: 2, kind: 'measured-tag', text: '[measured:' },
			]);
		});
	});
});
