import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import skim from '../../../lib/skimming/skim.js';
import describeFailures from '../describe-failures.js';

const sources = () =>
	fc.oneof(
		fc.string({ unit: 'binary', maxLength: 30 }),
		fc
			.array(
				fc.constantFrom(
					'(',
					')',
					'[',
					']',
					' ',
					'\n',
					'a',
					'"',
					'\\q',
					"'",
					'#x',
					'#|',
				),
				{ maxLength: 16 },
			)
			.map((pieces) => pieces.join('')),
	);

describe.skip('describeFailures — properties', () => {
	it('a message exactly when something failed, always neutral', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { failures } = skim(source);
				const feedback = describeFailures(failures);
				expect(feedback === null).toBe(failures.length === 0);
				if (feedback !== null) expect(feedback.tone).toBe('neutral');
			}),
		);
	});

	it('one detail line per failure, each naming its line and column', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { failures } = skim(source);
				const lines = describeFailures(failures)?.detail?.split('\n') ?? [];
				expect(lines).toHaveLength(failures.length);
				for (const [index, failure] of failures.entries()) {
					const { line, column } = failure.span.startPosition;
					expect(lines[index]).toMatch(
						new RegExp(`^line ${line}, column ${column + 1}: \\S`, 'u'),
					);
				}
			}),
		);
	});

	it('the message counts the failures', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { failures } = skim(source);
				const message = describeFailures(failures)?.message ?? '';
				if (failures.length > 0) {
					expect(message).toContain(
						`found a problem in ${failures.length} ${failures.length === 1 ? 'place' : 'places'}.`,
					);
				}
			}),
		);
	});
});
