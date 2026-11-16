import { describe, expect, it } from 'vitest';
import isInScope from '../is-in-scope.mjs';

describe('isInScope', () => {
	describe('zero', () => {
		it('the empty path is out of scope', () => {
			expect(isInScope('')).toBe(false);
		});
	});

	describe('one — each root and kind', () => {
		it.each([
			['README.md'],
			['src/lib/a/README.md'],
			['src/lib/a/DOCS.md'],
			['src/lib/a/notional-machine.md'],
			['src/lib/a/data-model.md'],
			['src/lib/a/ux/wireframes.md'],
			['src/lib/a/ux/flows/one.md'],
			['src/lib/a/b.ts'],
			['src/lib/a/b.tsx'],
			['src/lib/a/tests/b.test.ts'],
			['scripts/check-merge.mjs'],
			['scripts/lib/x/y.js'],
			['scripts/a.cjs'],
			['scripts/a.jsx'],
			['eslint-rules/rule.mjs'],
			['.claude/hooks/governance-guard.py'],
			['.claude/hooks/README.md'],
		])('%s is in scope', (path) => {
			expect(isInScope(path)).toBe(true);
		});
	});

	describe('boundaries — what is left out', () => {
		it.each([
			['DEV.md', 'a top-level document other than README.md'],
			['AGENTS.md', 'governance'],
			['.claude/skills/commit/SKILL.md', 'a skill'],
			['.claude/hooks2/x.py', 'a look-alike root'],
			['srcs/a.ts', 'a look-alike root'],
			['spiralearn/a/README.md', 'outside the four roots'],
			['src/lib/a/LOSS-LEDGER.md', 'not a module document'],
			['src/lib/a/PEDAGOGY.md', 'not a module document'],
			['src/lib/a/b.json', 'not code'],
			['src/lib/a/b.css', 'not code'],
			['src/lib/a/README.MD', 'the name compared case for case'],
			['src/lib/a/b.TS', 'the extension compared case for case'],
			['src/lib/embody--deprecated/a.ts', 'a deprecated tree'],
			[
				'src/lib/a/evaluators-deprecated/README.md',
				'deprecated inside a segment',
			],
			['scripts/lib/check-provenance/find-flags.mjs', 'the check itself'],
			['scripts/lib/check-provenance/tests/find-flags.test.ts', 'its tests'],
			['scripts/tests/check-provenance.test.ts', 'its process test'],
			['src/ux.md', 'ux as the file, not a folder above it'],
		])('%s is out of scope (%s)', (path) => {
			expect(isInScope(path)).toBe(false);
		});

		it('a ux folder at any depth counts, once above the file', () => {
			expect(isInScope('scripts/ux/a.md')).toBe(true);
			expect(isInScope('src/a/ux/b/c/d.md')).toBe(true);
		});

		it('a check-provenance name elsewhere is not exempt', () => {
			expect(isInScope('scripts/lib/other/check-provenance-like.mjs')).toBe(
				true,
			);
			expect(isInScope('src/check-provenance.ts')).toBe(true);
		});

		it('a hooks folder under another root is out of scope', () => {
			expect(isInScope('docs/hooks/a.py')).toBe(false);
			expect(isInScope('hooks/a.py')).toBe(false);
		});

		it('only a markdown file counts for a ux folder above it', () => {
			expect(isInScope('src/a/ux/b.json')).toBe(false);
			expect(isInScope('src/a/ux/b.txt')).toBe(false);
		});

		it('the check-provenance process-test exemption covers scripts/tests/ itself only', () => {
			expect(isInScope('scripts/tests/check-provenance.test.ts')).toBe(false);
			expect(isInScope('scripts/tests/other.test.ts')).toBe(true);
			expect(isInScope('scripts/tests/sub/check-provenance.test.ts')).toBe(
				true,
			);
			expect(isInScope('scripts/other/check-provenance.test.ts')).toBe(true);
			expect(isInScope('src/tests/check-provenance.test.ts')).toBe(true);
		});
	});
});
