import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import planHookCopy from '../plan-hook-copy.mjs';

const SEGMENT = fc.stringMatching(/^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,6}$/);
const ENTRIES = fc.array(SEGMENT, { maxLength: 4 });
const PLAIN = fc
	.array(SEGMENT, { minLength: 1, maxLength: 3 })
	.map((parts) => parts.join('/'));

const OUTSIDE = (hooksPath: string) =>
	`notice: git hooks will not run in this worktree: core.hooksPath, ${hooksPath}, is relative but holds an empty, "." or ".." segment, so make copies nothing (scripts/README.md § Agent worktrees, hooks copy)`;

describe('planHookCopy', () => {
	it.skip('a path starting with / or ~ is none, whatever the entries', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('/', '~'),
				fc.string({ maxLength: 8 }),
				fc.option(ENTRIES),
				(lead, rest, entries) => {
					expect(planHookCopy(`${lead}${rest}`, entries)).toEqual({
						kind: 'none',
					});
				},
			),
		);
	});

	it.skip('a plain path, a trailing slash or not, copies its entries as given', () => {
		fc.assert(
			fc.property(PLAIN, fc.boolean(), ENTRIES, (folder, slash, entries) => {
				expect(planHookCopy(slash ? `${folder}/` : folder, entries)).toEqual({
					kind: 'copy',
					folder,
					entries,
				});
			}),
		);
	});

	it.skip('a . or .. segment spliced in anywhere is the outside notice, entries or none', () => {
		fc.assert(
			fc.property(
				fc.array(SEGMENT, { maxLength: 3 }),
				// WHY not the empty segment here: spliced first it makes an absolute
				// path and spliced last a trailing slash; the unit suite pins `a//b`.
				fc.constantFrom('.', '..'),
				fc.nat(),
				fc.option(ENTRIES),
				(parts, bad, at, entries) => {
					const index = at % (parts.length + 1);
					const hooksPath = [
						...parts.slice(0, index),
						bad,
						...parts.slice(index),
					].join('/');
					expect(planHookCopy(hooksPath, entries)).toEqual({
						kind: 'uncopied',
						notice: OUTSIDE(hooksPath),
					});
				},
			),
		);
	});

	it.skip('one entry that is not one path segment throws, whatever the path', () => {
		fc.assert(
			fc.property(
				fc.option(fc.oneof(PLAIN, fc.constant('/abs'), fc.constant('..'))),
				ENTRIES,
				fc.constantFrom('', '.', '..', 'a/b', 'a\u0000b'),
				fc.nat(),
				(hooksPath, entries, bad, at) => {
					const index = at % (entries.length + 1);
					const withBad = [
						...entries.slice(0, index),
						bad,
						...entries.slice(index),
					];
					expect(() => planHookCopy(hooksPath, withBad)).toThrow(TypeError);
				},
			),
		);
	});
});
