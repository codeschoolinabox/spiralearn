import { describe, expect, it } from 'vitest';
import formatReport from '../report.mjs';

function finding(overrides = {}) {
	return {
		path: 'A.md',
		line: 1,
		check: 'links' as const,
		severity: 'error' as const,
		message: 'dead link',
		...overrides,
	};
}

describe('formatReport', () => {
	it('reports a clean corpus with exit 0', () => {
		expect(formatReport([], ['A.md'])).toEqual({
			text: expect.stringContaining('clean'),
			exitCode: 0,
		});
	});

	it('sets exit 1 for an error finding', () => {
		const { exitCode } = formatReport([finding()], ['A.md']);
		expect(exitCode).toBe(1);
	});

	it('keeps exit 0 for advisory-only findings', () => {
		const { exitCode } = formatReport(
			[finding({ severity: 'advisory' })],
			['A.md'],
		);
		expect(exitCode).toBe(0);
	});

	it('groups findings under their document in corpus order', () => {
		const findings = [
			finding({ path: 'B.md', message: 'second doc' }),
			finding({ path: 'A.md', message: 'first doc' }),
		];
		const { text } = formatReport(findings, ['A.md', 'B.md']);
		expect(text.indexOf('first doc')).toBeLessThan(text.indexOf('second doc'));
	});

	it('groups the findings of a document outside the corpus order under one line', () => {
		const findings = [
			finding({ path: '.claude/agents/reviewer.md', line: null }),
			finding({ path: 'A.md' }),
			finding({ path: '.claude/agents/reviewer.md', line: 2 }),
		];
		const { text } = formatReport(findings, ['A.md']);
		expect(
			text.split('\n').filter((line) => line === '.claude/agents/reviewer.md:'),
		).toHaveLength(1);
	});

	it('orders findings within a document by line, null first', () => {
		const findings = [
			finding({ line: 9, message: 'later line' }),
			finding({ line: null, message: 'whole document' }),
			finding({ line: 2, message: 'early line' }),
		];
		const { text } = formatReport(findings, ['A.md']);
		expect(text.indexOf('whole document')).toBeLessThan(
			text.indexOf('early line'),
		);
		expect(text.indexOf('early line')).toBeLessThan(text.indexOf('later line'));
	});

	it('orders a lower line before a higher one given first', () => {
		const findings = [
			finding({ line: 2, message: 'early line' }),
			finding({ line: 9, message: 'later line' }),
		];
		const { text } = formatReport(findings, ['A.md']);
		expect(text.indexOf('early line')).toBeLessThan(text.indexOf('later line'));
	});

	it('orders a whole-document finding before a line-1 finding given first', () => {
		const findings = [
			finding({ line: 1, message: 'first given' }),
			finding({ line: null, message: 'second given' }),
		];
		const { text } = formatReport(findings, ['A.md']);
		expect(text.indexOf('second given')).toBeLessThan(
			text.indexOf('first given'),
		);
	});

	it('prints a numbered finding with its line number', () => {
		const { text } = formatReport([finding({ line: 37 })], ['A.md']);
		expect(text).toContain('37');
	});

	describe('labels each finding with its severity and check', () => {
		it('names the severity', () => {
			const { text } = formatReport(
				[finding({ severity: 'advisory', check: 'headings' })],
				['A.md'],
			);
			expect(text).toContain('advisory');
		});

		it('names the reporting check', () => {
			const { text } = formatReport(
				[finding({ severity: 'advisory', check: 'headings' })],
				['A.md'],
			);
			expect(text).toContain('headings');
		});
	});

	describe('counts errors and advisories in a summary line', () => {
		it('counts the errors', () => {
			const findings = [finding(), finding({ severity: 'advisory', line: 3 })];
			const { text } = formatReport(findings, ['A.md']);
			expect(text).toMatch(/1 error/);
		});

		it('counts the advisories', () => {
			const findings = [finding(), finding({ severity: 'advisory', line: 3 })];
			const { text } = formatReport(findings, ['A.md']);
			expect(text).toMatch(/1 advisor/);
		});
	});

	describe('prints the line format its contract pins', () => {
		it('opens with the first document as a path line', () => {
			const { text } = formatReport([finding()], ['A.md']);
			expect(text.split('\n')[0]).toBe('A.md:');
		});

		it('prints a numbered finding as line and its number', () => {
			const { text } = formatReport([finding({ line: 37 })], ['A.md']);
			expect(text).toContain('  error [links] line 37: dead link');
		});

		it('prints a null-line finding as whole document', () => {
			const { text } = formatReport([finding({ line: null })], ['A.md']);
			expect(text).toContain('  error [links] whole document: dead link');
		});

		it('keeps two null-line findings of one document in the order given', () => {
			const findings = [
				finding({ line: null, message: 'first given' }),
				finding({ line: null, message: 'second given' }),
			];
			const { text } = formatReport(findings, ['A.md']);
			expect(text.indexOf('first given')).toBeLessThan(
				text.indexOf('second given'),
			);
		});

		it('puts a blank line before the summary', () => {
			const { text } = formatReport([finding()], ['A.md']);
			expect(text.split('\n').at(-2)).toBe('');
		});

		it('ends with the summary in the singular at one of each', () => {
			const findings = [finding(), finding({ severity: 'advisory', line: 3 })];
			const { text } = formatReport(findings, ['A.md']);
			expect(text.split('\n').at(-1)).toBe('1 error, 1 advisory');
		});

		it('ends with the summary in the plural at two of each', () => {
			const findings = [
				finding(),
				finding({ line: 2 }),
				finding({ severity: 'advisory', line: 3 }),
				finding({ severity: 'advisory', line: 4 }),
			];
			const { text } = formatReport(findings, ['A.md']);
			expect(text.split('\n').at(-1)).toBe('2 errors, 2 advisories');
		});
	});

	describe('prints paths and messages escaped', () => {
		it('a message holding U+001B prints it escaped', () => {
			const { text } = formatReport(
				[finding({ message: 'red \u001b[31m text' })],
				['A.md'],
			);
			expect(text).toContain('red \\u{1b}[31m text');
		});

		it('a message holding U+001B does not print it raw', () => {
			const { text } = formatReport(
				[finding({ message: 'red \u001b[31m text' })],
				['A.md'],
			);
			expect(text).not.toContain('\u001b');
		});

		it('a message holding U+202E prints it escaped', () => {
			const { text } = formatReport(
				[finding({ message: 'name "\u202egnp.md"' })],
				['A.md'],
			);
			expect(text).toContain('name "\\u{202e}gnp.md"');
		});

		it('a message holding U+2028 prints it escaped', () => {
			const { text } = formatReport(
				[finding({ message: 'one\u2028two' })],
				['A.md'],
			);
			expect(text).toContain('one\\u{2028}two');
		});

		it('a path holding U+202E prints it escaped in its group line', () => {
			const { text } = formatReport(
				[finding({ path: '.claude/agents/\u202edm.x.md' })],
				['.claude/agents/\u202edm.x.md'],
			);
			expect(text).toContain('.claude/agents/\\u{202e}dm.x.md:');
		});

		it('a path holding U+001B does not print it raw', () => {
			const { text } = formatReport(
				[finding({ path: 'a\u001b[2Kb.md' })],
				['a\u001b[2Kb.md'],
			);
			expect(text).not.toContain('\u001b');
		});

		it('a message of ordinary text, § and › included, prints unchanged', () => {
			const { text } = formatReport(
				[
					finding({
						message:
							'bare citation "§ Governance rationale › phase-0" — “quoted”, é',
					}),
				],
				['A.md'],
			);
			expect(text).toContain(
				'bare citation "§ Governance rationale › phase-0" — “quoted”, é',
			);
		});
	});
});
