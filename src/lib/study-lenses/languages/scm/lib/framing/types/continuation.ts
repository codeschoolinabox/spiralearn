import type { DatumPath } from '../../reading/types.js';

import type EnvironmentValue from './environment-value.js';
import type LocatedDatum from './located-datum.js';

/**
 * One piece of work waiting for a value: what the machine does with the value
 * of the expression it is evaluating now. Each kind is one special form's or
 * one combination's remaining work; every kind but `top`, `remember` and
 * `return` names the frame its remaining expressions are evaluated in.
 */
type Continuation =
	/** A top-level form's value; `definition` when the form is a `define`. */
	| {
			readonly kind: 'top';
			readonly formIndex: number;
			readonly definition: boolean;
	  }
	/**
	 * A combination's operator and operands, evaluated left to right; `rule`
	 * is `'apply'` or `'force'` when the operator is that name and the program
	 * has not bound it, so no operator value is evaluated.
	 */
	| {
			readonly kind: 'operands';
			readonly frameId: number;
			readonly rule: 'call' | 'apply' | 'force';
			readonly evaluated: readonly EnvironmentValue[];
			readonly remaining: readonly LocatedDatum[];
			readonly origin: DatumPath;
	  }
	| {
			readonly kind: 'if';
			readonly frameId: number;
			readonly consequent: LocatedDatum;
			readonly alternative: LocatedDatum | null;
	  }
	/** The clause whose test is being evaluated, then the clauses after it. */
	| {
			readonly kind: 'cond';
			readonly frameId: number;
			readonly body: readonly LocatedDatum[];
			readonly remaining: readonly LocatedDatum[];
			readonly origin: DatumPath;
	  }
	| {
			readonly kind: 'and' | 'or';
			readonly frameId: number;
			readonly remaining: readonly LocatedDatum[];
	  }
	/** A `begin` or a body: the expressions after the one being evaluated. */
	| {
			readonly kind: 'sequence';
			readonly frameId: number;
			readonly remaining: readonly [LocatedDatum, ...LocatedDatum[]];
	  }
	/** A `let`'s initial values, left to right, then its body in a new frame. */
	| {
			readonly kind: 'let';
			readonly frameId: number;
			readonly names: readonly string[];
			readonly evaluated: readonly EnvironmentValue[];
			readonly remaining: readonly LocatedDatum[];
			readonly body: readonly [LocatedDatum, ...LocatedDatum[]];
			readonly origin: DatumPath;
	  }
	| {
			readonly kind: 'define' | 'assign';
			readonly frameId: number;
			readonly name: string;
			readonly origin: DatumPath;
	  }
	/** A `cons-stream`'s car evaluated; its cdr becomes a promise in this frame. */
	| {
			readonly kind: 'cons-stream';
			readonly frameId: number;
			readonly cdr: LocatedDatum;
	  }
	/** A promise being forced: its value is remembered in its cell. */
	| { readonly kind: 'remember'; readonly promiseId: number }
	/**
	 * A compound procedure's call: its value goes back to the frame the call
	 * was made in. Not pushed for a call in tail position: such a call finds
	 * this one on top and leaves it, so its value passes to this `return`.
	 */
	| {
			readonly kind: 'return';
			readonly procedureId: number;
			readonly frameId: number;
			readonly callerFrameId: number;
	  };

export default Continuation;
