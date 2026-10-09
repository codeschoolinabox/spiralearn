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

	describe('labels each finding with its severity and check', () => {
		const { text } = formatReport(
			[finding({ severity: 'advisory', check: 'headings' })],
			['A.md'],
		);

		it('names the severity', () => {
			expect(text).toContain('advisory');
		});

		it('names the reporting check', () => {
			expect(text).toContain('headings');
		});
	});

	describe('counts errors and advisories in a summary line', () => {
		const findings = [finding(), finding({ severity: 'advisory', line: 3 })];
		const { text } = formatReport(findings, ['A.md']);

		it('counts the errors', () => {
			expect(text).toMatch(/1 error/);
		});

		it('counts the advisories', () => {
			expect(text).toMatch(/1 advisor/);
		});
	});

	describe('prints paths and messages escaped', () => {
		it.skip('a message holding U+001B prints it escaped', () => {
			const { text } = formatReport(
				[finding({ message: 'red \u001b[31m text' })],
				['A.md'],
			);
			expect(text).toContain('red \\u{1b}[31m text');
		});

		it.skip('a message holding U+001B does not print it raw', () => {
			const { text } = formatReport(
				[finding({ message: 'red \u001b[31m text' })],
				['A.md'],
			);
			expect(text).not.toContain('\u001b');
		});

		it.skip('a message holding U+202E prints it escaped', () => {
			const { text } = formatReport(
				[finding({ message: 'name "\u202egnp.md"' })],
				['A.md'],
			);
			expect(text).toContain('name "\\u{202e}gnp.md"');
		});

		it.skip('a message holding U+2028 prints it escaped', () => {
			const { text } = formatReport(
				[finding({ message: 'one\u2028two' })],
				['A.md'],
			);
			expect(text).toContain('one\\u{2028}two');
		});

		it.skip('a path holding U+202E prints it escaped in its group line', () => {
			const { text } = formatReport(
				[finding({ path: '.claude/agents/\u202edm.x.md' })],
				['.claude/agents/\u202edm.x.md'],
			);
			expect(text).toContain('.claude/agents/\\u{202e}dm.x.md:');
		});

		it.skip('a path holding U+001B does not print it raw', () => {
			const { text } = formatReport(
				[finding({ path: 'a\u001b[2Kb.md' })],
				['a\u001b[2Kb.md'],
			);
			expect(text).not.toContain('\u001b');
		});

		it.skip('a message of ordinary text, § and › included, prints unchanged', () => {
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
