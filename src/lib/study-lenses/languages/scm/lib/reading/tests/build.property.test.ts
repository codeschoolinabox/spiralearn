import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import scan from '../../lib/lexing/scan.js';
import build from '../build.js';

// A soup of the tokens a stray dot meets — brackets of both kinds, every prefix
// form, the dot itself and a symbol — joined by spaces, so `.` never lexes into
// a longer token and most sources are malformed. No string: an unterminated
// one would swallow the prefix and the dot this property places.
const TOKENS = [
	'(',
	')',
	'[',
	']',
	"'",
	'`',
	',',
	',@',
	'#;',
	'.',
	'x',
] as const;

const PREFIXES = ["'", '`', ',', ',@', '#;'] as const;

/** A source with one prefix directly before a dot, and where each one starts. */
type Placed = {
	readonly source: string;
	readonly prefixAt: number;
	readonly dotAt: number;
};

function soup(): fc.Arbitrary<string> {
	return fc
		.array(fc.constantFrom(...TOKENS), { maxLength: 12 })
		.map((tokens) => tokens.map((token) => `${token} `).join(''));
}

function placed(): fc.Arbitrary<Placed> {
	return fc
		.tuple(soup(), fc.constantFrom(...PREFIXES), soup())
		.map(([before, prefix, after]) => ({
			source: `${before}${prefix} . ${after}`,
			prefixAt: before.length,
			dotAt: before.length + prefix.length + 1,
		}));
}

function failuresAt(source: string, cause: string): readonly number[] {
	return build(scan(source).tokens, source.length)
		.failures.filter((failure) => failure.cause === cause)
		.map((failure) => failure.span.start);
}

// WHY: the examples in `build.test.ts` sample the rule; this states it over
// every context a prefix-then-dot can sit in — open, closed, spoiled and
// unclosed frames, the root, other prefixes around it. Whatever comes before,
// the prefix directly before the dot is the innermost one waiting, so the dot's
// cascade always reaches it first (`build.ts` § markDotted).
describe.skip('build — a dot reached while a prefix waits', () => {
	it('the prefix directly before a dot is refused', () => {
		fc.assert(
			fc.property(placed(), ({ source, prefixAt }) => {
				expect(failuresAt(source, 'dangling-prefix')).toContain(prefixAt);
			}),
		);
	});

	it('a dot directly after a prefix is refused', () => {
		fc.assert(
			fc.property(placed(), ({ source, dotAt }) => {
				expect(failuresAt(source, 'misplaced-dot')).toContain(dotAt);
			}),
		);
	});
});
