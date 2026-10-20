import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeFallback from '../judge-fallback.mjs';

function stepArbitrary(blocking: fc.Arbitrary<boolean>) {
	return fc.record({
		command: fc.array(fc.stringMatching(/^[a-z:-]{1,8}$/), {
			minLength: 1,
			maxLength: 4,
		}),
		blocking,
	});
}

function passedArbitrary() {
	return fc.constant({ status: 0, signal: null });
}

function notPassedArbitrary() {
	return fc.oneof(
		fc.constant(null),
		fc.record({
			status: fc.oneof(
				fc.integer({ min: 1, max: 255 }),
				fc.integer({ min: -255, max: -1 }),
				fc.constant(null),
			),
			signal: fc.constant(null),
		}),
		fc.record({
			status: fc.oneof(
				fc.constant(null),
				fc.constant(0),
				fc.integer({ min: 1, max: 255 }),
			),
			signal: fc.constantFrom('SIGINT', 'SIGTERM', 'SIGHUP', 'SIGKILL'),
		}),
	);
}

function anyOutcomeArbitrary() {
	return fc.oneof(passedArbitrary(), notPassedArbitrary());
}

function nonBlockingArbitrary() {
	return fc.array(
		fc.record({
			step: stepArbitrary(fc.constant(false)),
			outcome: anyOutcomeArbitrary(),
		}),
		{ maxLength: 4 },
	);
}

describe.skip('judgeFallback', () => {
	it('blocking steps that all passed, with any non-blocking steps among them, exit 0', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.record({
							step: stepArbitrary(fc.constant(true)),
							outcome: passedArbitrary(),
						}),
						fc.record({
							step: stepArbitrary(fc.constant(false)),
							outcome: anyOutcomeArbitrary(),
						}),
					),
					{ minLength: 1, maxLength: 6 },
				),
				(outcomes) => {
					fc.pre(outcomes.some((outcome) => outcome.step.blocking));
					expect(judgeFallback(outcomes).exitCode).toBe(0);
				},
			),
		);
	});

	it('one blocking step that did not pass, anywhere among any steps, exits 1', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						step: stepArbitrary(fc.boolean()),
						outcome: anyOutcomeArbitrary(),
					}),
					{ maxLength: 5 },
				),
				fc.record({
					step: stepArbitrary(fc.constant(true)),
					outcome: notPassedArbitrary(),
				}),
				fc.nat(),
				(others, failing, slot) => {
					const at = slot % (others.length + 1);
					expect(
						judgeFallback([
							...others.slice(0, at),
							failing,
							...others.slice(at),
						]).exitCode,
					).toBe(1);
				},
			),
		);
	});

	it('only non-blocking steps, whatever their outcomes, exit 1', () => {
		fc.assert(
			fc.property(nonBlockingArbitrary(), (outcomes) => {
				expect(judgeFallback(outcomes).exitCode).toBe(1);
			}),
		);
	});

	it('dropping the non-blocking steps never changes the exit code', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						step: stepArbitrary(fc.boolean()),
						outcome: anyOutcomeArbitrary(),
					}),
					{ maxLength: 6 },
				),
				(outcomes) => {
					expect(judgeFallback(outcomes).exitCode).toBe(
						judgeFallback(outcomes.filter((outcome) => outcome.step.blocking))
							.exitCode,
					);
				},
			),
		);
	});

	it('gives one summary line per outcome', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						step: stepArbitrary(fc.boolean()),
						outcome: anyOutcomeArbitrary(),
					}),
					{ maxLength: 6 },
				),
				(outcomes) => {
					expect(judgeFallback(outcomes).summary).toHaveLength(outcomes.length);
				},
			),
		);
	});

	it("opens each summary line with its own step's command and a colon", () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						step: stepArbitrary(fc.boolean()),
						outcome: anyOutcomeArbitrary(),
					}),
					{ minLength: 1, maxLength: 6 },
				),
				fc.nat(),
				(outcomes, pick) => {
					const index = pick % outcomes.length;
					expect(
						judgeFallback(outcomes).summary[index].startsWith(
							`${outcomes[index].step.command.join(' ')}: `,
						),
					).toBe(true);
				},
			),
		);
	});

	it('ends a line in passed exactly when its outcome passed', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						step: stepArbitrary(fc.boolean()),
						outcome: anyOutcomeArbitrary(),
					}),
					{ minLength: 1, maxLength: 6 },
				),
				fc.nat(),
				(outcomes, pick) => {
					const index = pick % outcomes.length;
					const { outcome } = outcomes[index];
					expect(
						judgeFallback(outcomes).summary[index].endsWith(': passed'),
					).toBe(
						outcome !== null && outcome.status === 0 && outcome.signal === null,
					);
				},
			),
		);
	});

	it('ends a line in not run exactly when its step did not run', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						step: stepArbitrary(fc.boolean()),
						outcome: anyOutcomeArbitrary(),
					}),
					{ minLength: 1, maxLength: 6 },
				),
				fc.nat(),
				(outcomes, pick) => {
					const index = pick % outcomes.length;
					expect(
						judgeFallback(outcomes).summary[index].endsWith(': not run'),
					).toBe(outcomes[index].outcome === null);
				},
			),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						step: stepArbitrary(fc.boolean()),
						outcome: anyOutcomeArbitrary(),
					}),
					{ maxLength: 6 },
				),
				(outcomes) => {
					const before = structuredClone(outcomes);
					judgeFallback(outcomes);
					expect(outcomes).toEqual(before);
				},
			),
		);
	});
});
