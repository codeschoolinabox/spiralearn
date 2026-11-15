import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp, SexpPath, SexpSequence } from '../skimming/types.js';

import isMintedPath from './is-minted-path.js';
import walkSexps from './walk-sexps.js';

function trees(): fc.Arbitrary<SexpSequence> {
	const { sexp } = fc.letrec<{ sexp: Sexp }>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			fc.constantFrom('a', '12', '()'),
			fc.array(tie('sexp'), { maxLength: 12 }),
		),
	}));
	return fc.array(sexp, { minLength: 1, maxLength: 12 });
}

function pathsOf(tree: SexpSequence): SexpPath[] {
	const paths: SexpPath[] = [];
	walkSexps(tree, (_sexp, path) => paths.push(path));
	return paths;
}

describe('isMintedPath', () => {
	it('every path walkSexps mints is minted', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				expect(pathsOf(tree).every((path) => isMintedPath(path))).toBe(true);
			}),
		);
	});

	it('`$` followed by steps of natural numbers is minted', () => {
		fc.assert(
			fc.property(fc.array(fc.nat(), { minLength: 1 }), (indices) => {
				expect(isMintedPath(`$.${indices.join('.')}`)).toBe(true);
			}),
		);
	});

	it('a minted path with a trailing dot is not minted', () => {
		fc.assert(
			fc.property(fc.array(fc.nat(), { minLength: 1 }), (indices) => {
				expect(isMintedPath(`$.${indices.join('.')}.`)).toBe(false);
			}),
		);
	});

	it('any string without a leading `$` is not minted', () => {
		fc.assert(
			fc.property(
				fc.string({ unit: 'binary' }).filter((text) => !text.startsWith('$')),
				(text) => {
					expect(isMintedPath(text)).toBe(false);
				},
			),
		);
	});

	it('never throws, whatever string it is handed', () => {
		fc.assert(
			fc.property(fc.string({ unit: 'binary' }), (text) => {
				expect(() => isMintedPath(text)).not.toThrow();
			}),
		);
	});
});
