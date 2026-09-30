import path from 'node:path';
import type { UserWorkspaceConfig } from 'vitest/config';

import workspace from '../vitest.workspace';

// WHY a directory of its own: vitest 2 auto-loads a vitest.workspace.* beside
// its config file, which would bring back the browser project. Stryker runs
// the unit project only (npm run test:mutate).
const unit = workspace[0] as UserWorkspaceConfig;

// WHY narrowed to one tree: Stryker's first run needs every test it loads to
// pass inside its sandbox copy, which is not a git repository and lacks
// gitignored files, so suites that read git or those files cannot run there.
const testDirectory = process.env.MUTATE_TESTS;
if (testDirectory === undefined || testDirectory === '') {
	throw new Error(
		'test:mutate needs MUTATE_TESTS, the directory whose tests cover the mutated files, e.g. MUTATE_TESTS=scripts/lib/ci-act npm run test:mutate -- --mutate scripts/lib/ci-act/exit-code-from-act.mjs',
	);
}

export default {
	...unit,
	root: path.resolve(__dirname, '..'),
	test: {
		...unit.test,
		include: [`${testDirectory}/**/*.test.{ts,tsx}`],
	},
};
