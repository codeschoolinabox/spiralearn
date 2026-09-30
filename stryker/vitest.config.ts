import path from 'node:path';
import type { UserWorkspaceConfig } from 'vitest/config';

import workspace from '../vitest.workspace';

// WHY a directory of its own: vitest 2 auto-loads a vitest.workspace.* beside
// its config file, which would bring back the browser project. Stryker runs
// the unit project only (human ruling 2026-09-30, "Point Stryker at unit").
const unit = workspace.find(
	(project): project is UserWorkspaceConfig =>
		typeof project === 'object' &&
		!(project instanceof Promise) &&
		project.test?.name === 'unit',
);
if (unit === undefined) {
	throw new Error(
		'stryker/vitest.config.ts: vitest.workspace.ts has no "unit" project',
	);
}

// WHY narrowed to one tree (human ruling 2026-09-30, "Narrow per module"):
// Stryker's first run needs every test it loads to pass inside its sandbox,
// a copy without `.git`, so suites that call git cannot run there.
// stryker.config.mjs validates MUTATE_TESTS first; this is the backstop.
const testDirectory = process.env.MUTATE_TESTS;
if (testDirectory === undefined || testDirectory === '') {
	throw new Error('stryker/vitest.config.ts: MUTATE_TESTS is not set');
}

export default {
	...unit,
	root: path.resolve(__dirname, '..'),
	test: {
		...unit.test,
		include: [`${testDirectory.replace(/\/+$/, '')}/**/*.test.{ts,tsx}`],
	},
};
