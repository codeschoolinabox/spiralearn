import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import isInScope from '../is-in-scope.mjs';

const SEGMENT = fc.stringMatching(/^[a-c][a-c-]{0,5}$/);
const FOLDERS = fc.array(SEGMENT, { maxLength: 3 });
const CODE = fc.constantFrom(
	'.ts',
	'.tsx',
	'.js',
	'.jsx',
	'.mjs',
	'.cjs',
	'.py',
);

describe('isInScope', () => {
	it.skip('a code file under src/, scripts/, eslint-rules/ or .claude/hooks/ is in scope', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('src', 'scripts', 'eslint-rules', '.claude/hooks'),
				FOLDERS,
				SEGMENT,
				CODE,
				(root, folders, name, extension) => {
					const path = [root, ...folders, `${name}${extension}`].join('/');
					expect(isInScope(path)).toBe(true);
				},
			),
		);
	});

	it.skip('a segment holding deprecated puts any path out of scope', () => {
		fc.assert(
			fc.property(FOLDERS, fc.nat(), SEGMENT, (folders, at, name) => {
				const index = at % (folders.length + 1);
				const marked = [
					...folders.slice(0, index),
					`x-deprecated`,
					...folders.slice(index),
				];
				expect(isInScope(['src', ...marked, `${name}.ts`].join('/'))).toBe(
					false,
				);
			}),
		);
	});

	it.skip('a file name holding deprecated is out of scope', () => {
		fc.assert(
			fc.property(FOLDERS, SEGMENT, CODE, (folders, name, extension) => {
				expect(
					isInScope(
						['scripts', ...folders, `${name}-deprecated${extension}`].join('/'),
					),
				).toBe(false);
			}),
		);
	});

	it.skip('a path outside the four roots and not the top-level README is out of scope', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					'docs',
					'spiralearn',
					'static',
					'srcs',
					'.claude/skills',
				),
				FOLDERS,
				SEGMENT,
				CODE,
				(root, folders, name, extension) => {
					expect(
						isInScope([root, ...folders, `${name}${extension}`].join('/')),
					).toBe(false);
				},
			),
		);
	});
});
