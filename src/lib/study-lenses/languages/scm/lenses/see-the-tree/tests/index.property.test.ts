import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Embodiment } from '../../../../../contracts/embodiments/types.js';
import schemeModule from '../../../embodiments/scm/index.js';
import skim from '../../../lib/skimming/skim.js';
import seeTheTreeLens from '../index.jsx';

const snippets = () =>
	fc.record({
		source: fc.string({ maxLength: 20, unit: 'binary' }),
		lang: fc.constantFrom('scm', 'js', ''),
		goal: fc.constantFrom(undefined, 'module'),
	});

const facts = () =>
	fc.oneof(
		fc.anything(),
		fc.record({ module: fc.anything(), skim: fc.anything() }),
		fc.string({ maxLength: 20, unit: 'binary' }).map((source) => ({
			module: 'scm',
			skim: skim(source),
		})),
	);

const embodimentWith = (value: unknown) =>
	({ barringEdge: null, facts: value }) as unknown as Embodiment;

describe.skip('seeTheTreeLens.applicability — properties', () => {
	it('never opens a snippet without an embodiment', () => {
		fc.assert(
			fc.property(snippets(), (snippet) => {
				expect(seeTheTreeLens.applicability(snippet)).toBe(false);
			}),
		);
	});

	it('opens exactly the facts the Scheme module’s guard accepts', () => {
		fc.assert(
			fc.property(snippets(), facts(), (snippet, value) => {
				expect(
					seeTheTreeLens.applicability(snippet, embodimentWith(value)),
				).toBe(schemeModule.guard(value));
			}),
		);
	});

	it('opens every embodiment the Scheme module builds', () => {
		fc.assert(
			fc.property(fc.string({ maxLength: 40, unit: 'binary' }), (source) => {
				const snippet = { source, lang: 'scm', goal: undefined } as const;
				expect(
					seeTheTreeLens.applicability(
						snippet,
						schemeModule.build(snippet) as Embodiment,
					),
				).toBe(true);
			}),
		);
	});
});
