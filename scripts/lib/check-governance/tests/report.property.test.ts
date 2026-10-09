import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import formatReport from '../report.mjs';

const ESCAPED = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/u;

function hostileText() {
	return fc
		.array(
			fc.oneof(
				fc.string({ unit: 'grapheme', maxLength: 6 }),
				fc.constantFrom(
					'\u001b[31m',
					'\u202e',
					'\u2028',
					'\u2029',
					'\n',
					'\r',
					'\t',
					'\u0085',
					'\u200d',
					'\ufeff',
					'\u{e0041}',
				),
			),
			{ minLength: 1, maxLength: 5 },
		)
		.map((pieces) => pieces.join(''));
}

function findings() {
	return fc.array(
		fc.record({
			path: hostileText(),
			line: fc.oneof(fc.constant(null), fc.integer({ min: 1, max: 99 })),
			check: fc.constantFrom(
				'links' as const,
				'roster' as const,
				'frontmatter' as const,
				'published-commands' as const,
			),
			severity: fc.constantFrom('error' as const, 'advisory' as const),
			message: hostileText(),
		}),
		{ maxLength: 6 },
	);
}

describe('formatReport — properties', () => {
	it.skip('the report holds no character of the escape set but the newlines between its lines', () => {
		fc.assert(
			fc.property(findings(), (found) => {
				const { text } = formatReport(
					found,
					found.map((finding) => finding.path),
				);
				return text.split('\n').every((line) => !ESCAPED.test(line));
			}),
		);
	});

	it.skip('the exit code is 1 exactly when some finding is an error', () => {
		fc.assert(
			fc.property(findings(), (found) => {
				expect(
					formatReport(
						found,
						found.map((finding) => finding.path),
					).exitCode,
				).toBe(found.some((finding) => finding.severity === 'error') ? 1 : 0);
			}),
		);
	});
});
