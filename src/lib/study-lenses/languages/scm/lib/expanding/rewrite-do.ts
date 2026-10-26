import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import pickFreshNames from './pick-fresh-names.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

type Spec = {
	readonly variable: Piece;
	readonly init: Piece;
	readonly step: Piece;
};

type DoParts = {
	readonly specs: readonly Spec[];
	readonly test: Piece;
	readonly exprs: readonly Piece[];
	readonly commands: readonly Piece[];
};

/**
 * Rewrite one `do` form by its R7RS § 7.3 template — a letrec loop of a fresh
 * name over the variables, stepping each — or `null` when its shape does not
 * match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `do`, literally):
 * `(do ((var init step …) …) (test expr …) command …)` →
 * `(letrec ((loop (lambda (var …) (if test (begin (if #f #f) expr …) (begin command … (loop step' …)))))) (loop init …))`,
 * where each `step'` is the variable's step when its spec has one and the
 * variable itself when it has none (§ 7.3's `(do "step" x)` / `(do "step" x y)`).
 * So `(do ((i 0 (+ i 1))) ((= i 3) i))` gives
 * `(letrec ((loop (lambda (i) (if (= i 3) (begin (if #f #f) i) (begin (loop (+ i 1))))))) (loop 0))`.
 * `(if #f #f)` and the `begin`s stay even when empty of user forms.
 *
 * **Fresh names**: the loop from `pickFreshNames('loop', 1, avoid, form)`.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `do`; its second item a branch whose every item
 * is a branch of two or three items, none of them the leaf `.`, the first a
 * leaf; its third item a non-empty branch (the test, then its exprs) with
 * no `.` leaf among its items; no command the leaf `.`. `(do)`, `(do ())`,
 * `(do x (t))`, `(do ((i)) (t))`, `(do ((i 0 1 2)) (t))` and `(do () ())` give
 * `null`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each variable,
 * init, step, the test, each expr and each command are placed exactly as
 * `itemsOf` gave them; a variable without a step is placed twice (formal and
 * step'), so two output nodes share its origin. Every node the template adds —
 * the `letrec`, binding list, binding, `lambda`, formals, both `if`s, both
 * `begin`s and both loop calls as branches, and the leaves `letrec`, `lambda`,
 * `if`, `begin`, `#f` and each use of the loop name — is made with
 * `mintBranch` / `mintLeaf` and carries `{ from: F, rule: 'do' }`, `F` the
 * form's own `from` when copied and its `origin.from` when built.
 *
 * **Termination**: `do` steps down to `letrec`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `pickFreshNames`.
 *
 * Properties: for any well-formed `do` of n variable specs, the loop call that
 * closes the result has n + 1 items and its arguments are the inits in order;
 * and the loop name is neither in `avoid` nor a leaf of the form.
 */
export default function rewriteDo(
	form: Piece,
	avoid: AvoidNames,
): Piece | null {
	const parts = readDo(form);
	if (parts === null) {
		return null;
	}

	const { specs, test, exprs, commands } = parts;
	const [loop] = pickFreshNames('loop', 1, avoid, form);
	const origin: Origin = {
		from: form.kind === 'copied' ? form.from : form.origin.from,
		rule: 'do',
	};
	const loopCall = mintBranch(
		[mintLeaf(loop, origin), ...specs.map((spec) => spec.step)],
		origin,
	);
	const repeat = mintBranch(
		[mintLeaf('begin', origin), ...commands, loopCall],
		origin,
	);
	const finish = mintBranch(
		[
			mintLeaf('begin', origin),
			mintBranch(
				[
					mintLeaf('if', origin),
					mintLeaf('#f', origin),
					mintLeaf('#f', origin),
				],
				origin,
			),
			...exprs,
		],
		origin,
	);
	const lambda = mintBranch(
		[
			mintLeaf('lambda', origin),
			mintBranch(
				specs.map((spec) => spec.variable),
				origin,
			),
			mintBranch([mintLeaf('if', origin), test, finish, repeat], origin),
		],
		origin,
	);

	return mintBranch(
		[
			mintLeaf('letrec', origin),
			mintBranch(
				[mintBranch([mintLeaf(loop, origin), lambda], origin)],
				origin,
			),
			mintBranch(
				[mintLeaf(loop, origin), ...specs.map((spec) => spec.init)],
				origin,
			),
		],
		origin,
	);
}

function readDo(form: Piece): DoParts | null {
	const items = itemsOf(form);
	if (items === null || items.length < 3 || leafTextOf(items[0]) !== 'do') {
		return null;
	}

	const bindings = itemsOf(items[1]);
	const clause = itemsOf(items[2]);
	const commands = items.slice(3);
	if (bindings === null || clause === null || hasDot(commands)) {
		return null;
	}
	if (clause.length === 0 || hasDot(clause)) {
		return null;
	}

	const specs = bindings.map((binding) => readSpec(binding));
	if (!specs.every((spec): spec is Spec => spec !== null)) {
		return null;
	}

	return { specs, test: clause[0], exprs: clause.slice(1), commands };
}

function readSpec(piece: Piece): Spec | null {
	const parts = itemsOf(piece);
	if (parts === null || parts.length < 2 || parts.length > 3) {
		return null;
	}
	if (hasDot(parts) || leafTextOf(parts[0]) === null) {
		return null;
	}

	return {
		variable: parts[0],
		init: parts[1],
		step: parts.length === 3 ? parts[2] : parts[0],
	};
}

function hasDot(pieces: readonly Piece[]): boolean {
	return pieces.some((piece) => leafTextOf(piece) === '.');
}
