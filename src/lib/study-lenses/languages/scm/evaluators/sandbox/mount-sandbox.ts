import read from '../../lib/reading/read.js';
import substitution from '../substitution/index.js';
import type EvaluatorRefusal from '../types/evaluator-refusal.js';

import formatEvent from './format-event.js';
import formatResult from './format-result.js';
import type CorpusProgram from './types/corpus-program.js';

type Handle = Exclude<
	ReturnType<(typeof substitution)['main']>,
	EvaluatorRefusal
>;
type Spec = Parameters<(typeof substitution)['main']>[0];
type ReadFailure = Extract<ReturnType<typeof read>, { readonly ok: false }>;
type Kept = { readonly source: string; readonly pick: string | null };

type Controls = {
	readonly program: HTMLSelectElement;
	readonly source: HTMLTextAreaElement;
	readonly seconds: HTMLInputElement;
	readonly steps: HTMLInputElement;
	readonly gates: readonly (readonly [string, HTMLInputElement])[];
	readonly rules: readonly (readonly [string, HTMLInputElement])[];
	readonly run: HTMLButtonElement;
	readonly stop: HTMLButtonElement;
	readonly status: HTMLParagraphElement;
	readonly applicability: HTMLParagraphElement;
	readonly events: HTMLOListElement;
	readonly result: HTMLUListElement;
};

const STORE_KEY = 'scm-evaluators-sandbox';
const PRINT_CAP = 10_000;
const TYPING_OPTION = '— type a program —';
const GATE_NAMES = ['form', 'define', 'value', 'modelBreak', 'error'];
// Keyed by the machine's rules: one added or taken away fails the type check.
const RULE_NAMES = {
	primitive: true,
	compound: true,
	apply: true,
	name: true,
	lambda: true,
	quote: true,
	if: true,
	cond: true,
	and: true,
	or: true,
	let: true,
	begin: true,
} satisfies Record<keyof Handle['options']['rewrite'], true>;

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
	const kept = loadKept(corpus);
	const controls = buildControls(corpus, kept);

	controls.program.addEventListener('change', function onPick(): void {
		const chosen = corpus.find(
			(program) => keyOf(program) === controls.program.value,
		);
		if (chosen !== undefined) {
			controls.source.value = chosen.source;
		}
		saveKept({
			source: controls.source.value,
			pick: chosen === undefined ? null : keyOf(chosen),
		});
	});
	controls.source.addEventListener('input', function onEdit(): void {
		controls.program.value = '';
		saveKept({ source: controls.source.value, pick: null });
	});
	controls.run.addEventListener('click', function onRun(): void {
		void runProgram(controls);
	});

	host.replaceChildren(...layOut(controls));
}

function keyOf(program: CorpusProgram): string {
	return `${program.level}/${program.file}`;
}

function element<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	label: string,
	...children: readonly (string | Node)[]
): HTMLElementTagNameMap[K] {
	const made = document.createElement(tag);
	made.setAttribute('aria-label', label);
	made.append(...children);
	return made;
}

function field(label: string, value: string): HTMLInputElement {
	const input = element('input', label);
	input.setAttribute('type', 'text');
	input.setAttribute('value', value);
	return input;
}

function box(label: string): HTMLInputElement {
	const input = element('input', label);
	input.setAttribute('type', 'checkbox');
	input.toggleAttribute('checked', true);
	return input;
}

function buildControls(corpus: readonly CorpusProgram[], kept: Kept): Controls {
	const pick = corpus.some((program) => keyOf(program) === kept.pick)
		? kept.pick
		: null;
	const program = element(
		'select',
		'corpus program',
		new Option(TYPING_OPTION, '', false, pick === null),
		...corpus.map(
			(each) =>
				new Option(keyOf(each), keyOf(each), false, keyOf(each) === pick),
		),
	);
	const stop = element('button', 'Stop', 'Stop');
	stop.toggleAttribute('disabled', true);
	return {
		program,
		source: element('textarea', 'source', kept.source),
		seconds: field('seconds', ''),
		steps: field('steps', '100000'),
		gates: GATE_NAMES.map((name) => [name, box(name)] as const),
		rules: Object.keys(RULE_NAMES).map(
			(name) => [name, box(`rewrite.${name}`)] as const,
		),
		run: element('button', 'Run', 'Run'),
		stop,
		status: element('p', 'status'),
		applicability: element('p', 'applicability'),
		events: element('ol', 'events'),
		result: element('ul', 'result'),
	};
}

function labelledBox(name: string, input: HTMLInputElement): HTMLLabelElement {
	const row = document.createElement('label');
	row.append(input, name);
	return row;
}

function layOut(controls: Controls): readonly Node[] {
	const evaluator = element('p', 'evaluator', 'evaluator: substitution');
	const gates = document.createElement('fieldset');
	gates.append(
		...controls.gates.map(([name, input]) => labelledBox(name, input)),
	);
	const rules = document.createElement('fieldset');
	rules.append(
		...controls.rules.map(([name, input]) =>
			labelledBox(`rewrite.${name}`, input),
		),
	);
	const bounds = document.createElement('div');
	bounds.append('seconds ', controls.seconds, ' steps ', controls.steps);
	return [
		controls.program,
		controls.source,
		evaluator,
		gates,
		rules,
		bounds,
		controls.run,
		controls.stop,
		controls.status,
		controls.applicability,
		controls.events,
		controls.result,
	];
}

function item(text: string): HTMLLIElement {
	const line = document.createElement('li');
	line.append(text);
	return line;
}

function failureItem(failure: ReadFailure['failures'][number]): HTMLLIElement {
	const { line, column } = failure.span.startPosition;
	return item(`${failure.cause} at ${line}:${column}`);
}

function checked(
	pairs: readonly (readonly [string, HTMLInputElement])[],
): Record<string, boolean> {
	return Object.fromEntries(
		pairs.map(([name, input]) => [name, input.checked]),
	);
}

function boundOf(input: HTMLInputElement): number | undefined {
	return input.value === '' ? undefined : Number(input.value);
}

async function runProgram(controls: Controls): Promise<void> {
	controls.status.replaceChildren();
	controls.applicability.replaceChildren();
	controls.events.replaceChildren();
	controls.result.replaceChildren();

	const source = controls.source.value;
	const reading = read(source);
	if (!reading.ok) {
		controls.status.replaceChildren('not read');
		controls.result.replaceChildren(...reading.failures.map(failureItem));
		return;
	}

	const seconds = boundOf(controls.seconds);
	const steps = boundOf(controls.steps);
	const spec: Spec = {
		source,
		read: reading,
		options: { ...checked(controls.gates), rewrite: checked(controls.rules) },
		...(seconds === undefined ? {} : { seconds }),
		...(steps === undefined ? {} : { steps }),
	};
	controls.applicability.replaceChildren(
		`applicability: ${String(substitution.applicability(spec))}`,
	);

	const handle = substitution.main(spec);
	if ('refused' in handle) {
		controls.status.replaceChildren(`refused: ${handle.reason}`);
		return;
	}

	await streamRun(controls, handle);
}

async function streamRun(controls: Controls, handle: Handle): Promise<void> {
	const unwire = new AbortController();
	controls.stop.addEventListener('click', handle.cancel, {
		signal: unwire.signal,
	});
	controls.run.toggleAttribute('disabled', true);
	controls.stop.toggleAttribute('disabled', false);
	controls.status.replaceChildren('running');
	try {
		// Iterate first and never break: the first touch fixes the handle's
		// mode, and a break cancels the run.
		let seen = 0;
		for await (const event of handle) {
			seen += 1;
			if (seen <= PRINT_CAP) {
				controls.events.append(item(formatEvent(event)));
			}
		}
		if (seen > PRINT_CAP) {
			controls.events.append(
				item(`… ${seen - PRINT_CAP} more events not printed`),
			);
		}
		const result = await handle.result;
		controls.result.replaceChildren(...formatResult(result).map(item));
		controls.status.replaceChildren('done');
	} finally {
		unwire.abort();
		controls.run.toggleAttribute('disabled', false);
		controls.stop.toggleAttribute('disabled', true);
	}
}

function loadKept(corpus: readonly CorpusProgram[]): Kept {
	const initial: Kept = { source: '', pick: null };
	try {
		const text = sessionStorage.getItem(STORE_KEY);
		if (text === null) return initial;
		const parsed: unknown = JSON.parse(text);
		if (
			typeof parsed !== 'object' ||
			parsed === null ||
			!('source' in parsed) ||
			typeof parsed.source !== 'string' ||
			!('pick' in parsed) ||
			(typeof parsed.pick !== 'string' && parsed.pick !== null)
		) {
			return initial;
		}
		const { source, pick } = parsed;
		return {
			source,
			pick: corpus.some((program) => keyOf(program) === pick) ? pick : null,
		};
	} catch {
		return initial;
	}
}

function saveKept(kept: Kept): void {
	try {
		sessionStorage.setItem(STORE_KEY, JSON.stringify(kept));
	} catch {
		// Storage is optional: the bench works without it.
	}
}
