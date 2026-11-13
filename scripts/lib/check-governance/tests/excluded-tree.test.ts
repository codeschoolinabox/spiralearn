import { describe, expect, it } from 'vitest';
import isExcludedTree from '../excluded-tree.mjs';

describe('isExcludedTree', () => {
	it.each(['.claude/worktrees', '.claude/worktrees/scm-build-501bc6'])(
		'excludes the desktop app worktrees and what is inside: %s',
		(path) => {
			expect(isExcludedTree(path)).toBe(true);
		},
	);

	it.each(['.claude', '.claude/skills', '.claude/worktreesfoo', 'scripts'])(
		'keeps every other folder: %s',
		(path) => {
			expect(isExcludedTree(path)).toBe(false);
		},
	);
});
