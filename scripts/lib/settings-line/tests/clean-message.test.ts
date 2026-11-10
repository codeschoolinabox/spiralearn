import { describe, expect, it } from 'vitest';
import cleanMessage from '../clean-message.mjs';

describe('cleanMessage', () => {
	describe('zero', () => {
		it('an empty file is an empty message', () => {
			expect(cleanMessage('')).toStrictEqual({
				subject: '',
				subjectLines: [],
				body: [],
			});
		});
	});

	describe('one', () => {
		it('a subject alone has no body', () => {
			expect(cleanMessage('add: a thing\n')).toStrictEqual({
				subject: 'add: a thing',
				subjectLines: ['add: a thing'],
				body: [],
			});
		});

		it('a one-line subject is its one subject line', () => {
			expect(
				cleanMessage('add: a thing\n\nwhy it changed\n').subjectLines,
			).toEqual(['add: a thing']);
		});

		it('the lines after the blank line are the body', () => {
			expect(cleanMessage('add: a thing\n\nwhy it changed\n').body).toEqual([
				'why it changed',
			]);
		});

		it('the subject is still the first paragraph when a body follows', () => {
			expect(cleanMessage('add: a thing\n\nwhy it changed\n').subject).toBe(
				'add: a thing',
			);
		});
	});

	describe('many', () => {
		it('the body keeps its paragraphs and the blank lines between them', () => {
			expect(cleanMessage('subject\n\none\n\ntwo\n').body).toEqual([
				'one',
				'',
				'two',
			]);
		});

		it('a body of three paragraphs keeps all three', () => {
			expect(cleanMessage('add: x\n\nalpha\n\nbeta\n\ngamma\n').body).toEqual([
				'alpha',
				'',
				'beta',
				'',
				'gamma',
			]);
		});
	});

	describe('boundaries', () => {
		it("a line starting with '#' is dropped", () => {
			expect(cleanMessage('subject\n\n# a comment\nkept\n').body).toEqual([
				'kept',
			]);
		});

		it("a line with '#' after leading space is kept", () => {
			expect(cleanMessage('subject\n\n  # kept\n').body).toEqual(['  # kept']);
		});

		it('the scissors line and everything below it are dropped', () => {
			expect(
				cleanMessage(
					'subject\n\nkept\n# ------------------------ >8 ------------------------\ndiff --git a/x b/x\n',
				).body,
			).toEqual(['kept']);
		});

		it('a scissors line with nothing below it still ends the message', () => {
			expect(
				cleanMessage(
					'subject\n\nkept\n# ------------------------ >8 ------------------------\n',
				).body,
			).toEqual(['kept']);
		});

		it("a '#' line above the subject is dropped before the subject is taken", () => {
			expect(
				cleanMessage('# please enter a message\nadd: a thing\n\nbody\n')
					.subject,
			).toBe('add: a thing');
		});

		it("a '#' line inside the subject paragraph is dropped and the rest joined", () => {
			expect(
				cleanMessage('first line\n# comment\nsecond line\n\nbody\n').subject,
			).toBe('first line second line');
		});

		it('a file of blank lines alone is an empty message', () => {
			expect(cleanMessage('\n\n')).toStrictEqual({
				subject: '',
				subjectLines: [],
				body: [],
			});
		});

		it('extra blank lines before the body are dropped', () => {
			expect(cleanMessage('subject\n\n\n\nbody\n').body).toEqual(['body']);
		});

		it('one extra blank line before the body is dropped', () => {
			expect(cleanMessage('subject\n\n\nbody\n').body).toEqual(['body']);
		});

		it('leading blank lines are skipped before the subject', () => {
			expect(cleanMessage('\n\nsubject\n').subject).toBe('subject');
		});

		it('a subject with no final newline is the whole message', () => {
			expect(cleanMessage('add: a thing')).toStrictEqual({
				subject: 'add: a thing',
				subjectLines: ['add: a thing'],
				body: [],
			});
		});

		it('a body with no final newline keeps its last line', () => {
			expect(cleanMessage('subject\n\nbody').body).toEqual(['body']);
		});

		it('a line of spaces after the subject ends its paragraph', () => {
			expect(cleanMessage('subject\n   \nbody\n').subjectLines).toEqual([
				'subject',
			]);
		});

		it('one leading blank line is skipped before the subject', () => {
			expect(cleanMessage('\nsubject\n').subject).toBe('subject');
		});

		it("a subject paragraph's lines are joined with single spaces", () => {
			expect(cleanMessage('first half\nsecond half\n\nbody\n').subject).toBe(
				'first half second half',
			);
		});

		it("a three-line subject paragraph's lines are all joined", () => {
			expect(cleanMessage('a\nb\nc\n\nbody\n').subject).toBe('a b c');
		});

		it("a three-line subject paragraph's lines are kept as written", () => {
			expect(cleanMessage('a\n  b\nc  \n\nbody\n').subjectLines).toEqual([
				'a',
				'  b',
				'c  ',
			]);
		});

		it('a subject paragraph with no blank line after it keeps every line', () => {
			expect(
				cleanMessage('add: a thing\nwhy it changed\nand more\n').subjectLines,
			).toEqual(['add: a thing', 'why it changed', 'and more']);
		});

		it("a '#' line inside the subject paragraph is not a subject line", () => {
			expect(
				cleanMessage('first line\n# comment\nsecond line\n\nbody\n')
					.subjectLines,
			).toEqual(['first line', 'second line']);
		});

		it('leading blank lines are not subject lines', () => {
			expect(cleanMessage('\n\nsubject\n').subjectLines).toEqual(['subject']);
		});

		it("git's editor template leaves an empty message", () => {
			expect(
				cleanMessage(
					'\n# Please enter the commit message for your changes.\n#\n',
				),
			).toStrictEqual({ subject: '', subjectLines: [], body: [] });
		});
	});
});
