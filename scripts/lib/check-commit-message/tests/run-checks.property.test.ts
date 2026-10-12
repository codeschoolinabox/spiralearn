import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import findSettingsLine from '../find-settings-line.mjs';
import runChecks from '../run-checks.mjs';

describe('runChecks — properties', () => {
	it('a body holding a settings line never fails the settings-line check', () => {
		fc.assert(
			fc.property(
				fc
					.stringMatching(/^[a-z][a-z0-9-]{0,11}$/)
					.filter((value) => !/(pro|retro)spective/.test(value)),
				fc
					.stringMatching(/^[a-z][a-z0-9-]{0,11}$/)
					.filter((value) => !/(pro|retro)spective/.test(value)),
				fc.array(
					fc.string().filter((line) => !/^\s*work:/.test(line)),
					{ maxLength: 4 },
				),
				(work, twin, others) => {
					const body = [
						...others,
						'',
						`work: ${work} · twin-doc: ${twin} · prospective`,
					];
					expect(checksOf(body, 0)).not.toContain('settings-line');
				},
			),
		);
	});

	it('a body with no line starting work: always fails the settings-line check', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.string().filter((line) => !/^\s*work:/.test(line)),
					{ maxLength: 6 },
				),
				(body) => {
					expect(checksOf(body, 0)).toContain('settings-line');
				},
			),
		);
	});

	it('with one start line per paragraph, the no-settings-line finding appears exactly when findSettingsLine finds none', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.tuple(
							fc.constantFrom('', ' ', '\t', '> ', '- '),
							fc.oneof(
								{
									weight: 4,
									arbitrary: fc.constantFrom(
										'work: software · twin-doc: none · prospective',
										'work: software · twin-doc: none ·',
										'work: software ·',
										'twin-doc: none · ddd: on · prospective',
										'prospective',
										'',
									),
								},
								{ weight: 1, arbitrary: fc.string({ maxLength: 12 }) },
							),
						),
						{ maxLength: 6 },
					)
					.map((pairs) => pairs.map(([indent, text]) => `${indent}${text}`))
					.filter((body) => !hasTwoStartLinesInOneParagraph(body)),
				(body) => {
					expect(hasNoSettingsLineFinding(body)).toBe(
						findSettingsLine(body) === null,
					);
				},
			),
			{ numRuns: 1000 },
		);
	});

	it('a positive pin count with no pin-change line always fails the pin check', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 1, max: 50 }),
				fc.array(
					fc.string().filter((line) => !/^\s*pin-change:/.test(line)),
					{ maxLength: 4 },
				),
				(pinCount, lines) => {
					expect(checksOf(lines, pinCount)).toContain('pin');
				},
			),
		);
	});

	it('a pin count of zero or below never fails the pin check', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: -50, max: 0 }),
				fc.array(fc.string(), { maxLength: 4 }),
				(pinCount, lines) => {
					expect(checksOf(lines, pinCount)).not.toContain('pin');
				},
			),
		);
	});

	it('a body above the word ceiling always carries one word-ceiling error', () => {
		fc.assert(
			fc.property(
				fc
					.tuple(
						fc.array(fc.stringMatching(/^[a-z.,·:]{1,8}$/), {
							minLength: 1,
							maxLength: 20,
						}),
						fc.integer({ min: 1, max: 400 }),
					)
					.filter(([tokens, lineCount]) => tokens.length * lineCount > 250)
					.map(([tokens, lineCount]) =>
						Array.from({ length: lineCount }, () => tokens.join(' ')),
					),
				(body) => {
					expect(severitiesOf(body, 'word-ceiling')).toEqual(['error']);
				},
			),
		);
	});
});

function checksOf(body: string[], pinCount: number): string[] {
	return runChecks({
		message: { subject: 'add: a thing', body },
		pinCount,
		messageFile: '.git/COMMIT_EDITMSG',
	}).map((finding) => finding.check);
}

function hasTwoStartLinesInOneParagraph(body: string[]): boolean {
	let startLinesInParagraph = 0;
	for (const line of body) {
		if (line.trim() === '') startLinesInParagraph = 0;
		else if (/^\s*work:/.test(line)) startLinesInParagraph += 1;
		if (startLinesInParagraph > 1) return true;
	}
	return false;
}

function hasNoSettingsLineFinding(body: string[]): boolean {
	return runChecks({
		message: { subject: 'add: a thing', body },
		pinCount: 0,
		messageFile: '.git/COMMIT_EDITMSG',
	}).some((finding) => finding.message.startsWith('no settings line'));
}

function severitiesOf(body: string[], check: string): string[] {
	return runChecks({
		message: { subject: 'add: a thing', body },
		pinCount: 0,
		messageFile: '.git/COMMIT_EDITMSG',
	})
		.filter((finding) => finding.check === check)
		.map((finding) => finding.severity);
}
