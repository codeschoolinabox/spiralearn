import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import isBody from '../is-body.js';
import type Piece from '../types/piece.js';

describe.skip('isBody — properties', () => {
	it('definitions followed by at least one expression are a body', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.constantFrom(
						'define',
						'define-syntax',
						'define-record-type',
						'define-values',
					),
					{ maxLength: 4 },
				),
				fc.array(
					fc.oneof(
						fc.stringMatching(/^[a-zλ][a-z0-9]{0,4}$/),
						fc.constant(['begin', ['define', 'x', '1']]),
						fc.constant(['f', '.', 'x']),
					),
					{ minLength: 1, maxLength: 4 },
				),
				(heads, expressions) => {
					expect(
						isBody([
							...heads.map(
								(head, index): Piece => ({
									kind: 'copied',
									sexp: [head, 'x', '1'],
									from: `$.0.${index}`,
									flag: null,
								}),
							),
							...expressions.map(
								(sexp): Piece => ({
									kind: 'copied',
									sexp,
									from: '$.0.9',
									flag: null,
								}),
							),
						]),
					).toBe(true);
				},
			),
		);
	});

	it('a definition after any expression makes it no body', () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.stringMatching(/^[a-z][a-z0-9]{0,4}$/), {
						minLength: 1,
						maxLength: 5,
					})
					.chain((expressions) =>
						fc.tuple(
							fc.constant(expressions),
							fc.integer({ min: 1, max: expressions.length }),
						),
					),
				([expressions, at]) => {
					expect(
						isBody(
							[
								...expressions.slice(0, at),
								['define', 'y', '2'],
								...expressions.slice(at),
							].map(
								(sexp): Piece => ({
									kind: 'copied',
									sexp,
									from: '$.0.9',
									flag: null,
								}),
							),
						),
					).toBe(false);
				},
			),
		);
	});

	it('the leaf . anywhere makes it no body', () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.stringMatching(/^[a-z][a-z0-9]{0,4}$/), {
						minLength: 1,
						maxLength: 5,
					})
					.chain((expressions) =>
						fc.tuple(
							fc.constant(expressions),
							fc.nat({ max: expressions.length }),
						),
					),
				([expressions, at]) => {
					expect(
						isBody(
							[...expressions.slice(0, at), '.', ...expressions.slice(at)].map(
								(sexp): Piece => ({
									kind: 'copied',
									sexp,
									from: '$.0.9',
									flag: null,
								}),
							),
						),
					).toBe(false);
				},
			),
		);
	});
});
