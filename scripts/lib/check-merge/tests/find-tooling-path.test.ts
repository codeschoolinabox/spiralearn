import { describe, expect, it } from 'vitest';
import findToolingPath from '../find-tooling-path.mjs';

describe.skip('findToolingPath', () => {
	describe('none', () => {
		it('no paths → null', () => {
			expect(findToolingPath([])).toBe(null);
		});

		it('one path under src/ → null', () => {
			expect(findToolingPath(['src/lib/a.ts'])).toBe(null);
		});

		it('several content paths → null', () => {
			expect(
				findToolingPath(['src/a.ts', 'static/img/b.png', 'docs/c.md']),
			).toBe(null);
		});
	});

	describe('each tooling root', () => {
		it.each([
			['scripts/check-merge.mjs'],
			['.claude/hooks/governance-guard.py'],
			['eslint-rules/no-x.ts'],
			['.github/workflows/ci.yml'],
			['.husky/pre-commit'],
			['vitest-stubs/jsdom-range-layout.ts'],
			['patches/some-package+1.0.0.patch'],
		])('%s → itself', (changed) => {
			expect(findToolingPath([changed])).toBe(changed);
		});

		it('a path nested deep under a root → itself', () => {
			expect(findToolingPath(['scripts/lib/a/b/c/tests/d.test.ts'])).toBe(
				'scripts/lib/a/b/c/tests/d.test.ts',
			);
		});
	});

	describe('top-level files', () => {
		it.each([
			['package.json'],
			['package-lock.json'],
			['vitest.workspace.ts'],
			['AGENTS.md'],
			['.prettierrc.json'],
			['README.md'],
		])('%s → itself', (changed) => {
			expect(findToolingPath([changed])).toBe(changed);
		});
	});

	describe('case', () => {
		it('a root in another case → the path, as given', () => {
			expect(findToolingPath(['Scripts/x.mjs'])).toBe('Scripts/x.mjs');
		});

		it('a dotted root in upper case → the path, as given', () => {
			expect(findToolingPath(['.GITHUB/workflows/ci.yml'])).toBe(
				'.GITHUB/workflows/ci.yml',
			);
		});
	});

	describe('look-alikes', () => {
		it.each([
			['scripts-old/x.mjs'],
			['.claude-x/y.md'],
			['src/scripts/x.mjs'],
			['docs/package.json'],
			['src/.github/x.yml'],
			['eslint-rules-old/a.ts'],
			['xclaude/y.md'],
			['_github/x.yml'],
		])('%s → null', (changed) => {
			expect(findToolingPath([changed])).toBe(null);
		});
	});

	describe('order', () => {
		it('the first tooling path in input order, not the first root in the list', () => {
			expect(
				findToolingPath(['src/a.ts', 'patches/p.patch', 'scripts/b.mjs']),
			).toBe('patches/p.patch');
		});

		it('a top-level file before a rooted path → the top-level file', () => {
			expect(findToolingPath(['src/a.ts', 'AGENTS.md', '.claude/x'])).toBe(
				'AGENTS.md',
			);
		});
	});
});
