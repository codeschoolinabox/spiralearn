import { readFileSync } from 'node:fs';

import { assert, describe, expect, it, vi } from 'vitest';

import type MachineState from '../../../lib/framing/types/machine-state.js';
import type StepOutcome from '../../../lib/framing/types/step-outcome.js';
import read from '../../../lib/reading/read.js';
import type { ReadSuccess } from '../../../lib/reading/types.js';
import DEFAULT_STEPS from '../../default-steps.js';
import type StreamingSource from '../../lib/execution-handle/types/streaming-source.js';
import createSource from '../create-source.js';
import resolveOptions from '../resolve-options.js';
import type EnvironmentEvent from '../types/environment-event.js';
import type EnvironmentMoment from '../types/environment-moment.js';
import type EnvironmentOptions from '../types/environment-options.js';
import type EnvironmentResult from '../types/environment-result.js';
import type EnvironmentSpec from '../types/environment-spec.js';
import type ResolvedEnvironmentOptions from '../types/resolved-environment-options.js';
import type RunBounds from '../types/run-bounds.js';

// WHY the cast: every source here reads.
const specOf = (source: string): EnvironmentSpec => ({
	source,
	read: read(source) as ReadSuccess,
});

// WHY the cast: every options object here is a valid one.
const optionsOf = (options?: EnvironmentOptions): ResolvedEnvironmentOptions =>
	resolveOptions(options) as ResolvedEnvironmentOptions;

const MOMENTS: readonly EnvironmentMoment[] = [
	'form',
	'lookup',
	'procedure',
	'call',
	'primitive',
	'mutate',
	'let',
	'define',
	'assign',
	'return',
	'delay',
	'force',
	'remember',
	'value',
	'error',
];

/** Every gate off but those named. */
const only = (...on: readonly EnvironmentMoment[]): EnvironmentOptions =>
	Object.fromEntries(MOMENTS.map((moment) => [moment, on.includes(moment)]));

const BOUNDS: RunBounds = { seconds: 30, steps: 10_000 };

type Source = StreamingSource<EnvironmentEvent, EnvironmentResult>;

/** Pulls every event of a started source, then awaits its result. */
async function drain(
	source: Source,
): Promise<{ events: EnvironmentEvent[]; result: EnvironmentResult }> {
	const events: EnvironmentEvent[] = [];
	for (;;) {
		const pulled = await source.events.next();
		if (pulled.done === true) break;
		events.push(pulled.value);
	}
	return { events, result: await source.result };
}

const run = async (
	program: string,
	options?: EnvironmentOptions,
	bounds: RunBounds = BOUNDS,
) => {
	const source = createSource(specOf(program), optionsOf(options), bounds);
	source.start('iterate');
	return drain(source);
};

/**
 * The events of one kind, typed. WHY an intersection, not `Extract`: `define`
 * and `assign` share one arm, whose `event` is their union.
 */
const ofKind = <K extends EnvironmentMoment>(
	events: readonly EnvironmentEvent[],
	kind: K,
) =>
	events.filter(
		(event): event is EnvironmentEvent & { readonly event: K } =>
			event.event === kind,
	);

const int = (value: number) => ({
	type: 'exact-integer',
	value: BigInt(value),
});

const CORPUS = new URL(
	'../../../../../../../../spiralearn/scheming/',
	import.meta.url,
);

const corpus = (path: string): string =>
	readFileSync(new URL(path, CORPUS), 'utf8');

const LOOP = '(define (loop) (loop))\n(loop)';
const SQUARE = '(define (square x) (* x x))\n(square (+ 2 3))';
const ITERATIVE = (n: number) =>
	`(define (g p c n) (if (> c n) p (g (* c p) (+ c 1) n)))\n(g 1 1 ${String(n)})`;

/** The twin's worked example (notional-machine.md § The machine at a glance). */
const MAKE_COUNTER = `(define (make-counter)
  (let ((count 0))
    (lambda ()
      (set! count (+ count 1))
      count)))
(define c1 (make-counter))
(c1)`;

/** One line per event, in the twin's sketch's words. */
const sketchOf = (event: EnvironmentEvent): string => {
	if (event.event === 'procedure') {
		return `procedure ${String(event.procedureId)} in ${String(event.frameId)}`;
	}
	if (event.event === 'define' || event.event === 'assign') {
		return `${event.event} ${event.name} = ${event.text} in ${String(event.frameId)}`;
	}
	if (event.event === 'call') {
		return `call ${String(event.procedureId)}: ${String(event.frameId)} extends ${String(event.parentFrameId)}`;
	}
	if (event.event === 'let') {
		return `let ${String(event.frameId)} extends ${String(event.parentFrameId)}: ${event.bindings.map((b) => `${b.name} = ${b.text}`).join(', ')}`;
	}
	if (event.event === 'lookup') {
		return `lookup ${event.name} in ${String(event.frameId)} found in ${String(event.foundIn)}, ${String(event.hops)}: ${event.text}`;
	}
	if (event.event === 'return') {
		return `return ${String(event.procedureId)} to ${String(event.callerFrameId)}: ${event.text}`;
	}
	if (event.event === 'value') return `value ${event.text}`;
	return event.event;
};

describe.skip('createSource', () => {
	describe('zero — nothing to run', () => {
		it('the empty program completes at its first step, with no events, no value, and the loaded stores', async () => {
			const { events, result } = await run('');
			expect(events).toStrictEqual([]);
			expect(result).toMatchObject({
				outcome: 'complete',
				ok: true,
				events: [],
				stepsTaken: 1,
				value: null,
				text: null,
				error: null,
				promises: [],
				heap: [],
			});
			expect(result.frames).toHaveLength(1);
			expect(result.frames[0]).toMatchObject({ id: 0, parent: null });
		});
	});

	describe('one — a program of one form', () => {
		it('5 → a form and a value event, four steps, the value 5', async () => {
			const { events, result } = await run('5');
			expect(events.map((event) => event.event)).toStrictEqual([
				'form',
				'value',
			]);
			expect(result).toMatchObject({
				outcome: 'complete',
				ok: true,
				stepsTaken: 4,
				value: int(5),
				text: '5',
			});
		});

		it('the form event carries its index and its expression, and no text', async () => {
			const { events } = await run('5');
			expect(events[0]).toMatchObject({
				step: 1,
				event: 'form',
				formIndex: 0,
				expression: { path: '$.0' },
				datumPath: '$.0',
			});
			expect(events[0]).not.toHaveProperty('text');
		});

		it('the value event carries the form index, the form’s path and the text', async () => {
			const { events } = await run('1\n2');
			expect(events[3]).toMatchObject({
				step: 4,
				event: 'value',
				formIndex: 1,
				value: int(2),
				datumPath: '$.1',
				text: '2',
			});
		});

		it('(define x 2): the form of its expression, then the define in the global frame; no value', async () => {
			const { events, result } = await run('(define x 2)');
			expect(events).toMatchObject([
				{ event: 'form', formIndex: 0, expression: { path: '$.0.1.1.0' } },
				{ event: 'define', frameId: 0, name: 'x', value: int(2), text: '2' },
			]);
			expect(result).toMatchObject({ outcome: 'complete', value: null });
		});
	});

	describe('many — the twin’s worked example and each moment’s fields', () => {
		it('make-counter: the twin’s sketch, with the lookups of names it leaves out', async () => {
			const { events, result } = await run(MAKE_COUNTER, {
				form: false,
				primitive: false,
			});
			const sketch = events
				.filter(
					(event) =>
						event.event !== 'lookup' ||
						!['make-counter', 'c1', '+'].includes(event.name),
				)
				.map(sketchOf);
			expect(sketch).toStrictEqual([
				'procedure 0 in 0',
				'define make-counter = #[compound-procedure 0 make-counter] in 0',
				'call 0: 1 extends 0',
				'let 2 extends 1: count = 0',
				'procedure 1 in 2',
				'return 0 to 0: #[compound-procedure 1]',
				'define c1 = #[compound-procedure 1] in 0',
				'call 1: 3 extends 2',
				'lookup count in 3 found in 2, 1: 0',
				'assign count = 1 in 2',
				'lookup count in 3 found in 2, 1: 1',
				'return 1 to 0: 1',
				'value 1',
			]);
			expect(result.text).toBe('1');
		});

		it('a procedure: its id, name, parameters, frame and text, from its closure', async () => {
			const [procedure] = ofKind(
				(await run('(define (f x) x)')).events,
				'procedure',
			);
			expect(procedure).toMatchObject({
				procedureId: 0,
				name: 'f',
				parameters: ['x'],
				frameId: 0,
				text: '#[compound-procedure 0 f]',
				datumPath: '$.0',
			});
		});

		it('a procedure’s parameters are its closure’s own array', async () => {
			const { events, result } = await run('(define (f x) x)');
			const [procedure] = ofKind(events, 'procedure');
			const closure = result.frames[0]?.bindings['f'];
			assert(closure?.type === 'closure');
			expect(procedure?.parameters).toBe(closure.parameters);
		});

		it('a lookup: the name, the frame it was evaluated in, the frame that binds it, the hops, the value and its text', async () => {
			const lookups = ofKind(
				(await run('(define x 7)\n((lambda () x))')).events,
				'lookup',
			);
			expect(lookups).toMatchObject([
				{
					name: 'x',
					frameId: 1,
					foundIn: 0,
					hops: 1,
					value: int(7),
					text: '7',
				},
			]);
		});

		it('a primitive’s lookup: found in no frame', async () => {
			const [lookup] = ofKind((await run('(+ 1 2)')).events, 'lookup');
			expect(lookup).toMatchObject({ name: '+', frameId: 0, foundIn: null });
		});

		it('a primitive: its name, its arguments and their texts, frozen, and its value', async () => {
			const [primitive] = ofKind(
				(await run("(cons 1 '(2))")).events,
				'primitive',
			);
			expect(primitive).toMatchObject({
				name: 'cons',
				arguments: [int(1), { type: 'pair', id: 0 }],
				argumentTexts: ['1', '(2)'],
				value: { type: 'pair', id: 1 },
				text: '(1 2)',
			});
			expect(Object.isFrozen(primitive?.argumentTexts)).toBe(true);
		});

		it('a call: the closure’s id and frame, the new frame, the caller’s, the bindings in parameter order', async () => {
			const [call] = ofKind(
				(await run('(define (f a b) a)\n(f 1 (cons 2 3))')).events,
				'call',
			);
			expect(call).toMatchObject({
				procedureId: 0,
				frameId: 1,
				parentFrameId: 0,
				callerFrameId: 0,
				tail: false,
				bindings: [
					{ name: 'a', value: int(1), text: '1' },
					{ name: 'b', value: { type: 'pair', id: 0 }, text: '(2 . 3)' },
				],
				datumPath: '$.1',
			});
		});

		it('a call’s bindings are frozen, and each binding', async () => {
			const [call] = ofKind((await run(SQUARE)).events, 'call');
			assert(call !== undefined);
			expect(Object.isFrozen(call.bindings)).toBe(true);
			for (const binding of call.bindings) {
				expect(Object.isFrozen(binding)).toBe(true);
			}
		});

		it('a closure made in a let frame: its calls extend that frame, not the caller’s', async () => {
			const calls = ofKind(
				(await run('(define f (let ((n 1)) (lambda () n)))\n(f)')).events,
				'call',
			);
			expect(calls).toMatchObject([
				{ frameId: 2, parentFrameId: 1, callerFrameId: 0 },
			]);
		});

		it('an iterative process: its calls after the first are in tail position, and one return', async () => {
			const { events } = await run(ITERATIVE(3));
			const calls = ofKind(events, 'call');
			expect(calls.map((call) => call.tail)).toStrictEqual([
				false,
				true,
				true,
				true,
			]);
			expect(ofKind(events, 'return')).toHaveLength(1);
		});

		it('a call made inside a call: its caller and its return’s are the outer call’s frame', async () => {
			const { events } = await run(
				'(define (g) 1)\n(define (f) (+ (g) 1))\n(f)',
			);
			expect(ofKind(events, 'call')).toMatchObject([
				{ procedureId: 1, frameId: 1, callerFrameId: 0 },
				{ procedureId: 0, frameId: 2, parentFrameId: 0, callerFrameId: 1 },
			]);
			expect(ofKind(events, 'return')).toMatchObject([
				{ procedureId: 0, frameId: 2, callerFrameId: 1 },
				{ procedureId: 1, frameId: 1, callerFrameId: 0 },
			]);
		});

		it('a let after a call: its parent is the frame it was evaluated in, not the newest frame', async () => {
			const [lets] = ofKind(
				(await run('(define (f) 1)\n(let ((a (f))) a)')).events,
				'let',
			);
			expect(lets).toMatchObject({ frameId: 2, parentFrameId: 0 });
		});

		it('a return: the closure’s id, the frame the call ran in, the frame it goes back to, the value and its text', async () => {
			const [ret] = ofKind((await run('(define (f) 1)\n(f)')).events, 'return');
			expect(ret).toMatchObject({
				procedureId: 0,
				frameId: 1,
				callerFrameId: 0,
				value: int(1),
				text: '1',
			});
		});

		it('a let: its frame, its parent and its bindings in order', async () => {
			const [lets] = ofKind(
				(await run('(let ((a 1) (b 2)) (+ a b))')).events,
				'let',
			);
			expect(lets).toMatchObject({
				frameId: 1,
				parentFrameId: 0,
				bindings: [
					{ name: 'a', value: int(1), text: '1' },
					{ name: 'b', value: int(2), text: '2' },
				],
				datumPath: '$.0',
			});
			expect(Object.isFrozen(lets?.bindings)).toBe(true);
		});

		it('an assign: the frame whose binding changed, the name and the new value', async () => {
			const [assign] = ofKind(
				(await run('(define x 1)\n(set! x 2)')).events,
				'assign',
			);
			expect(assign).toMatchObject({
				frameId: 0,
				name: 'x',
				value: int(2),
				text: '2',
				datumPath: '$.1',
			});
		});

		it('a define in a body: the call’s frame', async () => {
			const defines = ofKind(
				(await run('(define (f) (define y 3) y)\n(f)')).events,
				'define',
			);
			expect(
				defines.map((define) => [define.name, define.frameId]),
			).toStrictEqual([
				['f', 0],
				['y', 1],
			]);
		});

		it('a mutate: the pair’s id, the slot and the value; the pair’s text after it changed', async () => {
			const { events, result } = await run(
				'(define p (cons 1 2))\n(set-car! p 5)\np',
			);
			expect(ofKind(events, 'mutate')).toMatchObject([
				{ pairId: 0, slot: 'car', value: int(5), text: '5', datumPath: '$.1' },
			]);
			expect(result.text).toBe('(5 . 2)');
		});

		it('a text is written as the stores stand once its step is taken: an earlier define keeps the old text', async () => {
			const { events, result } = await run(
				'(define p (list 1 2))\n(set-car! p 9)\np',
			);
			expect(ofKind(events, 'define')[0]?.text).toBe('(1 2)');
			expect(result.text).toBe('(9 2)');
		});

		it('a delay: its promise, its frame, no pair; a cons-stream: the pair whose cdr it is', async () => {
			expect(ofKind((await run('(delay 1)')).events, 'delay')).toMatchObject([
				{ promiseId: 0, frameId: 0, pairId: null },
			]);
			expect(
				ofKind((await run('(cons-stream 1 2)')).events, 'delay'),
			).toMatchObject([{ promiseId: 0, frameId: 0, pairId: 0 }]);
		});

		it('delay-force: a delay, a force not memoized, the primitive, a remember of 42; the value 42', async () => {
			const { events, result } = await run(
				corpus('l4-streams/delay-force.scm'),
			);
			const promised = events.filter((event) =>
				['delay', 'force', 'remember', 'primitive'].includes(event.event),
			);
			expect(promised).toMatchObject([
				{ event: 'delay', promiseId: 0 },
				{
					event: 'force',
					promiseId: 0,
					memoized: false,
					value: null,
					text: null,
				},
				{ event: 'primitive', name: '*' },
				{ event: 'remember', promiseId: 0, value: int(42), text: '42' },
			]);
			expect(result.text).toBe('42');
		});

		it('a force of a forced promise: memoized, its value and text, and no remember', async () => {
			const { events } = await run(
				'(define p (delay 5))\n(force p)\n(force p)',
			);
			expect(ofKind(events, 'force')).toMatchObject([
				{ memoized: false, value: null, text: null },
				{ memoized: true, value: int(5), text: '5' },
			]);
			expect(ofKind(events, 'remember')).toHaveLength(1);
		});

		it('a forced promise’s text is written with its value', async () => {
			const { result } = await run('(define p (delay 5))\n(force p)\np');
			expect(result.text).toBe('#[promise 0 (evaluated) 5]');
		});

		it('make-counter.scm: the program’s value 3', async () => {
			const { result } = await run(corpus('l3-state/make-counter.scm'));
			expect(result).toMatchObject({ outcome: 'complete', text: '3' });
		});
	});

	describe('the program’s value', () => {
		it('a last form that is a definition leaves no value', async () => {
			const { result } = await run('1\n(define x 2)');
			expect(result).toMatchObject({
				outcome: 'complete',
				value: null,
				text: null,
			});
		});

		it('a last form that is a procedure definition leaves no value', async () => {
			const { result } = await run('1\n(define (f) 2)');
			expect(result).toMatchObject({ value: null, text: null });
		});

		it('a definition then a name: the name’s value', async () => {
			const { result } = await run('(define x 2)\nx');
			expect(result.value).toStrictEqual(int(2));
			expect(result.text).toBe('2');
		});

		it('the stores: the run’s own arrays, never frozen, as the run left them', async () => {
			const { result } = await run('(define (f) (delay 1))\n(cons (f) 2)');
			expect(result.frames).toHaveLength(2);
			expect(result.promises).toHaveLength(1);
			expect(result.heap).toHaveLength(1);
			expect(Object.isFrozen(result.frames)).toBe(false);
			expect(Object.isFrozen(result.promises)).toBe(false);
			expect(Object.isFrozen(result.heap)).toBe(false);
		});
	});

	describe('gates — events built after their gates', () => {
		it('every gate off: no events, the same steps taken and the same value', async () => {
			const gated = await run(SQUARE, only());
			const open = await run(SQUARE);
			expect(gated.events).toStrictEqual([]);
			expect(gated.result.stepsTaken).toBe(open.result.stepsTaken);
			expect(gated.result.text).toBe('25');
		});

		it('one gate off: its events are gone and step stays contiguous from 1', async () => {
			const open = await run(SQUARE);
			const { events } = await run(SQUARE, { lookup: false });
			expect(events.map((event) => event.event)).toStrictEqual(
				open.events
					.map((event) => event.event)
					.filter((name) => name !== 'lookup'),
			);
			expect(events.map((event) => event.step)).toStrictEqual(
				events.map((_event, index) => index + 1),
			);
		});

		it('a gated-off moment writes no text: every gate off, only the result’s text is written', async () => {
			vi.resetModules();
			const writes = { count: 0 };
			vi.doMock(
				'../../../lib/framing/write-environment-value.js',
				async (importOriginal) => {
					const real =
						await importOriginal<
							typeof import('../../../lib/framing/write-environment-value.js')
						>();
					return {
						default: (...args: Parameters<typeof real.default>) => {
							writes.count += 1;
							return real.default(...args);
						},
					};
				},
			);
			try {
				const { default: createCountedSource } =
					await import('../create-source.js');
				const source = createCountedSource(
					specOf(SQUARE),
					optionsOf(only()),
					BOUNDS,
				);
				source.start('iterate');
				const { result } = await drain(source);
				expect(result.text).toBe('25');
				expect(writes.count).toBe(1);
			} finally {
				vi.doUnmock('../../../lib/framing/write-environment-value.js');
				vi.resetModules();
			}
		});
	});

	describe('boundaries — the cap and the budget', () => {
		it('5 completes under a cap of 4, its move and its ending step counted', async () => {
			const { result } = await run('5', undefined, { seconds: 30, steps: 4 });
			expect(result).toMatchObject({ outcome: 'complete', stepsTaken: 4 });
		});

		it('5 under a cap of 3 → iteration-limit after three steps, no value', async () => {
			const { result } = await run('5', undefined, { seconds: 30, steps: 3 });
			expect(result).toMatchObject({
				outcome: 'iteration-limit',
				ok: false,
				stepsTaken: 3,
				value: null,
				text: null,
			});
		});

		it('a loop that never ends → iteration-limit at the cap exactly', async () => {
			const { result } = await run(LOOP, undefined, { seconds: 30, steps: 50 });
			expect(result).toMatchObject({
				outcome: 'iteration-limit',
				stepsTaken: 50,
			});
		});

		it('a loop that never ends under a short budget and a huge cap → timeout before the cap', async () => {
			const { result } = await run(LOOP, only(), {
				seconds: 0.05,
				steps: 1e12,
			});
			expect(result).toMatchObject({ outcome: 'timeout', ok: false });
			expect(result.stepsTaken).toBeGreaterThan(0);
			expect(result.stepsTaken).toBeLessThan(1e12);
		});

		it('the budget counts from ignition: a clock far from zero does not time a short run out', async () => {
			const clock = vi.spyOn(performance, 'now').mockReturnValue(1e9);
			try {
				const { result } = await run('5');
				expect(result.outcome).toBe('complete');
			} finally {
				clock.mockRestore();
			}
		});

		it('a run whose own time equals its budget exactly has timed out', async () => {
			const clock = vi
				.spyOn(performance, 'now')
				.mockReturnValueOnce(1000)
				.mockReturnValue(3000);
			try {
				const { result } = await run('5', undefined, {
					seconds: 2,
					steps: 10_000,
				});
				expect(result).toMatchObject({ outcome: 'timeout', stepsTaken: 1 });
			} finally {
				clock.mockRestore();
			}
		});

		it('an ending step wins over the budget: the empty program completes on any budget', async () => {
			const { result } = await run('', undefined, {
				seconds: 1e-12,
				steps: 1_000_000,
			});
			expect(result.outcome).toBe('complete');
		});

		it('count-change.scm completes under the default cap, in 780,487 steps', async () => {
			const { result } = await run(
				corpus('l1-procedures/count-change.scm'),
				only(),
				{
					seconds: 60,
					steps: DEFAULT_STEPS,
				},
			);
			expect(result).toMatchObject({
				outcome: 'complete',
				stepsTaken: 780_487,
				text: '292',
			});
		}, 60_000);
	});

	describe("boundaries — the budget is the run's own time", () => {
		it('the time an emitted event waits to be pulled is not counted', async () => {
			let now = 0;
			const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
			try {
				const source = createSource(specOf('(+ 1 2)'), optionsOf(), {
					seconds: 2,
					steps: 10_000,
				});
				source.start('iterate');
				await source.events.next();
				now = 10_000;
				const { result } = await drain(source);
				expect(result.outcome).toBe('complete');
			} finally {
				clock.mockRestore();
			}
		});

		it('the time the run spends stepping is counted, across pulls', async () => {
			let now = 0;
			const clock = vi.spyOn(performance, 'now').mockImplementation(() => {
				now += 700;
				return now;
			});
			try {
				const { result } = await run(LOOP, undefined, {
					seconds: 2,
					steps: 1_000,
				});
				expect(result.outcome).toBe('timeout');
			} finally {
				clock.mockRestore();
			}
		});

		it('stretches each under the budget time out once their sum reaches it', async () => {
			let now = 0;
			const clock = vi.spyOn(performance, 'now').mockImplementation(() => {
				now += 700;
				return now;
			});
			try {
				const { result } = await run(LOOP, undefined, {
					seconds: 3,
					steps: 1_000,
				});
				expect(result.outcome).toBe('timeout');
			} finally {
				clock.mockRestore();
			}
		});
	});

	describe('interfaces — cancel', () => {
		it('a turn after every 100th step, each through a message channel the run closes', async () => {
			const Channel = globalThis.MessageChannel;
			const channels: MessageChannel[] = [];
			const closed = { count: 0 };
			vi.stubGlobal('MessageChannel', function CountingChannel() {
				const channel = new Channel();
				channels.push(channel);
				const close = channel.port1.close.bind(channel.port1);
				channel.port1.close = () => {
					closed.count += 1;
					close();
				};
				return channel;
			});
			try {
				const { result } = await run(LOOP, only(), { seconds: 30, steps: 950 });
				expect(result).toMatchObject({
					outcome: 'iteration-limit',
					stepsTaken: 950,
				});
				// WHY 9: after steps 100, 200, … 900; the cap ends the run at 950.
				expect(channels).toHaveLength(9);
				expect(closed.count).toBe(9);
			} finally {
				vi.unstubAllGlobals();
			}
		});

		it('stop() between pulls ends the run as cancel: the next pull answers done', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			const first = await source.events.next();
			source.stop();
			const { events, result } = await drain(source);
			expect(first.done).toBe(false);
			expect(events).toStrictEqual([]);
			expect(result).toMatchObject({ outcome: 'cancel', ok: false });
			expect(result.events).toHaveLength(1);
		});

		it('stop() while an event awaits its pull settles cancel at once, with no further pull', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			await source.events.next();
			source.stop();
			const result = await source.result;
			// WHY 2: a procedure definition's first step is a move; its procedure is the second.
			expect(result).toMatchObject({
				outcome: 'cancel',
				ok: false,
				stepsTaken: 2,
			});
			expect(result.events).toHaveLength(1);
			expect(await source.events.next()).toMatchObject({ done: true });
		});

		it('stop() before the first step: cancel, no step taken', async () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			source.start('iterate');
			source.stop();
			const { events, result } = await drain(source);
			expect(events).toStrictEqual([]);
			expect(result).toMatchObject({ outcome: 'cancel', stepsTaken: 0 });
		});

		it('a timer’s stop() is seen while a long run is drained: the run yields', async () => {
			const source = createSource(specOf(LOOP), optionsOf(only()), {
				seconds: 5,
				steps: 50_000_000,
			});
			source.start('batch');
			setTimeout(() => {
				source.stop();
			}, 0);
			const { result } = await drain(source);
			expect(result.outcome).toBe('cancel');
			expect(result.stepsTaken).toBeLessThan(50_000_000);
			// WHY a multiple of 100: the stop lands during a turn, and a turn comes after every 100th step.
			expect(result.stepsTaken % 100).toBe(0);
		});

		it('a stop made while the run gives the event loop a turn is seen at its next step, not at once', async () => {
			const source = createSource(specOf(LOOP), optionsOf(only()), {
				seconds: 5,
				steps: 50_000_000,
			});
			source.start('batch');
			const seen: { settledAtStop: boolean | null } = { settledAtStop: null };
			setTimeout(() => {
				source.stop();
				void Promise.race([
					source.result.then(() => true),
					Promise.resolve().then(() => false),
				]).then((settled) => {
					seen.settledAtStop = settled;
				});
			}, 0);
			await drain(source);
			expect(seen.settledAtStop).toBe(false);
		});

		it('stop() between pulls, after the run has given the event loop a turn, settles cancel at once', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			const pulls: number[] = [];
			while (pulls.length < 150) {
				await source.events.next();
				pulls.push(pulls.length);
			}
			source.stop();
			const result = await source.result;
			expect(result).toMatchObject({ outcome: 'cancel' });
			expect(result.events).toHaveLength(150);
			expect(result.stepsTaken).toBeGreaterThan(100);
		});

		it('a stop made while the 100th step’s event waits: the next pull answers done without another turn', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			// The loop's 66th event is its 100th step's: procedure, define, form, then a lookup and a call per three steps.
			const pulls: number[] = [];
			while (pulls.length < 66) {
				await source.events.next();
				pulls.push(pulls.length);
			}
			source.stop();
			expect((await source.result).stepsTaken).toBe(100);
			const seen = { answered: false };
			void source.events.next().then(() => {
				seen.answered = true;
			});
			// A turn on the event loop is a macrotask; twenty microtask ticks are far fewer than a turn takes.
			for (let tick = 0; tick < 20; tick += 1) {
				await Promise.resolve();
			}
			expect(seen.answered).toBe(true);
		});

		it('stop() after the run ended changes nothing', async () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			source.start('iterate');
			const { result } = await drain(source);
			source.stop();
			expect(await source.result).toBe(result);
			expect(result.outcome).toBe('complete');
		});
	});

	describe('exceptions — the learner’s error and the machine’s defect', () => {
		it('a primitive given the wrong type → an error event and the outcome, the same failure', async () => {
			const { events, result } = await run('(car 1)');
			const last = events.at(-1);
			assert(last?.event === 'error');
			expect(result).toMatchObject({
				outcome: 'error',
				ok: false,
				error: { kind: 'wrong-type' },
				value: null,
				text: null,
			});
			expect(result.error).toBe(last.failure);
			expect(last.datumPath).toBe(last.failure.origin);
		});

		it('an unbound name → error, kind unbound-name', async () => {
			expect((await run('x')).result.error).toMatchObject({
				kind: 'unbound-name',
			});
		});

		it('a form the machine has no rule for → a syntax error at its take-up, the run’s forms before it run', async () => {
			const { events, result } = await run('1\n(let* ((x 1)) x)');
			expect(ofKind(events, 'value')).toHaveLength(1);
			expect(events.at(-1)).toMatchObject({
				event: 'error',
				failure: { kind: 'syntax', origin: '$.1' },
				datumPath: '$.1',
			});
			expect(result).toMatchObject({ outcome: 'error', value: null });
		});

		it('error off: the outcome is the same, with no event', async () => {
			const { events, result } = await run('(car 1)', { error: false });
			expect(ofKind(events, 'error')).toStrictEqual([]);
			expect(result.error).toMatchObject({ kind: 'wrong-type' });
		});

		it('a datum the reader does not produce → a defect: error outcome, no error event, the throwing step not counted', async () => {
			const spec: EnvironmentSpec = {
				source: '?',
				read: {
					ok: true,
					// WHY the cast: a shape the reader never produces is the case under test.
					datums: [{ k: 'bogus', l: 'x' }] as unknown as ReadSuccess['datums'],
					// The span of `5` stands in for the bogus datum's, so only the datum is wrong.
					byPath: specOf('5').read.byPath,
					byOffset: [],
				},
			};
			const source = createSource(spec, optionsOf(), BOUNDS);
			source.start('iterate');
			const { events, result } = await drain(source);
			expect(events.some((event) => event.event === 'error')).toBe(false);
			expect(result).toMatchObject({
				outcome: 'error',
				ok: false,
				error: { kind: 'defect' },
				// WHY 1: its take-up passes an atom as a form; evaluating it throws.
				stepsTaken: 1,
			});
			expect(result.error?.message).toBe(
				'quoteDatum: a datum shape the reader does not produce',
			);
		});

		it('a path the reader holds no span for → a defect, never a default span', async () => {
			const spec = specOf('5');
			const source = createSource(
				{ ...spec, read: { ...spec.read, byPath: {} } },
				optionsOf(),
				BOUNDS,
			);
			source.start('iterate');
			const { result } = await drain(source);
			expect(result).toMatchObject({
				outcome: 'error',
				error: { kind: 'defect' },
				stepsTaken: 1,
			});
			expect(result.error?.message).toContain('$.0');
		});
	});

	describe('interfaces — a stand-in machine', () => {
		const STEP = '../../../lib/framing/step.js';

		/** A source over a machine whose every step gives `outcomeOf(state)`. */
		async function standIn(
			outcomeOf: (state: MachineState) => StepOutcome,
		): Promise<{
			events: EnvironmentEvent[];
			result: EnvironmentResult;
			loaded: MachineState;
		}> {
			vi.resetModules();
			const seen: { loaded: MachineState | null } = { loaded: null };
			vi.doMock(STEP, () => ({
				default: (state: MachineState): StepOutcome => {
					seen.loaded ??= state;
					return outcomeOf(state);
				},
			}));
			try {
				const { default: createStandInSource } =
					await import('../create-source.js');
				const source = createStandInSource(specOf('5'), optionsOf(), BOUNDS);
				source.start('iterate');
				const drained = await drain(source);
				assert(seen.loaded !== null);
				return { ...drained, loaded: seen.loaded };
			} finally {
				vi.doUnmock(STEP);
				vi.resetModules();
			}
		}

		it('an event about no written datum has its path and its span null together', async () => {
			const failure = Object.freeze({
				kind: 'unbound-name' as const,
				message: 'x',
				origin: null,
			});
			const { events, result } = await standIn((state) => ({
				kind: 'error',
				failure,
				state,
			}));
			expect(events).toMatchObject([
				{ event: 'error', datumPath: null, span: null },
			]);
			expect(result.error).toBe(failure);
		});

		it('an error outcome’s state is not read: the result’s stores are the loaded state’s', async () => {
			const failure = Object.freeze({
				kind: 'unbound-name' as const,
				message: 'x',
				origin: '$.0',
			});
			const { result, loaded } = await standIn((state) => ({
				kind: 'error',
				failure,
				state: { ...state, frames: [], promises: [], heap: [] },
			}));
			expect(result.frames).toBe(loaded.frames);
			expect(result.promises).toBe(loaded.promises);
			expect(result.heap).toBe(loaded.heap);
		});

		it('a value naming a pair no store holds → a defect from the writer, the step counted', async () => {
			const { events, result } = await standIn((state) => ({
				kind: 'value',
				formIndex: 0,
				value: { type: 'pair', id: 99 },
				origin: '$.0',
				state,
			}));
			expect(events).toStrictEqual([]);
			expect(result).toMatchObject({
				outcome: 'error',
				error: { kind: 'defect' },
				stepsTaken: 1,
			});
		});
	});

	describe('interfaces — stamps, spans and the record', () => {
		it('an event’s span is the reader’s own span for its path', async () => {
			const spec = specOf('(+ 1 2)');
			const source = createSource(spec, optionsOf(), BOUNDS);
			source.start('iterate');
			const { events } = await drain(source);
			expect(events[0]?.span).toBe(spec.read.byPath['$.0']);
			expect(events[1]).toMatchObject({ event: 'lookup', datumPath: '$.0.0' });
			expect(events[1]?.span).toBe(spec.read.byPath['$.0.0']);
		});

		it('the result’s events are the iterator’s own objects, in order, all frozen', async () => {
			const { events, result } = await run(MAKE_COUNTER);
			expect(result.events).toHaveLength(events.length);
			for (const [index, event] of events.entries()) {
				expect(result.events[index]).toBe(event);
				expect(Object.isFrozen(event)).toBe(true);
			}
			expect(Object.isFrozen(result)).toBe(true);
			expect(Object.isFrozen(result.events)).toBe(true);
		});

		it('batch and iterate give the same run', async () => {
			const batch = createSource(specOf(MAKE_COUNTER), optionsOf(), BOUNDS);
			batch.start('batch');
			const a = await drain(batch);
			const b = await run(MAKE_COUNTER);
			expect(a.events.map(sketchOf)).toStrictEqual(b.events.map(sketchOf));
			expect(a.result.stepsTaken).toBe(b.result.stepsTaken);
		});

		it('the spec, the options and the bounds are not changed', async () => {
			const spec = specOf(SQUARE);
			const bounds = { seconds: 30, steps: 10_000 };
			const options = optionsOf();
			const before = structuredClone({ spec, options, bounds });
			const source = createSource(spec, options, bounds);
			source.start('iterate');
			await drain(source);
			// WHY toEqual: the reader's byPath has a null prototype, which structuredClone drops.
			expect({ spec, options, bounds }).toEqual(before);
		});
	});

	describe('the source’s own settles', () => {
		it('inertCancelResult: cancel, no events, no steps, the loaded stores', () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			const result = source.inertCancelResult();
			expect(result).toMatchObject({
				outcome: 'cancel',
				ok: false,
				events: [],
				stepsTaken: 0,
				value: null,
				text: null,
				error: null,
				promises: [],
				heap: [],
			});
			expect(result.frames).toHaveLength(1);
			const [global] = result.frames;
			assert(global !== undefined);
			expect(global).toMatchObject({ id: 0, parent: null });
			expect(Object.keys(global.bindings)).toStrictEqual([]);
			expect(result.frames).toBe(source.sourceDefectResult(0).frames);
		});

		it('sourceDefectResult of an Error: a defect with its message', () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			expect(source.sourceDefectResult(new Error('boom'))).toMatchObject({
				outcome: 'error',
				ok: false,
				error: { kind: 'defect', message: 'boom' },
			});
		});

		it('sourceDefectResult carries the events emitted and the steps taken so far', async () => {
			const source = createSource(specOf(SQUARE), optionsOf(), BOUNDS);
			source.start('iterate');
			const first = await source.events.next();
			// WHY 2: a procedure definition's first step is a move; its procedure is the second.
			expect(source.sourceDefectResult(new Error('boom'))).toMatchObject({
				outcome: 'error',
				events: [first.value],
				stepsTaken: 2,
			});
		});

		it('a defect result taken mid-run copies the events: the run goes on unchanged', async () => {
			const source = createSource(specOf(SQUARE), optionsOf(), BOUNDS);
			source.start('iterate');
			await source.events.next();
			const early = source.sourceDefectResult(new Error('boom'));
			const { result } = await drain(source);
			expect(early.events).toHaveLength(1);
			expect(result.outcome).toBe('complete');
			expect(early.frames).toBe(result.frames);
			expect(early.promises).toBe(result.promises);
			expect(early.heap).toBe(result.heap);
		});

		it('sourceDefectResult of a non-Error: its String', () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			expect(source.sourceDefectResult(42).error).toStrictEqual({
				kind: 'defect',
				message: '42',
			});
		});
	});
});
