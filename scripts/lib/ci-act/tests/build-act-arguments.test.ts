import { describe, expect, it } from 'vitest';
import buildActArguments from '../build-act-arguments.mjs';

describe('buildActArguments', () => {
	describe('one', () => {
		it.skip('names the event, job, workflow, image, architecture, no pull and the empty inputs', () => {
			expect(
				buildActArguments(
					{
						workflow: '.github/workflows/ci.yml',
						job: 'validate',
						event: 'push',
						runnerImage: 'img@sha256:abc',
						architecture: 'linux/amd64',
					},
					'/dev/null',
				),
			).toEqual([
				'push',
				'-j',
				'validate',
				'-W',
				'.github/workflows/ci.yml',
				'-P',
				'ubuntu-latest=img@sha256:abc',
				'--container-architecture',
				'linux/amd64',
				'--pull=false',
				'--env-file',
				'/dev/null',
				'--secret-file',
				'/dev/null',
				'--var-file',
				'/dev/null',
			]);
		});
	});

	describe('many', () => {
		it.skip('takes every value from the settings and the empty file it is given', () => {
			expect(
				buildActArguments(
					{
						workflow: 'other.yml',
						job: 'build',
						event: 'pull_request',
						runnerImage: 'other@sha256:def',
						architecture: 'linux/arm64',
					},
					'/tmp/empty',
				),
			).toEqual([
				'pull_request',
				'-j',
				'build',
				'-W',
				'other.yml',
				'-P',
				'ubuntu-latest=other@sha256:def',
				'--container-architecture',
				'linux/arm64',
				'--pull=false',
				'--env-file',
				'/tmp/empty',
				'--secret-file',
				'/tmp/empty',
				'--var-file',
				'/tmp/empty',
			]);
		});
	});

	describe('interfaces', () => {
		it.skip('never binds the working directory', () => {
			const args = buildActArguments(
				{
					workflow: 'w.yml',
					job: 'j',
					event: 'push',
					runnerImage: 'i',
					architecture: 'a',
				},
				'/e',
			);
			expect(args).not.toContain('--bind');
		});
	});
});
