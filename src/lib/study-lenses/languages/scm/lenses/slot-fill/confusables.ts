import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

/**
 * Spellings a learner mixes up: each key is a leaf text, its value the spelling a
 * learner might write in its place.
 *
 * @remarks
 * An EDITORIAL table, deliberately small and deliberately visible, the second
 * source of decoys after the program's own unlifted vocabulary. A decoy is only
 * worth a chip if it is something the learner might have written, and a random
 * symbol is not that. Several values are other languages' spellings (`defun`,
 * `setq`, `endl`, `print`, `nil?`) on purpose: they are what a learner arriving
 * from those languages reaches for.
 *
 * A constant, not a parameter. A lens that disagrees with an entry raises it
 * here rather than forking the table.
 *
 * A FROZEN NULL-PROTOTYPE RECORD, so a leaf text the table does not hold — a
 * program's `constructor` or `toString` among them — is a miss rather than an
 * inherited member.
 */
const CONFUSABLES: Readonly<Record<string, string>> = freezeInPlace(
	Object.assign(Object.create(null) as Record<string, string>, {
		define: 'defun',
		lambda: 'lamda',
		let: 'let*',
		'let*': 'let',
		letrec: 'letrec*',
		if: 'when',
		cond: 'case',
		else: 'otherwise',
		begin: 'block',
		'set!': 'setq',
		car: 'cdr',
		cdr: 'car',
		cons: 'list',
		list: 'cons',
		append: 'concat',
		'null?': 'nil?',
		'eq?': 'eqv?',
		'eqv?': 'eq?',
		'equal?': 'eq?',
		'pair?': 'list?',
		display: 'print',
		newline: 'endl',
		quote: 'quasiquote',
		'#t': '#f',
		'#f': '#t',
		'+': '-',
		'-': '+',
		'*': '/',
		'/': '*',
		'<': '>',
		'>': '<',
		'=': 'eq?',
	}),
);

export default CONFUSABLES;
