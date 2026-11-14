import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		alias: {
			'@utils': path.resolve(__dirname, 'src/lib/utils'),
		},
	},
	test: {
		include: ['src/lib/**/*.test.ts'],
		environment: 'node',
		// Why custom: process tests spawn `node scripts/<entry>.mjs` children,
		// which the stock v8 provider never sees; this module counts what those
		// children ran, from their own v8 dumps, for files no test loads
		// in-process (scripts/DOCS.md § Child-process coverage). It loads only
		// on `--coverage` runs. Why here: vitest 2 gives every workspace project
		// the root config's coverage, the browser one included (scripts/README.md
		// § Child-process coverage, its stated limits).
		coverage: {
			provider: 'custom',
			customProviderModule:
				'./scripts/lib/child-coverage/child-coverage-module.mjs',
		},
	},
});
