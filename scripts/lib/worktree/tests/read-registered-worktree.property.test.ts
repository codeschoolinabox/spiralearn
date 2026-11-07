import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import readRegisteredWorktree from '../read-registered-worktree.mjs';

const TOP = '/Users/h/repo';
const TARGET_BRANCH = 'x';
const TARGET = `${TOP}/.worktrees/${TARGET_BRANCH}`;
const NUL = '\u0000';

type GeneratedRecord = {
	path: string;
	ref: string | null;
	lockReason: string | null;
	prunable: boolean;
};

function nameArbitrary() {
	return fc.stringMatching(/^[A-Za-z0-9][A-Za-z0-9._-]{0,6}$/);
}

/** Any text but NUL, line breaks and carriage returns included. */
function textArbitrary() {
	return fc
		.string({ unit: 'binary', maxLength: 12 })
		.map((text) => text.replaceAll(NUL, ''));
}

function recordArbitrary(path: fc.Arbitrary<string>) {
	return fc.record({
		path,
		ref: fc.option(
			fc.oneof(
				nameArbitrary().map((name) => `refs/heads/${name}`),
				textArbitrary().map((text) => `refs/${text}`),
			),
		),
		lockReason: fc.option(fc.oneof(fc.constant(''), textArbitrary())),
		prunable: fc.boolean(),
	});
}

// Never the target: another name, a near miss of it, another top level, or a
// path holding any text.
function otherPathArbitrary() {
	return fc
		.oneof(
			nameArbitrary().map((name) => `${TOP}/.worktrees/${name}`),
			nameArbitrary().map((name) => `${TARGET}${name}`),
			nameArbitrary().map((name) => `${TARGET}/${name}`),
			nameArbitrary().map((name) => `/Users/h/other/.worktrees/${name}`),
			textArbitrary(),
		)
		.filter((path) => path !== TARGET);
}

function attributes(record: GeneratedRecord) {
	return [
		`worktree ${record.path}`,
		'HEAD 1111111111111111111111111111111111111111',
		record.ref === null ? 'detached' : `branch ${record.ref}`,
		...(record.lockReason === null
			? []
			: [record.lockReason === '' ? 'locked' : `locked ${record.lockReason}`]),
		...(record.prunable
			? ['prunable gitdir file points to non-existent location']
			: []),
	];
}

function listing(records: readonly GeneratedRecord[]) {
	return records
		.map((record) => `${attributes(record).join(NUL)}${NUL}${NUL}`)
		.join('');
}

/** Other records, and the target's record placed at any index among them. */
function listingArbitrary() {
	return fc
		.record({
			others: fc.array(recordArbitrary(otherPathArbitrary()), { maxLength: 5 }),
			target: fc.option(recordArbitrary(fc.constant(TARGET))),
			at: fc.nat(),
		})
		.map(({ others, target, at }) => {
			const index = others.length === 0 ? 0 : at % (others.length + 1);
			const records =
				target === null
					? others
					: [...others.slice(0, index), target, ...others.slice(index)];
			return { others, target, records };
		});
}

describe.skip('readRegisteredWorktree', () => {
	it('registered iff a record stands at the target path', () => {
		fc.assert(
			fc.property(listingArbitrary(), ({ target, records }) => {
				expect(
					readRegisteredWorktree(listing(records), TOP, TARGET_BRANCH)
						.isRegistered,
				).toBe(target !== null);
			}),
		);
	});

	it('where one does, its ref and lock read back exactly', () => {
		fc.assert(
			fc.property(listingArbitrary(), ({ target, records }) => {
				fc.pre(target !== null);
				expect(
					readRegisteredWorktree(listing(records), TOP, TARGET_BRANCH),
				).toEqual({
					isRegistered: true,
					worktreeBranchRef: target?.ref ?? null,
					isLocked: target?.lockReason !== null,
				});
			}),
		);
	});

	it('where none does, the three co-varying values', () => {
		fc.assert(
			fc.property(listingArbitrary(), ({ target, records }) => {
				fc.pre(target === null);
				expect(
					readRegisteredWorktree(listing(records), TOP, TARGET_BRANCH),
				).toEqual({
					isRegistered: false,
					worktreeBranchRef: null,
					isLocked: false,
				});
			}),
		);
	});

	it("the other records' order and content never change the result", () => {
		fc.assert(
			fc.property(
				listingArbitrary(),
				fc.array(recordArbitrary(otherPathArbitrary()), { maxLength: 5 }),
				({ target }, replacements) => {
					const alone = target === null ? [] : [target];
					const crowded =
						target === null
							? replacements
							: [...replacements].reverse().concat(target);
					expect(
						readRegisteredWorktree(listing(crowded), TOP, TARGET_BRANCH),
					).toEqual(readRegisteredWorktree(listing(alone), TOP, TARGET_BRANCH));
				},
			),
		);
	});
});
