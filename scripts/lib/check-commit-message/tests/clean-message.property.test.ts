import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import cleanMessage from '../clean-message.mjs';

describe('cleanMessage — properties', () => {
	it('the subject is always its subject lines joined with single spaces', () => {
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

	it('no subject line is ever blank or a comment line', () => {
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

	it('the subject lines then the body hold every kept line in order, the first kept line first', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.constantFrom('', ' ', '\t', '# c', 'a', 'b c', '  d', '\te'),
					{ maxLength: 12 },
				),
				(lines) => {
					const keptLines = lines.filter(
						(line) => line.trim() !== '' && !line.startsWith('#'),
					);
					const message = cleanMessage(lines.join('\n'));
					const messageLines = [
						...(message.subjectLines ?? []),
						...message.body,
					].filter((line) => line.trim() !== '');
					expect({
						messageLines,
						firstSubjectLine: message.subjectLines?.[0],
					}).toEqual({
						messageLines: keptLines,
						firstSubjectLine: keptLines[0],
					});
				},
			),
		);
	});
});
