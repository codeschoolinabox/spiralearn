import { describe, expect, it } from 'vitest';
import judgePreflight from '../judge-preflight.mjs';

describe('judgePreflight', () => {
	describe('one', () => {
		it('push mode with act, Docker and a branch may go on', () => {
			expect(
				judgePreflight({
					mode: 'push',
					actFound: true,
					dockerAnswers: true,
					headBranch: 'main',
				}),
			).toEqual({ ok: true });
		});

		it('tree mode with act and Docker may go on', () => {
			expect(
				judgePreflight({
					mode: 'tree',
					actFound: true,
					dockerAnswers: true,
				}),
			).toEqual({ ok: true });
		});
	});

	describe('exceptions', () => {
		it('a missing act names its install', () => {
			const result = judgePreflight({
				mode: 'tree',
				actFound: false,
				dockerAnswers: true,
			});
			expect(result).toEqual({
				ok: false,
				failure: 'act is not on PATH',
				fix: 'brew install act',
			});
		});

		it('a silent Docker daemon names starting Docker', () => {
			const result = judgePreflight({
				mode: 'tree',
				actFound: true,
				dockerAnswers: false,
			});
			expect(result).toEqual({
				ok: false,
				failure: 'the Docker daemon does not answer',
				fix: 'start Docker Desktop',
			});
		});

		it('a detached HEAD in push mode is refused', () => {
			const result = judgePreflight({
				mode: 'push',
				actFound: true,
				dockerAnswers: true,
				headBranch: null,
			});
			expect(result).toEqual({
				ok: false,
				failure: 'HEAD is not on a branch',
				fix: 'check out a branch',
			});
		});
	});

	describe('boundaries', () => {
		it('act is reported before Docker when both are missing', () => {
			const result = judgePreflight({
				mode: 'push',
				actFound: false,
				dockerAnswers: false,
				headBranch: 'main',
			});
			expect(result).toMatchObject({ fix: 'brew install act' });
		});

		it('Docker is reported before a detached HEAD when both fail', () => {
			const result = judgePreflight({
				mode: 'push',
				actFound: true,
				dockerAnswers: false,
				headBranch: null,
			});
			expect(result).toMatchObject({ fix: 'start Docker Desktop' });
		});

		it('act is reported before a detached HEAD', () => {
			const result = judgePreflight({
				mode: 'push',
				actFound: false,
				dockerAnswers: true,
				headBranch: null,
			});
			expect(result).toMatchObject({ fix: 'brew install act' });
		});
	});
});
