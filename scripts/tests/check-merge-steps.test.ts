import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

import MERGE_STEPS from '../lib/check-merge/merge-steps.mjs';
import RUN_SETTINGS from '../lib/ci-act/run-settings.mjs';
import HOOK_SETTINGS from '../lib/pre-push/hook-settings.mjs';

// WHY this test: the merge steps are a fixed list, not read from ci.yml at a
// run (scripts/README.md § Merge check), so this is what keeps the two in
// step. It reads the dry run's job (RUN_SETTINGS.job) with the yaml parser,
// not the pre-push hook's own ci.yml reader, which is a stub.
describe('the merge steps, against this repository’s ci.yml', () => {
	it.skip('no run step is one ci.yml lets fail', () => {
		expect(readRunSteps().filter((step) => step.continueOnError)).toEqual([]);
	});

	it('npm run lint is the only run step ci.yml lets fail', () => {
		expect(
			readRunSteps()
				.filter((step) => step.continueOnError)
				.map((step) => step.command),
		).toEqual([['npm', 'run', 'lint']]);
	});

	it('every excluded command is one of the job’s run steps', () => {
		expect(readRunSteps().map((step) => step.command)).toEqual(
			expect.arrayContaining(
				HOOK_SETTINGS.excludedCommands.map((command) => [...command]),
			),
		);
	});

	it('equal the job’s run steps, in order, less the excluded commands and the steps it lets fail', () => {
		expect(MERGE_STEPS.map((step) => [...step.command])).toEqual(
			readRunSteps()
				.filter((step) => !step.continueOnError)
				.map((step) => step.command)
				.filter(
					(command) =>
						!HOOK_SETTINGS.excludedCommands.some(
							(excluded) => excluded.join(' ') === command.join(' '),
						),
				),
		);
	});

	it('are every one blocking', () => {
		expect(MERGE_STEPS.every((step) => step.blocking)).toBe(true);
	});
});

type WorkflowStep = { run?: unknown; 'continue-on-error'?: unknown };

function readRunSteps(): { command: string[]; continueOnError: boolean }[] {
	const workflow = parse(
		readFileSync(
			path.resolve(__dirname, '..', '..', RUN_SETTINGS.workflow),
			'utf8',
		),
	) as { jobs: Record<string, { steps: WorkflowStep[] }> };
	return workflow.jobs[RUN_SETTINGS.job].steps
		.filter((step) => typeof step.run === 'string')
		.map((step) => ({
			command: String(step.run).trim().split(/\s+/),
			continueOnError: step['continue-on-error'] === true,
		}));
}
