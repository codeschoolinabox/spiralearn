import { describe, expect, it } from 'vitest';
import parseCommitObject from '../parse-commit-object.mjs';

describe('parseCommitObject', () => {
	describe('zero', () => {
		it('a root commit → no parents', () => {
			expect(
				parseCommitObject(
					`tree ${TREE}\nauthor a <a@x> 1 +0000\ncommitter a <a@x> 1 +0000\n\nroot\n`,
				).parents,
			).toEqual([]);
		});

		it('an object ending at the empty line → an empty message', () => {
			expect(
				parseCommitObject(`tree ${TREE}\nparent ${P1}\n\n`).rawMessage,
			).toBe('');
		});
	});

	describe('one', () => {
		it('one parent → that parent', () => {
			expect(
				parseCommitObject(
					`tree ${TREE}\nparent ${P1}\nauthor a <a@x> 1 +0000\n\nsubject\n`,
				).parents,
			).toEqual([P1]);
		});

		it('the message → everything after the first empty line, as written', () => {
			expect(
				parseCommitObject(
					`tree ${TREE}\nparent ${P1}\n\nsubject\n\nbody line\n  indented\n`,
				).rawMessage,
			).toBe('subject\n\nbody line\n  indented\n');
		});
	});

	describe('many', () => {
		it('a merge → both parents, in order', () => {
			expect(
				parseCommitObject(`tree ${TREE}\nparent ${P1}\nparent ${P2}\n\nm\n`)
					.parents,
			).toEqual([P1, P2]);
		});
	});

	describe('boundaries', () => {
		it("a signature's blank line, a single space, does not end the headers", () => {
			expect(
				parseCommitObject(
					`tree ${TREE}\nparent ${P1}\ngpgsig -----BEGIN PGP SIGNATURE-----\n \n iQEz\n -----END PGP SIGNATURE-----\n\nsigned subject\n`,
				).rawMessage,
			).toBe('signed subject\n');
		});

		it('a continuation line naming a parent is not a parent', () => {
			expect(
				parseCommitObject(
					`tree ${TREE}\nparent ${P1}\nmergetag object ${P2}\n parent ${P2}\n\nm\n`,
				).parents,
			).toEqual([P1]);
		});

		it('a message line opening "parent " is message, not a parent', () => {
			expect(
				parseCommitObject(`tree ${TREE}\n\nparent ${P2}\n`).parents,
			).toEqual([]);
		});

		it('a message opening with an empty line → kept whole, its first line feed included', () => {
			expect(parseCommitObject(`tree ${TREE}\n\n\nm`).rawMessage).toBe('\nm');
		});

		it('an empty first line → no headers, the message after its line feed', () => {
			expect(parseCommitObject('\nsubject\n').rawMessage).toBe('subject\n');
		});

		it('a second empty line inside the message is kept', () => {
			expect(parseCommitObject(`tree ${TREE}\n\na\n\n\nb`).rawMessage).toBe(
				'a\n\n\nb',
			);
		});
	});

	describe('errors', () => {
		it('no empty line → throws an Error', () => {
			expect(() => parseCommitObject(`tree ${TREE}\nparent ${P1}\n`)).toThrow(
				Error,
			);
		});

		it('a parent that is no full object name → throws an Error', () => {
			expect(() =>
				parseCommitObject(`tree ${TREE}\nparent abc123\n\nm\n`),
			).toThrow(Error);
		});

		it('a parent line with more after the name → throws an Error', () => {
			expect(() =>
				parseCommitObject(`tree ${TREE}\nparent ${P1} extra\n\nm\n`),
			).toThrow(Error);
		});

		it('a parent of 41 hex characters → throws an Error', () => {
			expect(() =>
				parseCommitObject(`tree ${TREE}\nparent ${P1}1\n\nm\n`),
			).toThrow(Error);
		});

		it('a bad second parent → throws an Error', () => {
			expect(() =>
				parseCommitObject(`tree ${TREE}\nparent ${P1}\nparent xyz\n\nm\n`),
			).toThrow(Error);
		});

		it('an upper-case parent → throws an Error', () => {
			expect(() =>
				parseCommitObject(`tree ${TREE}\nparent ${P2.toUpperCase()}\n\nm\n`),
			).toThrow(Error);
		});
	});
});

const TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';
const P1 = '1111111111111111111111111111111111111111';
const P2 = 'abcdefabcdefabcdefabcdefabcdefabcdefabcd';
