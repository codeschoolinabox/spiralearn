import { describe, expect, it } from 'vitest';
import cleanMessage from '../clean-message.mjs';

describe('cleanMessage', () => {
	describe('zero', () => {
		it.skip('an empty file is an empty message', () => {
			expect(cleanMessage('')).toStrictEqual({ subject: '', body: [] });
		});
	});

	describe('one', () => {
		it.skip('a subject alone has no body', () => {
			expect(cleanMessage('add: a thing\n')).toStrictEqual({
				subject: 'add: a thing',
				body: [],
			});
		});

		it.skip('the lines after the blank line are the body', () => {
			expect(cleanMessage('add: a thing\n\nwhy it changed\n').body).toEqual([
				'why it changed',
			]);
		});
	});

	describe('many', () => {
		it.skip('the body keeps its paragraphs and the blank lines between them', () => {
			expect(cleanMessage('subject\n\none\n\ntwo\n').body).toEqual([
				'one',
				'',
				'two',
			]);
		});
	});

	describe('boundaries', () => {
		it.skip("a line starting with '#' is dropped", () => {
			expect(cleanMessage('subject\n\n# a comment\nkept\n').body).toEqual([
				'kept',
			]);
		});

		it.skip("a line with '#' after leading space is kept", () => {
			expect(cleanMessage('subject\n\n  # kept\n').body).toEqual(['  # kept']);
		});

		it.skip('the scissors line and everything below it are dropped', () => {
			expect(
				cleanMessage(
					'subject\n\nkept\n# ------------------------ >8 ------------------------\ndiff --git a/x b/x\n',
				).body,
			).toEqual(['kept']);
		});

		it.skip('leading blank lines are skipped before the subject', () => {
			expect(cleanMessage('\n\nsubject\n').subject).toBe('subject');
		});

		it.skip("a subject paragraph's lines are joined with single spaces", () => {
			expect(cleanMessage('first half\nsecond half\n\nbody\n').subject).toBe(
				'first half second half',
			);
		});

		it.skip("git's editor template leaves an empty message", () => {
			expect(
				cleanMessage(
					'\n# Please enter the commit message for your changes.\n#\n',
				),
			).toStrictEqual({ subject: '', body: [] });
		});
	});
});
