import type substitution from '../substitution/index.js';
import type EvaluatorRefusal from '../types/evaluator-refusal.js';

type Handle = Exclude<
	ReturnType<(typeof substitution)['main']>,
	EvaluatorRefusal
>;
type BenchEvent = Awaited<Handle['result']>['events'][number];

/**
 * One event of a substitution run as one line of the bench's event list.
 *
 * @remarks
 * Every line opens with `#<step> <event>`, then `<where>` — the event's
 * `datumPath`, or `—` where it is `null` — then what its kind carries, each
 * part separated by one space:
 *
 * - `form` — `#<step> form <where> <text>`.
 * - `rewrite` — `#<step> rewrite <rule> depth <depth> <where> <beforeText> → <afterText>`,
 *   the whole line indented by two spaces for each level of `depth` (none at
 *   depth 0).
 * - `define` — `#<step> define <where> <name> = <text>`.
 * - `value` — `#<step> value <where> <text>`.
 * - `modelBreak` — `#<step> modelBreak <where> <cause>`.
 * - `error` — `#<step> error <where> <failure.kind>: <failure.message>`.
 *
 * Texts are copied whole, never cut or escaped: the bench shows the line as
 * text, never as markup. Pure; reads only the event.
 */
export default function formatEvent(event: BenchEvent): string {
	throw new Error(`formatEvent: not implemented (${event.event})`);
}
