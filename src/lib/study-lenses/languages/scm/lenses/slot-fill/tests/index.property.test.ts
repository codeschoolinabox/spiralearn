import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import schemeModule from '../../../embodiments/scm/index.js';
import skim from '../../../lib/skimming/skim.js';
import slotFillLens from '../index.jsx';

const snippets = () =>
	fc.record({
		source: fc.string({ maxLength: 20 }),
		lang: fc.constantFrom('scm', 'js', ''),
		goal: fc.constantFrom(undefined, 'module'),
	});

const facts = () =>
	fc.oneof(
		fc.anything(),
		fc.record({ module: fc.anything(), skim: fc.anything() }),
		fc.string({ maxLength: 20 }).map((source) => ({
			module: 'scm',
			skim: skim(source),
		})),
	);

describe.skip('slotFillLens — properties', () => {
	it('never opens a snippet without an embodiment', () => {
		fc.assert(
			fc.property(snippets(), (snippet) => {
				expect(slotFillLens.applicability(snippet)).toBe(false);
			}),
		);
	});

	it('opens exactly the facts the Scheme module’s guard accepts', () => {
		fc.assert(
			fc.property(snippets(), facts(), (snippet, value) => {
				expect(
					slotFillLens.applicability(snippet, {
						barringEdge: null,
						facts: value,
					}),
				).toBe(schemeModule.guard(value));
			}),
		);
	});
});
