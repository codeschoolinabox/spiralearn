import { describe, expect, it } from 'vitest';
import readFallbackSteps from '../read-fallback-steps.mjs';

describe('readFallbackSteps', () => {
	describe('zero', () => {
		it.skip('a job with no run steps has no steps', () => {
			expect(
				readFallbackSteps(
					workflow(['      - uses: actions/checkout@v4']),
					'validate',
					NONE,
				),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('a one-line run step is a blocking step', () => {
			expect(
				readFallbackSteps(
					workflow(['      - run: npm run build']),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});
	});

	describe('many', () => {
		it.skip('run steps keep the job’s order, uses steps left out', () => {
			expect(
				readFallbackSteps(
					workflow([
						'      - uses: actions/setup-node@v4',
						'        with:',
						"          node-version: '22'",
						'      - run: npm ci',
						'      - run: npm run typecheck',
					]),
					'validate',
					NONE,
				),
			).toEqual([
				{ command: ['npm', 'ci'], blocking: true },
				{ command: ['npm', 'run', 'typecheck'], blocking: true },
			]);
		});
	});

	describe('boundaries', () => {
		it.skip('continue-on-error: true under a run step makes it not blocking', () => {
			expect(
				readFallbackSteps(
					workflow([
						'      - run: npm run lint',
						'        continue-on-error: true',
					]),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'lint'], blocking: false }]);
		});

		it.skip('comment lines between steps are ignored', () => {
			expect(
				readFallbackSteps(
					workflow(['      # a note', '      - run: npm run build']),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('a column-0 comment is read past', () => {
			expect(
				readFallbackSteps(
					['# a note', workflow(['      - run: npm run build'])].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('name, on and runs-on around the steps are read past', () => {
			expect(
				readFallbackSteps(
					[
						'name: CI',
						'on:',
						'  push:',
						'    branches: [main] # a note',
						'jobs:',
						'  validate:',
						'    runs-on: ubuntu-latest',
						'    steps:',
						'      - run: npm run build',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('a workflow-level permissions block is read past', () => {
			expect(
				readFallbackSteps(
					[
						'permissions:',
						'  contents: read',
						workflow(['      - run: npm run build']),
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('a job-level permissions block is read past', () => {
			expect(
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    permissions:',
						'      contents: read',
						'    steps:',
						'      - run: npm run build',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('a comment at the end of a read-past key is read past', () => {
			expect(
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    runs-on: ubuntu-latest # a note',
						'    steps:',
						'      - run: npm run build',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('an unlisted job-level key is read past', () => {
			expect(
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    timeout-minutes: 10',
						'    steps:',
						'      - run: npm run build',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('an indented comment between job keys is read past', () => {
			expect(
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    runs-on: ubuntu-latest',
						'    # a note',
						'    steps:',
						'      - run: npm run build',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('a comment line between a run step and its key is read past', () => {
			expect(
				readFallbackSteps(
					workflow([
						'      - run: npm run lint',
						'        # lint debt burns down',
						'        continue-on-error: true',
					]),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'lint'], blocking: false }]);
		});

		it.skip('a comment at the end of a uses line is read past', () => {
			expect(
				readFallbackSteps(
					workflow([
						'      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0',
						'        with:',
						'          persist-credentials: false # a note',
						'      - run: npm run build',
					]),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('an excluded command is left out', () => {
			expect(
				readFallbackSteps(
					workflow(['      - run: npm ci', '      - run: npm run build']),
					'validate',
					[['npm', 'ci']],
				),
			).toEqual([{ command: ['npm', 'run', 'build'], blocking: true }]);
		});

		it.skip('an exclusion matches a whole command only', () => {
			expect(
				readFallbackSteps(
					workflow(['      - run: npm ci --silent']),
					'validate',
					[['npm', 'ci']],
				),
			).toEqual([{ command: ['npm', 'ci', '--silent'], blocking: true }]);
		});
	});

	describe('exceptions', () => {
		it.skip('a run block throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - run: |', '          npm ci']),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a run under a named step throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - name: build', '        run: npm run build']),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a token that needs a shell throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - run: npm test && npm run build']),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a comment at the end of a key under a run step throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow([
						'      - run: npm run lint',
						'        continue-on-error: true # lint debt',
					]),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a comment at the end of steps: throws', () => {
			expect(() =>
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    steps: # a note',
						'      - run: npm run build',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a comment at the end of a run line throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - run: npm run build # a note']),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a quoted token throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - run: echo "a b"']),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('another key under a run step throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - run: npm test', '        env:', '          A: b']),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('continue-on-error that is not true throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow([
						'      - run: npm run lint',
						'        continue-on-error: false',
					]),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('continue-on-error under a uses step throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow([
						'      - uses: actions/checkout@v4',
						'        continue-on-error: true',
					]),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a named uses step throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow([
						'      - name: Checkout',
						'        uses: actions/checkout@v4',
					]),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a key under a uses step other than with throws', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - uses: actions/checkout@v4', '        if: false']),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a workflow-level env throws', () => {
			expect(() =>
				readFallbackSteps(
					['env:', '  A: b', workflow(['      - run: npm test'])].join('\n'),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a job-level defaults throws', () => {
			expect(() =>
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    defaults:',
						'      run:',
						'        shell: bash',
						'    steps:',
						'      - run: npm test',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a job-level if throws', () => {
			expect(() =>
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    if: false',
						'    steps:',
						'      - run: npm test',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('a workflow-level defaults throws', () => {
			expect(() =>
				readFallbackSteps(
					[
						'defaults:',
						'  run:',
						'    shell: bash',
						workflow(['      - run: npm test']),
					].join('\n'),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip.each(['container: node:22', 'services: {}', 'strategy: {}'])(
			'a job-level %s throws',
			(key) => {
				expect(() =>
					readFallbackSteps(
						[
							'jobs:',
							'  validate:',
							`    ${key}`,
							'    steps:',
							'      - run: npm test',
							'',
						].join('\n'),
						'validate',
						NONE,
					),
				).toThrow();
			},
		);

		it.skip('a job-level env throws', () => {
			expect(() =>
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    env:',
						'      A: b',
						'    steps:',
						'      - run: npm test',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toThrow();
		});

		it.skip('another job’s run steps are not read', () => {
			expect(
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    steps:',
						'      - run: npm test',
						'  other:',
						'    steps:',
						'      - run: npm run deploy',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'test'], blocking: true }]);
		});

		it.skip('a denied key in another job is not read', () => {
			expect(
				readFallbackSteps(
					[
						'jobs:',
						'  validate:',
						'    steps:',
						'      - run: npm test',
						'  other:',
						'    env:',
						'      A: b',
						'    steps:',
						'      - run: npm run deploy',
						'',
					].join('\n'),
					'validate',
					NONE,
				),
			).toEqual([{ command: ['npm', 'test'], blocking: true }]);
		});

		it.skip('a workflow without the named job throws', () => {
			expect(() =>
				readFallbackSteps(workflow(['      - run: npm test']), 'nope', NONE),
			).toThrow();
		});

		it.skip('the error names the line', () => {
			expect(() =>
				readFallbackSteps(
					workflow(['      - run: npm test && npm run build']),
					'validate',
					NONE,
				),
			).toThrow('npm test && npm run build');
		});
	});
});

// The steps wrapped in a one-job workflow named `validate`.
function workflow(steps: string[]): string {
	return ['jobs:', '  validate:', '    steps:', ...steps, ''].join('\n');
}

const NONE: string[][] = [];
