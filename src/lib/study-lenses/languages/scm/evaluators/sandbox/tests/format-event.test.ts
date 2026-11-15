/**
 * Examples for one event as one line: each kind's line, the depth indent, and
 * a datum path that is null.
 */

import { describe, expect, it } from 'vitest';

import read from '../../../lib/reading/read.js';
import substitution from '../../substitution/index.js';
import formatEvent from '../format-event.js';

type BenchEvent = Parameters<typeof formatEvent>[0];

async function eventsOf(source: string): Promise<readonly BenchEvent[]> {
	const reading = read(source);
	if (!reading.ok) throw new Error(`does not read: ${source}`);
	const handle = substitution.main({ source, read: reading });
	if ('refused' in handle) throw new Error(handle.reason);
	const result = await handle.result;
	return result.events;
}

describe.skip('formatEvent', () => {
	describe('each kind of event', () => {
		it('(+ 1 2) → its form, rewrite and value lines', async () => {
			const events = await eventsOf('(+ 1 2)');
			expect(events.map((event) => formatEvent(event))).toEqual([
				'#1 form $.0 (+ 1 2)',
				'#2 rewrite primitive depth 0 $.0 (+ 1 2) → 3',
				'#3 value $.0 3',
			]);
		});

		it('a definition → name = text', async () => {
			const events = await eventsOf('(define (sq x) (* x x)) (sq 3)');
			expect(formatEvent(events[0])).toBe(
				'#1 define $.0 sq = #[compound-procedure 0 sq]',
			);
		});

		it('a model break → its cause', async () => {
			const events = await eventsOf('(define x 1) (set! x 2)');
			expect(formatEvent(events[3])).toBe('#4 modelBreak $.1 set!');
		});

		it('an error → its kind and message', async () => {
			const events = await eventsOf('(car 5)');
			expect(formatEvent(events[1])).toBe(
				'#2 error $.0 wrong-type: car: argument 1 is not a pair',
			);
		});
	});

	describe('the depth indent', () => {
		it('depth 1 → two spaces before the line', async () => {
			const events = await eventsOf('(* (+ 1 2) 4)');
			expect(formatEvent(events[1])).toBe(
				'  #2 rewrite primitive depth 1 $.0.1.0 (+ 1 2) → 3',
			);
		});

		it('depth 2 → four spaces before the line', async () => {
			const events = await eventsOf('(* (+ (- 5 1) 2) 4)');
			expect(formatEvent(events[1])).toBe(
				'    #2 rewrite primitive depth 2 $.0.1.0.1.0 (- 5 1) → 4',
			);
		});
	});

	describe('edge cases', () => {
		it('a null datum path → —', async () => {
			const events = await eventsOf('(+ 1 2)');
			expect(formatEvent({ ...events[2], datumPath: null, span: null })).toBe(
				'#3 value — 3',
			);
		});

		it('markup in a text → copied as it is', async () => {
			const events = await eventsOf("'<b>");
			expect(formatEvent(events[2])).toBe('#3 value $.0 <b>');
		});
	});
});
