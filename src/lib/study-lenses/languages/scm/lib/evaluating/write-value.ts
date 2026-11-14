import type Heap from './types/heap.js';
import type PairReference from './types/pair-reference.js';
import type Value from './types/value.js';

/**
 * A value as MIT Scheme's `write` prints it, a compound procedure as the
 * machine describes it.
 *
 * @remarks
 * The rules, by the value — each as MIT/GNU Scheme 12.1 writes it, except
 * where a rule says otherwise:
 *
 * - **an exact integer** — in decimal, a `-` before a negative one.
 * - **an inexact real** — NaN is `+nan.0`, whatever its sign bit (MIT writes
 *   the sign, but which NaN JavaScript arithmetic gives is not portable);
 *   infinities are `+inf.0` and `-inf.0`; zero is `0.` and negative zero
 *   `-0.`. Any other is a `-` when negative, then its magnitude, written from
 *   its **digits** — the shortest decimal digit string that reads back as the
 *   same double, as JavaScript's `Number#toString` chooses them, `L` digits
 *   long — and its **point position** `n`, the magnitude being `0.digits ×
 *   10^n`. Its **positional form** is the digits with the point placed `n`
 *   digits in, padded with zeros, with no zero before the point nor after it:
 *   `n ≥ L` gives the digits, `n − L` zeros and a point (`3.`, `100.`,
 *   `1000000000000000.`); `0 < n < L` the digits with the point inside
 *   (`1.5`, `12345.678`); `n ≤ 0` a point, `−n` zeros and the digits (`.1`,
 *   `.0000001`). The positional form is written when it has 18 digits or
 *   fewer, counting, when `n ≤ 0`, the zero MIT leaves out before the point;
 *   otherwise the **scientific form**: the first digit, then a point and the
 *   rest when `L > 1`, then `e` and `n − 1` (`1e18`, `1.5e18`, `1e-18`,
 *   `1.5e-17`, `1.2345678901234568e20`). Stated limit: the digits are always
 *   JavaScript's, where MIT's are not always the shortest nor JavaScript's —
 *   for about one double in 280, it writes other digits that read back as the
 *   same double (`6.31e21` as `6.310000000000001e21`, `999999999999999.8` as
 *   `999999999999999.7`), and it writes a subnormal (below
 *   `2.2250738585072014e-308` in magnitude) with more digits than the shortest
 *   (`5e-324` as `4.9406564584124654e-324`). The layout rule above is MIT's
 *   for every double.
 * - **a boolean** — `#t` or `#f`.
 * - **a string** — in double quotes. The reader's seven escapes are written
 *   back as escapes: `"` as `\"`, `\` as `\\`, alarm (U+0007) `\a`, backspace
 *   (U+0008) `\b`, tab `\t`, newline `\n`, return `\r`. Every other control
 *   character — U+0000 to U+001F, U+007F, U+0080 to U+009F — is `\x`, its code
 *   in lower-case hexadecimal without leading zeros, and `;` (NUL `\x0;`, DEL
 *   `\x7f;`). Every other character as it is. Stated limit: MIT also escapes
 *   unassigned, private-use and format characters (U+00AD as `\xad;`, U+200B,
 *   U+2028, U+FEFF, U+E000 to U+F8FF), which are written here as they are.
 * - **a symbol** — its name exactly as it holds it. (MIT folds a symbol to
 *   lower case when it reads it; the shelf keeps the reader's text.)
 * - **the empty list** — `()`.
 * - **the unspecified value** — `#!unspecific`.
 * - **a primitive** — `#[compiled-procedure <name>]` (MIT's text names an
 *   address; this does not).
 * - **a pair** — a list in parentheses: the cars along the cdrs, each written
 *   by these rules, separated by single spaces; a tail that is not the empty
 *   list after ` . ` (`(1 . 2)`, `(a b . c)`). A list headed by `quote` is
 *   written as a list, never abbreviated (`(quote a)`). A pair reached twice
 *   is written twice (`((1) (1))`); only a cycle is the caller's to avoid.
 * - **any other value** — a machine's compound procedure, a value of no type
 *   the shelf names — exactly the text `describeProcedure` returns for it,
 *   wherever it stands. The shelf knows no machine: the form a machine's
 *   description takes is the machine's, and a machine's procedure must not
 *   carry a `type` the shelf names.
 *
 * Pure: the heap and the value are read, never written. The walk keeps its own
 * stack: a list of ten thousand elements, or one nested ten thousand deep, is
 * written without growing the JavaScript stack. A circular structure is not
 * detected — the caller must not pass one.
 */
export default function writeValue<TProcedure>(
	value: Value<TProcedure>,
	heap: Heap<TProcedure>,
	describeProcedure: (procedure: TProcedure) => string,
): string {
	let out = '';
	let stack: Stack<TProcedure> = {
		task: { tail: false, value },
		next: undefined,
	};
	while (stack !== undefined) {
		const { task, rest }: Popped<TProcedure> = pop(stack);
		stack = rest;
		if (typeof task === 'string') {
			out += task;
			continue;
		}
		const { tail, value: current } = task;
		if (isPair(current)) {
			const cell = heap[current.id];
			out += tail ? ' ' : '(';
			stack = push(push(rest, { tail: true, value: cell.cdr }), {
				tail: false,
				value: cell.car,
			});
		} else if (tail && isEmptyList(current)) {
			out += ')';
		} else if (tail) {
			out += ' . ';
			stack = push(push(rest, ')'), { tail: false, value: current });
		} else {
			out += isAtom(current) ? writeAtom(current) : describeProcedure(current);
		}
	}
	return out;
}

/** One pending piece of output: text, or a value still to write. */
type Task<TProcedure> =
	| string
	| { readonly tail: boolean; readonly value: Value<TProcedure> };

/** A shelf value that is neither a pair nor a machine's procedure. */
type ShelfAtom = Exclude<Value<never>, PairReference>;

/** The top task of a stack, and the stack under it. */
type Popped<TProcedure> = {
	readonly task: Task<TProcedure>;
	readonly rest: Stack<TProcedure>;
};

/** The walk's own stack, a linked list so no array is written. */
type Stack<TProcedure> =
	| { readonly task: Task<TProcedure>; readonly next: Stack<TProcedure> }
	| undefined;

const emptyListType = 'empty-list';

const shelfTypes = new Set([
	'exact-integer',
	'inexact-real',
	'boolean',
	'string',
	'symbol',
	emptyListType,
	'pair',
	'primitive',
	'unspecified',
]);

const stringEscapes: Readonly<Record<string, string>> = Object.freeze({
	'"': String.raw`\"`,
	'\\': String.raw`\\`,
	'\u0007': String.raw`\a`,
	'\b': String.raw`\b`,
	'\t': String.raw`\t`,
	'\n': String.raw`\n`,
	'\r': String.raw`\r`,
});

function pop<TProcedure>(
	stack: NonNullable<Stack<TProcedure>>,
): Popped<TProcedure> {
	return { task: stack.task, rest: stack.next };
}

function push<TProcedure>(
	next: Stack<TProcedure>,
	task: Task<TProcedure>,
): Stack<TProcedure> {
	return { task, next };
}

function isPair<TProcedure>(value: Value<TProcedure>): value is PairReference {
	return isShelfValue(value) && value.type === 'pair';
}

function isEmptyList<TProcedure>(value: Value<TProcedure>): boolean {
	return isShelfValue(value) && value.type === emptyListType;
}

function isAtom<TProcedure>(value: Value<TProcedure>): value is ShelfAtom {
	return isShelfValue(value) && value.type !== 'pair';
}

/** Whether the value is one of the shelf's own kinds, not a machine's procedure. */
function isShelfValue<TProcedure>(
	value: Value<TProcedure>,
): value is Value<never> {
	// WHY the cast: a machine's procedure is opaque to the shelf — assumed an
	// object (`TProcedure` is unconstrained) that may have no `type`; reading
	// it as `unknown` lets the check below decide.
	const { type } = value as { readonly type?: unknown };
	return typeof type === 'string' && shelfTypes.has(type);
}

function writeAtom(value: ShelfAtom): string {
	if (value.type === 'exact-integer') return value.value.toString();
	if (value.type === 'inexact-real') return writeReal(value.value);
	if (value.type === 'boolean') return value.value ? '#t' : '#f';
	if (value.type === 'string') return writeString(value.value);
	if (value.type === 'symbol') return value.name;
	if (value.type === emptyListType) return '()';
	if (value.type === 'unspecified') return '#!unspecific';
	return `#[compiled-procedure ${value.name}]`;
}

function writeString(text: string): string {
	const escaped = text.replaceAll(
		/["\\\u0000-\u001F\u007F-\u009F]/g,
		(character) =>
			stringEscapes[character] ??
			String.raw`\x${Number(character.codePointAt(0)).toString(16)};`,
	);
	return `"${escaped}"`;
}

function writeReal(x: number): string {
	if (Number.isNaN(x)) return '+nan.0';
	if (x === Infinity) return '+inf.0';
	if (x === -Infinity) return '-inf.0';
	if (x === 0) return Object.is(x, -0) ? '-0.' : '0.';
	const sign = x < 0 ? '-' : '';
	const { digits, point } = digitsOf(Math.abs(x));
	const { length } = digits;
	const positionalLength =
		point <= 0 ? length - point + 1 : Math.max(point, length);
	if (positionalLength > 18) {
		const rest = length > 1 ? `.${digits.slice(1)}` : '';
		return `${sign}${digits[0]}${rest}e${point - 1}`;
	}
	if (point <= 0) return `${sign}.${'0'.repeat(-point)}${digits}`;
	const padded = digits.padEnd(point, '0');
	return `${sign}${padded.slice(0, point)}.${padded.slice(point)}`;
}

/**
 * The shortest digits and point position of a positive finite double, read
 * from `String(x)`: `0.digits × 10^point`.
 */
function digitsOf(x: number): {
	readonly digits: string;
	readonly point: number;
} {
	const [mantissa, exponent = '0'] = String(x).split('e');
	const [whole, fraction = ''] = mantissa.split('.');
	const all = `${whole}${fraction}`;
	const significant = all.replace(/^0+/, '');
	const leadingZeros = all.length - significant.length;
	let end = significant.length;
	while (significant[end - 1] === '0') end -= 1;
	const digits = significant.slice(0, end);
	return { digits, point: whole.length - leadingZeros + Number(exponent) };
}
