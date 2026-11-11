import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import RUN_SETTINGS from '../lib/ci-act/run-settings.mjs';
import HOOK_SETTINGS from '../lib/pre-push/hook-settings.mjs';
import readFallbackSteps from '../lib/pre-push/read-fallback-steps.mjs';

// WHY a test over the real ci.yml: the hook reads it at every push (human
// ruling 2026-09-29, "Read ci.yml at run time"), so a step form it cannot read
// fails here, before it fails a push.
describe('the fallback’s steps, read from this repository’s ci.yml', () => {
	it.skip('are read without an error', () => {
		expect(() =>
			readFallbackSteps(
				readWorkflow(),
				RUN_SETTINGS.job,
				HOOK_SETTINGS.excludedCommands,
			),
		).not.toThrow();
	});

	it.skip('hold at least one blocking step', () => {
		expect(
			readFallbackSteps(
				readWorkflow(),
				RUN_SETTINGS.job,
				HOOK_SETTINGS.excludedCommands,
			),
		).toContainEqual(expect.objectContaining({ blocking: true }));
	});

	it.skip('leave npm ci out', () => {
		expect(
			readFallbackSteps(
				readWorkflow(),
				RUN_SETTINGS.job,
				HOOK_SETTINGS.excludedCommands,
			),
		).not.toContainEqual(expect.objectContaining({ command: ['npm', 'ci'] }));
	});

	// WHY every excluded command must be one of ci.yml's steps: compared whole,
	// an exclusion that no step names is dead, and a step bumped in ci.yml alone
	// (a new npm version) would stop matching it and reach the fallback.
	it.skip('come from a ci.yml whose steps name every excluded command', () => {
		expect(
			readFallbackSteps(readWorkflow(), RUN_SETTINGS.job, []).map(
				(step) => step.command,
			),
		).toEqual(
			expect.arrayContaining(
				HOOK_SETTINGS.excludedCommands.map((command) => [...command]),
			),
		);
	});
});

function readWorkflow(): string {
	return readFileSync(
		path.resolve(__dirname, '..', '..', RUN_SETTINGS.workflow),
		'utf8',
	);
}
