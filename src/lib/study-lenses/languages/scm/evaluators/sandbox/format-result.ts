import type substitution from '../substitution/index.js';
import type EvaluatorRefusal from '../types/evaluator-refusal.js';

type Handle = Exclude<
	ReturnType<(typeof substitution)['main']>,
	EvaluatorRefusal
>;
type BenchResult = Awaited<Handle['result']>;

/**
 * A settled substitution run's result as the lines of the bench's result
 * list.
 *
 * @remarks
 * The lines, in this order:
 *
 * 1. `outcome: <outcome>`
 * 2. `ok: <ok>` — `true` or `false`
 * 3. `steps taken: <stepsTaken>`
 * 4. `events: <events.length>`
 * 5. `value: <text>`, or `value: —` where `text` is `null`
 * 6. only where `error` is not `null`: `error: <error.kind>: <error.message>`
 * 7. only where `modelBreak` is not `null`:
 *    `model break: <cause> at <datumPath>`, `<datumPath>` written `—` where
 *    it is `null`
 *
 * Texts are copied whole, never escaped. The array is new and frozen; the
 * result is read, never changed.
 */
export default function formatResult(result: BenchResult): readonly string[] {
	throw new Error(`formatResult: not implemented (${result.outcome})`);
}
