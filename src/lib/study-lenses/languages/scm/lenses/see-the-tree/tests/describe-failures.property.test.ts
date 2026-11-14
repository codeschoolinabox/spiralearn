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

const failingSources = () => sources().filter((source) => !skim(source).ok);

// What a detail line says before its note: `line L, column C:`.
function placeOf(line: string): string {
	return line.slice(0, line.indexOf(': ') + 1);
}

function noteOf(line: string): string {
	return line.slice(line.indexOf(': ') + 2);
}

function placesOf(count: number): string {
	return `${count} ${count === 1 ? 'place' : 'places'}`;
}

describe.skip('describeFailures — properties', () => {
	it('a message exactly when something failed', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { failures } = skim(source);
				expect(describeFailures(failures) === null).toBe(failures.length === 0);
			}),
		);
	});

	it('every message is neutral', () => {
		fc.assert(
			fc.property(failingSources(), (source) => {
				expect(describeFailures(skim(source).failures)?.tone).toBe('neutral');
			}),
		);
	});

	it('one detail line per failure, each naming its line and column', () => {
		fc.assert(
			fc.property(failingSources(), (source) => {
				const { failures } = skim(source);
				const lines = describeFailures(failures)?.detail?.split('\n') ?? [];
				expect(lines.map((line) => placeOf(line))).toEqual(
					failures.map(
						({ span }) =>
							`line ${span.startPosition.line}, column ${span.startPosition.column + 1}:`,
					),
				);
			}),
		);
	});

	it('every detail line carries a note after its place', () => {
		fc.assert(
			fc.property(failingSources(), (source) => {
				const lines =
					describeFailures(skim(source).failures)?.detail?.split('\n') ?? [];
				expect(lines.filter((line) => !/^\S/u.test(noteOf(line)))).toEqual([]);
			}),
		);
	});

	it('the message counts the failures', () => {
		fc.assert(
			fc.property(failingSources(), (source) => {
				const { failures } = skim(source);
				expect(describeFailures(failures)?.message).toContain(
					`found a problem in ${placesOf(failures.length)}.`,
				);
			}),
		);
	});
});
