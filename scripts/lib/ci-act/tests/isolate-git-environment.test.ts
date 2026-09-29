import { describe, expect, it } from 'vitest';
import isolateGitEnvironment from '../isolate-git-environment.mjs';

describe('isolateGitEnvironment', () => {
	describe('zero', () => {
		it.skip('an empty environment stays empty', () => {
			expect(isolateGitEnvironment({}, ['GIT_DIR'])).toEqual({});
		});

		it.skip('an empty list keeps everything', () => {
			expect(isolateGitEnvironment({ GIT_DIR: '/r/.git' }, [])).toEqual({
				GIT_DIR: '/r/.git',
			});
		});
	});

	describe('many', () => {
		it.skip('drops every listed variable and keeps the rest', () => {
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

	describe('interfaces', () => {
		it.skip('leaves the given environment unchanged', () => {
			const environment = { GIT_DIR: '/r/.git' };
			isolateGitEnvironment(environment, ['GIT_DIR']);
			expect(environment).toEqual({ GIT_DIR: '/r/.git' });
		});
	});
});
