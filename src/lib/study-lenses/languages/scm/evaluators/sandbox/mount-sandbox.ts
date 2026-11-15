import type CorpusProgram from './types/corpus-program.js';

/**
 * Mount the evaluators' bench into `host`: a program, the substitution
 * evaluator's options and bounds, Run and Stop, and what a run prints — its
 * events as they stream, then its result.
 *
 * @remarks
 * **What it reaches.** In this module, [`format-event.ts`](./format-event.ts)
 * for each event line and [`format-result.ts`](./format-result.ts) for the
 * result lines. Outside it, the reader `read`
 * ([`../../lib/reading/read.ts`](../../lib/reading/read.ts)) and the evaluator
 * `substitution` ([`../substitution/index.ts`](../substitution/index.ts), its
 * index door); the event, result and handle types are derived from
 * `typeof substitution`, the reader's failure from `ReturnType<typeof read>`.
 *
 * **What it builds** — `host`'s children are replaced, once, by these
 * controls, each found by its `aria-label`:
 *
 * - `corpus program` — a `<select>`: a first option `— type a program —`
 *   (value `''`), then one option per corpus program in `corpus`'s order,
 *   its text and value `<level>/<file>`.
 * - `source` — a `<textarea>` holding the program's text.
 * - `evaluator` — a `<p>` reading `evaluator: substitution` (one evaluator).
 * - one checkbox per gate, each labelled by its option name — `form`,
 *   `define`, `value`, `modelBreak`, `error` — and one per rewrite rule,
 *   labelled `rewrite.<rule>` for each of the twelve rules; all checked at
 *   mount. The rule names are a constant keyed by the handle's
 *   `options.rewrite` keys, checked with `satisfies`, so a rule added to or
 *   taken from the machine fails the type check here.
 * - `seconds` — a text `<input>`, empty at mount; `steps` — a text `<input>`
 *   holding `100000` at mount (a run to the 1,000,000 default holds about a
 *   million events — measured near 1.3 GB in jsdom).
 * - `Run` and `Stop` — `<button>`s; `Stop` disabled at mount.
 * - `status` — a `<p>`, empty at mount; `applicability` — a `<p>`, empty at
 *   mount; `events` — an `<ol>`; `result` — a `<ul>`.
 *
 * **The program.** Picking a corpus program puts its source in `source`.
 * Picking the typing option (`''`) leaves `source` as it is, and the pick is
 * then `null`. Typing in `source` drops the pick (`corpus program` back to
 * `''`).
 *
 * **Its name.** The file is `mount-sandbox.ts`, not `mount-bench.ts`: vitest's
 * default coverage exclude drops any `*-bench.ts` file, as a benchmark.
 *
 * **Kept state.** `{ source, pick }` — `pick` the picked `<level>/<file>` or
 * `null` — is written to `sessionStorage` under `scm-evaluators-sandbox` as
 * JSON after each pick and each edit, and read once at mount: kept text that
 * is not JSON of an object with a string `source` and a `pick` that is a
 * string or `null` gives the initial state, source `''` and no pick; a kept
 * `pick` that names no corpus program is dropped, its source kept. Every
 * storage access is guarded: one that throws is ignored, and the bench works
 * without it.
 *
 * **A run**, on `Run` — in this order:
 *
 * 1. `status`, `applicability`, `events` and `result` are emptied.
 * 2. The source is read. A reader failure ends the run before the evaluator:
 *    `status` reads `not read`, and `result` lists each failure as
 *    `<cause> at <line>:<column>` (its span's start position).
 * 3. The spec is the source, the read, the options and the bounds. Options:
 *    each gate its checkbox's state, `rewrite` an object of every rule's
 *    checkbox. Bounds: an empty field is absent (the evaluator's default);
 *    any other text goes to the evaluator as `Number(<text>)`, unchecked —
 *    the evaluator refuses a bound out of range, never the bench.
 * 4. `applicability` reads `applicability: <true|false>`. The run goes on
 *    either way: the evaluator runs what applicability declines.
 * 5. `main`'s refusal ends the run: `status` reads `refused: <reason>`, the
 *    reason word for word.
 * 6. While the run is live, `Run` is disabled and `Stop` enabled; `Stop` calls
 *    the handle's `cancel()`, wired for this run only and unwired when it
 *    ends (an `AbortController`'s signal — no closed-over mutable binding).
 *    `status` reads `running`.
 * 7. **Events first, then the result.** The handle is iterated with
 *    `for await` before its `result` is read — the first touch fixes its
 *    mode, and a `result` read first would leave the iterator with no
 *    events. Each of the first 10,000 events appends one `<li>` holding
 *    `formatEvent(event)`; later events are counted, not printed, and the
 *    loop never breaks — a `break` cancels the run. After the loop, past the
 *    cap, one more `<li>` reads `… <n> more events not printed`.
 * 8. Then `result` lists `formatResult` of the awaited result, one `<li>` per
 *    line; `status` reads `done`; `Run` is enabled and `Stop` disabled.
 *
 * **Text, never markup.** Every text the bench shows — a program, a line —
 * goes in as a string node; nothing is parsed as HTML.
 *
 * **DOM writes.** Method calls where one exists (`append`,
 * `replaceChildren`, `toggleAttribute`, an `Option`'s `selected` at
 * creation). Two property writes have none: `source`'s `value` on a pick and
 * `corpus program`'s `value` on an edit; their `functional/immutable-data`
 * warnings stand.
 */
export default function mountSandbox(
	host: HTMLElement,
	corpus: readonly CorpusProgram[],
): void {
	throw new Error(
		`mountSandbox: not implemented (${host.tagName}, ${String(corpus.length)} programs)`,
	);
}
