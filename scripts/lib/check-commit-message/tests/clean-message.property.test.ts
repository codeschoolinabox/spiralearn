import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import cleanMessage from '../clean-message.mjs';

describe('cleanMessage — properties', () => {
	it.skip('the subject is always its subject lines joined with single spaces', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('', ' ', '# c', 'a', 'b c', '  d'), {
					maxLength: 12,
				}),
				(lines) => {
					const message = cleanMessage(lines.join('\n'));
					expect(message.subject).toBe(message.subjectLines?.join(' '));
				},
			),
		);
	});

	it.skip('no subject line is ever blank or a comment line', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('', ' ', '# c', 'a', 'b c', '  d'), {
					maxLength: 12,
				}),
				(lines) => {
					expect(
						cleanMessage(lines.join('\n')).subjectLines?.filter(
							(line) => line.trim() === '' || line.startsWith('#'),
						),
					).toEqual([]);
				},
			),
		);
	});
});
