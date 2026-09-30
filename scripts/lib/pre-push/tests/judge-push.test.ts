import { describe, expect, it } from 'vitest';
import judgePush from '../judge-push.mjs';

describe('judgePush', () => {
	describe('zero', () => {
		it.skip('no lines throws, since nothing to push is decided before', () => {
			expect(() => judgePush([], { headSha: HEAD, commitOf: {} })).toThrow();
		});
	});

	describe('one', () => {
		it.skip('main at HEAD is checked on HEAD', () => {
			expect(
				judgePush([line('refs/heads/main', HEAD, 'refs/heads/main')], {
					headSha: HEAD,
					commitOf: { [HEAD]: HEAD },
				}),
			).toEqual({ kind: 'check', headSha: HEAD });
		});
	});

	describe('many', () => {
		it.skip('several lines at HEAD are checked once', () => {
			expect(
				judgePush(
					[
						line('refs/heads/main', HEAD, 'refs/heads/main'),
						line('refs/tags/v1', TAG, 'refs/tags/v1'),
					],
					{ headSha: HEAD, commitOf: { [HEAD]: HEAD, [TAG]: HEAD } },
				),
			).toEqual({ kind: 'check', headSha: HEAD });
		});

		it.skip('one line not at HEAD refuses the whole push', () => {
			expect(
				judgePush(
					[
						line('refs/heads/main', HEAD, 'refs/heads/main'),
						line('refs/heads/side', OTHER, 'refs/heads/side'),
					],
					{ headSha: HEAD, commitOf: { [HEAD]: HEAD, [OTHER]: OTHER } },
				),
			).toMatchObject({ kind: 'refused' });
		});

		it.skip('refusals of different kinds are all named, each with its kind', () => {
			expect(
				judgePush(
					[
						line('refs/heads/a', OTHER, 'refs/heads/a'),
						line('(delete)', ZERO, 'refs/heads/b'),
					],
					{ headSha: HEAD, commitOf: { [OTHER]: OTHER } },
				),
			).toMatchObject({
				refusals: [{ kind: 'not-head' }, { kind: 'deletion' }],
			});
		});

		it.skip('every refused line is named', () => {
			expect(
				judgePush(
					[
						line('refs/heads/a', OTHER, 'refs/heads/a'),
						line('refs/heads/b', OTHER, 'refs/heads/b'),
					],
					{ headSha: HEAD, commitOf: { [OTHER]: OTHER } },
				),
			).toMatchObject({
				refusals: [
					{ remoteRef: 'refs/heads/a' },
					{ remoteRef: 'refs/heads/b' },
				],
			});
		});
	});

	describe('boundaries', () => {
		it.skip('HEAD given as the local ref, with HEAD’s object, is checked', () => {
			expect(
				judgePush([line('HEAD', HEAD, 'refs/heads/main')], {
					headSha: HEAD,
					commitOf: { [HEAD]: HEAD },
				}),
			).toEqual({ kind: 'check', headSha: HEAD });
		});

		it.skip('HEAD pushed to another branch is checked', () => {
			expect(
				judgePush([line('refs/heads/main', HEAD, 'refs/heads/side')], {
					headSha: HEAD,
					commitOf: { [HEAD]: HEAD },
				}),
			).toEqual({ kind: 'check', headSha: HEAD });
		});

		it.skip('a tag that peels to HEAD is checked', () => {
			expect(
				judgePush([line('refs/tags/v1', TAG, 'refs/tags/v1')], {
					headSha: HEAD,
					commitOf: { [TAG]: HEAD },
				}),
			).toEqual({ kind: 'check', headSha: HEAD });
		});

		it.skip('another commit is refused as not HEAD', () => {
			expect(
				judgePush([line('refs/heads/main', OTHER, 'refs/heads/main')], {
					headSha: HEAD,
					commitOf: { [OTHER]: OTHER },
				}),
			).toMatchObject({ refusals: [{ kind: 'not-head' }] });
		});

		it.skip('a tag that peels to another commit is refused as not HEAD', () => {
			expect(
				judgePush([line('refs/tags/v0', TAG, 'refs/tags/v0')], {
					headSha: HEAD,
					commitOf: { [TAG]: OTHER },
				}),
			).toMatchObject({ refusals: [{ kind: 'not-head' }] });
		});

		it.skip('an object that names no commit is refused', () => {
			expect(
				judgePush([line('refs/tags/tree', OTHER, 'refs/tags/tree')], {
					headSha: HEAD,
					commitOf: { [OTHER]: null },
				}),
			).toMatchObject({ refusals: [{ kind: 'not-a-commit' }] });
		});

		it.skip('a deletion is refused', () => {
			expect(
				judgePush([line('(delete)', ZERO, 'refs/heads/side')], {
					headSha: HEAD,
					commitOf: {},
				}),
			).toMatchObject({ refusals: [{ kind: 'deletion' }] });
		});
	});

	describe('interfaces', () => {
		it.skip('a refusal names the remote ref, what failed and its fix', () => {
			expect(
				judgePush([line('refs/heads/main', OTHER, 'refs/heads/main')], {
					headSha: HEAD,
					commitOf: { [OTHER]: OTHER },
				}),
			).toMatchObject({
				refusals: [
					{
						remoteRef: 'refs/heads/main',
						failure: expect.any(String),
						fix: expect.any(String),
					},
				],
			});
		});

		it.skip('not HEAD’s fix never suggests a checkout', () => {
			expect(
				judgePush([line('refs/heads/main', OTHER, 'refs/heads/main')], {
					headSha: HEAD,
					commitOf: { [OTHER]: OTHER },
				}),
			).toMatchObject({
				refusals: [{ fix: expect.not.stringContaining('checkout') }],
			});
		});

		it.skip('not a commit’s fix names --no-verify', () => {
			expect(
				judgePush([line('refs/tags/tree', OTHER, 'refs/tags/tree')], {
					headSha: HEAD,
					commitOf: { [OTHER]: null },
				}),
			).toMatchObject({
				refusals: [{ fix: expect.stringContaining('--no-verify') }],
			});
		});

		it.skip('a deletion’s fix names --no-verify', () => {
			expect(
				judgePush([line('(delete)', ZERO, 'refs/heads/side')], {
					headSha: HEAD,
					commitOf: {},
				}),
			).toMatchObject({
				refusals: [{ fix: expect.stringContaining('--no-verify') }],
			});
		});
	});

	describe('exceptions', () => {
		it.skip('a local object the facts do not name is refused as not a commit', () => {
			expect(
				judgePush([line('refs/heads/main', HEAD, 'refs/heads/main')], {
					headSha: HEAD,
					commitOf: {},
				}),
			).toMatchObject({ refusals: [{ kind: 'not-a-commit' }] });
		});
	});
});

function line(localRef: string, localObject: string, remoteRef: string) {
	return { localRef, localObject, remoteRef, remoteObject: ZERO };
}

const HEAD = 'a'.repeat(40);
const OTHER = 'b'.repeat(40);
const TAG = 'c'.repeat(40);
const ZERO = '0'.repeat(40);
