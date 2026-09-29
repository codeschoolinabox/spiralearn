import { describe, expect, it } from 'vitest';
import isolateGitEnvironment from '../isolate-git-environment.mjs';

describe('isolateGitEnvironment', () => {
	describe('zero', () => {
		it('an empty environment stays empty', () => {
			expect(isolateGitEnvironment({}, ['GIT_DIR'])).toEqual({});
		});

		it('an empty list keeps everything', () => {
			expect(isolateGitEnvironment({ GIT_DIR: '/r/.git' }, [])).toEqual({
				GIT_DIR: '/r/.git',
			});
		});
	});

	describe('one', () => {
		it('drops a listed variable and keeps an unlisted one', () => {
			expect(
				isolateGitEnvironment({ GIT_DIR: '/r/.git', PATH: '/bin' }, [
					'GIT_DIR',
				]),
			).toEqual({ PATH: '/bin' });
		});
	});

	describe('many', () => {
		it('drops every listed variable and keeps the rest', () => {
			expect(
				isolateGitEnvironment(
					{
						GIT_DIR: '/r/.git',
						GIT_INDEX_FILE: '/r/.git/index',
						GIT_OBJECT_DIRECTORY: '/r/.git/objects',
						GIT_CONFIG_GLOBAL: '/dev/null',
						PATH: '/bin',
					},
					[
						'GIT_DIR',
						'GIT_INDEX_FILE',
						'GIT_OBJECT_DIRECTORY',
						'GIT_COMMON_DIR',
					],
				),
			).toEqual({ GIT_CONFIG_GLOBAL: '/dev/null', PATH: '/bin' });
		});
	});

	describe('boundaries', () => {
		it('matches whole names, never a prefix', () => {
			expect(
				isolateGitEnvironment(
					{ GIT_CONFIG: '/c', GIT_CONFIG_PARAMETERS: "'k=v'" },
					['GIT_CONFIG_PARAMETERS'],
				),
			).toEqual({ GIT_CONFIG: '/c' });
		});

		it('drops a listed variable whose value is empty', () => {
			expect(isolateGitEnvironment({ GIT_DIR: '' }, ['GIT_DIR'])).toEqual({});
		});

		it('drops a listed variable whose value is undefined', () => {
			expect(
				Object.keys(isolateGitEnvironment({ GIT_DIR: undefined }, ['GIT_DIR'])),
			).toEqual([]);
		});

		it('keeps an unlisted variable whose value is undefined', () => {
			expect(
				Object.keys(isolateGitEnvironment({ PAGER: undefined }, ['GIT_DIR'])),
			).toEqual(['PAGER']);
		});
	});

	describe('interfaces', () => {
		it('leaves the given environment unchanged', () => {
			const environment = { GIT_DIR: '/r/.git' };
			isolateGitEnvironment(environment, ['GIT_DIR']);
			expect(environment).toEqual({ GIT_DIR: '/r/.git' });
		});

		it('returns a different object from the one given', () => {
			const environment = { PATH: '/bin' };
			expect(isolateGitEnvironment(environment, ['GIT_DIR'])).not.toBe(
				environment,
			);
		});
	});
});
