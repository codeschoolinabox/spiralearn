import { describe, expect, it } from 'vitest';
import judgePreflight from '../judge-preflight.mjs';

describe('judgePreflight', () => {
	describe('one', () => {
		it.skip('push mode with act, Docker and a branch may go on', () => {
			expect(
				judgePreflight({
					mode: 'push',
					actFound: true,
					dockerAnswers: true,
					headBranch: 'main',
				}),
			).toEqual({ ok: true });
		});

		it.skip('tree mode with act and Docker may go on', () => {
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
		it.skip('a missing act names its install', () => {
			const result = judgePreflight({
				mode: 'tree',
				actFound: false,
				dockerAnswers: true,
			});
			expect(result).toMatchObject({ ok: false, fix: 'brew install act' });
		});

		it.skip('a silent Docker daemon names starting Docker', () => {
			const result = judgePreflight({
				mode: 'tree',
				actFound: true,
				dockerAnswers: false,
			});
			expect(result).toMatchObject({
				ok: false,
				fix: 'start Docker Desktop',
			});
		});

		it.skip('a detached HEAD in push mode is refused', () => {
			const result = judgePreflight({
				mode: 'push',
				actFound: true,
				dockerAnswers: true,
				headBranch: null,
			});
			expect(result).toMatchObject({ ok: false, fix: 'check out a branch' });
		});
	});

	describe('boundaries', () => {
		it.skip('act is reported before Docker when both are missing', () => {
			const result = judgePreflight({
				mode: 'push',
				actFound: false,
				dockerAnswers: false,
				headBranch: null,
			});
			expect(result).toMatchObject({ fix: 'brew install act' });
		});

		it.skip('Docker is reported before a detached HEAD when both fail', () => {
			const result = judgePreflight({
				mode: 'push',
				actFound: true,
				dockerAnswers: false,
				headBranch: null,
			});
			expect(result).toMatchObject({ fix: 'start Docker Desktop' });
		});
	});
});
