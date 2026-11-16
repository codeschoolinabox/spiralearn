import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeMakeFacts from '../judge-make-facts.mjs';
import planHookCopy from '../plan-hook-copy.mjs';

const EXCLUDE_NOTICE =
	"notice: the shared tree's .claude/settings.local.json lacks the governance exclude, so a session launched there that reads under .worktrees/ also loads this worktree's CLAUDE.md and AGENTS.md; the line is the human's to add (scripts/README.md § Agent worktrees, governance exclude)";

const ORDER = [
	'bad-name',
	'nested',
	'detached',
	'not-ignored',
	'branch-exists',
	'path-exists',
	'no-install',
];

function factsArbitrary() {
	// MakeFacts' own invariant: baseSha is null exactly when baseRef is.
	return fc
		.record({
			branch: fc.stringMatching(/^[A-Za-z0-9_][A-Za-z0-9._-]{0,10}$/),
			isValidName: fc.boolean(),
			topLevel: fc.constantFrom(
				'/r',
				'/Users/h/repo',
				'/a/.worktrees/b',
				'/a/.worktrees-old/b',
				'/a/.worktrees',
				'/',
			),
			base: fc.option(
				fc.record({
					baseRef: fc.constantFrom('refs/heads/main', 'refs/heads/team/x'),
					baseSha: fc.stringMatching(/^[0-9a-f]{40}$/),
				}),
			),
			ignoreSource: fc.option(
				fc.constantFrom(
					'.gitignore',
					'.git/info/exclude',
					'/h/.config/git/ignore',
					'.worktrees/.gitignore',
				),
			),
			branchExists: fc.boolean(),
			pathExists: fc.boolean(),
			baseModuleEntries: fc.option(
				fc.array(fc.constantFrom('.bin', 'vitest', '@types'), { maxLength: 3 }),
			),
			hasExclude: fc.boolean(),
			hooksPath: fc.constant(null),
			baseHookEntries: fc.constant(null),
		})
		.map(({ base, ...rest }) => ({
			...rest,
			baseRef: base?.baseRef ?? null,
			baseSha: base?.baseSha ?? null,
		}));
}

function readyFactsArbitrary() {
	// Facts no refusal applies to, so the notice is judged on every run.
	return fc.record({
		branch: fc.stringMatching(/^[A-Za-z0-9_][A-Za-z0-9._-]{0,10}$/),
		isValidName: fc.constant(true),
		topLevel: fc.constantFrom(
			'/r',
			'/Users/h/repo',
			'/a/.worktrees-old/b',
			'/',
		),
		baseRef: fc.constantFrom('refs/heads/main', 'refs/heads/team/x'),
		baseSha: fc.stringMatching(/^[0-9a-f]{40}$/),
		ignoreSource: fc.constant('.gitignore'),
		branchExists: fc.constant(false),
		pathExists: fc.constant(false),
		baseModuleEntries: fc.array(fc.constantFrom('.bin', 'vitest', '@types'), {
			maxLength: 3,
		}),
		hasExclude: fc.boolean(),
		hooksPath: fc.constant(null),
		baseHookEntries: fc.constant(null),
	});
}

function applies(facts: {
	isValidName: boolean;
	topLevel: string;
	baseRef: string | null;
	ignoreSource: string | null;
	branchExists: boolean;
	pathExists: boolean;
	baseModuleEntries: readonly string[] | null;
}) {
	return {
		'bad-name': !facts.isValidName,
		nested: facts.topLevel.includes('/.worktrees/'),
		detached: facts.baseRef === null,
		'not-ignored': facts.ignoreSource !== '.gitignore',
		'branch-exists': facts.branchExists,
		'path-exists': facts.pathExists,
		'no-install': facts.baseModuleEntries === null,
	};
}

describe('judgeMakeFacts', () => {
	it('lists each refusal exactly when its condition holds, in the fixed order', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const conditions = applies(facts);
				const expected = ORDER.filter(
					(kind) => conditions[kind as keyof typeof conditions],
				);
				const judgement = judgeMakeFacts(facts);
				expect(
					judgement.kind === 'refused'
						? judgement.refusals.map((refusal) => refusal.kind)
						: [],
				).toEqual(expected);
			}),
		);
	});

	it('is ready exactly when no condition holds', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const none = !Object.values(applies(facts)).includes(true);
				expect(judgeMakeFacts(facts).kind).toBe(none ? 'ready' : 'refused');
			}),
		);
	});

	it('gives one notice exactly when ready without the exclude', () => {
		fc.assert(
			fc.property(readyFactsArbitrary(), (facts) => {
				expect(judgeMakeFacts(facts)).toEqual({
					kind: 'ready',
					notices: facts.hasExclude ? [] : [expect.any(String)],
				});
			}),
		);
	});

	it.skip("lists the exclude notice, then the hook plan's, each exactly when it applies", () => {
		fc.assert(
			fc.property(
				readyFactsArbitrary(),
				fc.option(fc.constantFrom('.husky/_', 'hooks', '/abs', '../h')),
				fc.option(
					fc.array(fc.constantFrom('h', 'pre-commit'), { maxLength: 2 }),
				),
				(base, hooksPath, baseHookEntries) => {
					const facts = { ...base, hooksPath, baseHookEntries };
					const plan = planHookCopy(hooksPath, baseHookEntries);
					const expected = [
						...(facts.hasExclude ? [] : [EXCLUDE_NOTICE]),
						...(plan.kind === 'uncopied' ? [plan.notice] : []),
					];
					expect(judgeMakeFacts(facts)).toEqual({
						kind: 'ready',
						notices: expected,
					});
				},
			),
		);
	});

	it('gives every refusal a non-empty failure and fix', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const judgement = judgeMakeFacts(facts);
				fc.pre(judgement.kind === 'refused');
				expect(
					judgement.refusals.every(
						(refusal) => refusal.failure !== '' && refusal.fix !== '',
					),
				).toBe(true);
			}),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const before = structuredClone(facts);
				judgeMakeFacts(facts);
				expect(facts).toEqual(before);
			}),
		);
	});
});
