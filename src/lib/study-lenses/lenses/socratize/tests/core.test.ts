import { describe, expect, it } from 'vitest';

import embody from '../../../languages/js/embodiments/js/index.js';
import analyzeMicroDecisions from '../../../languages/js/lib/questioning/socratizing/analyze-micro-decisions.js';
import socratizeCore from '../core.js';

function factsOf(source: string) {
	return embody(source).facts;
}

function modelOf(source: string) {
	return socratizeCore.readModel(embody(source));
}

function partitionOf(source: string) {
	return socratizeCore.partitionModel(modelOf(source));
}

function scopedOf(source: string) {
	return partitionOf(source).elementScoped;
}

function idsAt(source: string, offset: number) {
	return socratizeCore
		.questionsAt(scopedOf(source), offset)
		.map((entry) => entry.question.id);
}

function rungsOfIndex(source: string, index: number) {
	return socratizeCore.presentRungs(modelOf(source)[index]);
}

function engineQuestionsOf(source: string) {
	const result = analyzeMicroDecisions(embody(source));
	return result.ok ? result.questions : [];
}

describe('socratize core', () => {
	describe('the gate', () => {
		describe('serves an embodiment the engine and the surface can both use', () => {
			it.skip('a program that parses → true', () => {
				expect(socratizeCore.applicability(factsOf('const x = 1;'))).toBe(true);
			});

			it.skip('an empty program → true, because it parses and tiles', () => {
				expect(socratizeCore.applicability(factsOf(''))).toBe(true);
			});
		});

		describe('declines what the engine would refuse', () => {
			it.skip('a program that does not parse → false', () => {
				expect(socratizeCore.applicability(factsOf('const 1 = x'))).toBe(false);
			});

			it.skip('a failed scope environment → false, though the tree stands', () => {
				expect(
					socratizeCore.applicability({
						...factsOf('const x = 1;'),
						environment: {
							ok: false,
							cause: { stage: 'environment', message: 'projection threw' },
						},
					}),
				).toBe(false);
			});
		});

		describe('declines what only the surface needs', () => {
			it.skip('a successful tokens stage whose enrichment threw → false', () => {
				expect(
					socratizeCore.applicability({
						...factsOf('const x = 1;'),
						tokens: { ok: true, value: { tokens: [], comments: [] } },
					}),
				).toBe(false);
			});

			it.skip('a failed tokens stage carrying a bounded account → false', () => {
				expect(
					socratizeCore.applicability({
						...factsOf('const x = 1;'),
						tokens: {
							ok: false,
							cause: { stage: 'tokens', message: 'unterminated' },
							value: { tokens: [], comments: [] },
						},
					}),
				).toBe(false);
			});
		});

		describe('alignment with the engine, where the tiling is present', () => {
			it.skip('a parsing program: the gate agrees the engine serves', () => {
				expect(socratizeCore.applicability(factsOf('const x = 1;'))).toBe(
					analyzeMicroDecisions(embody('const x = 1;')).ok,
				);
			});

			it.skip('an unparseable program: the gate agrees the engine refuses', () => {
				expect(socratizeCore.applicability(factsOf('const 1 = x'))).toBe(
					analyzeMicroDecisions(embody('const 1 = x')).ok,
				);
			});

			it.skip('the tiling absent: the gate declines though the engine would serve', () => {
				expect(
					socratizeCore.applicability({
						...factsOf('const x = 1;'),
						tokens: { ok: true, value: { tokens: [], comments: [] } },
					}),
				).toBe(false);
			});
		});
	});

	describe('the configuration factory', () => {
		describe('Zero', () => {
			it.skip('no argument → the staged ladder', () => {
				expect(socratizeCore.config().disclosure).toBe('ladder');
			});

			it.skip('an empty overrides record → the staged ladder', () => {
				expect(socratizeCore.config({}).disclosure).toBe('ladder');
			});
		});

		describe('the declared knob', () => {
			it.skip('a recognized value is itself', () => {
				expect(socratizeCore.config({ disclosure: 'all' }).disclosure).toBe(
					'all',
				);
			});

			it.skip('the default value passed explicitly is itself', () => {
				expect(socratizeCore.config({ disclosure: 'ladder' }).disclosure).toBe(
					'ladder',
				);
			});

			it.skip('an unrecognized value resolves to the staged ladder', () => {
				expect(socratizeCore.config({ disclosure: 'gradual' }).disclosure).toBe(
					'ladder',
				);
			});

			it.skip('an explicitly undefined key is treated as absent', () => {
				expect(socratizeCore.config({ disclosure: undefined }).disclosure).toBe(
					'ladder',
				);
			});

			it.skip('null is a value, and an unrecognized one', () => {
				expect(socratizeCore.config({ disclosure: null }).disclosure).toBe(
					'ladder',
				);
			});
		});

		describe('the open shape', () => {
			it.skip('an unfamiliar key passes through unchanged', () => {
				expect(socratizeCore.config({ cohort: 'evening' }).cohort).toBe(
					'evening',
				);
			});

			it.skip('an unfamiliar key does not displace the declared one', () => {
				expect(socratizeCore.config({ cohort: 'evening' }).disclosure).toBe(
					'ladder',
				);
			});
		});

		describe('Interfaces', () => {
			it.skip('the resolved configuration is frozen', () => {
				expect(Object.isFrozen(socratizeCore.config())).toBe(true);
			});

			it.skip('the caller’s overrides object is not frozen as a side effect', () => {
				const overrides = { disclosure: 'all' };
				socratizeCore.config(overrides);
				expect(Object.isFrozen(overrides)).toBe(false);
			});
		});
	});

	describe('reading the model', () => {
		describe('Zero', () => {
			it.skip('an empty program → an empty model', () => {
				expect(modelOf('')).toEqual([]);
			});
		});

		describe('Many', () => {
			it.skip('a one-declaration program → four questions', () => {
				expect(modelOf('const x = 1;')).toHaveLength(4);
			});

			it.skip('nothing is filtered — the count is the engine’s', () => {
				expect(modelOf('const x = 1;')).toHaveLength(
					engineQuestionsOf('const x = 1;').length,
				);
			});

			it.skip('nothing is re-ordered — the ids are the engine’s, in order', () => {
				expect(modelOf('const x = 1;').map((question) => question.id)).toEqual(
					engineQuestionsOf('const x = 1;').map((question) => question.id),
				);
			});
		});

		describe('Exceptions', () => {
			it.skip('reading a model the gate would have declined throws', () => {
				expect(() => modelOf('const 1 = x')).toThrow(TypeError);
			});

			it.skip('the throw names the module', () => {
				expect(() => modelOf('const 1 = x')).toThrow('socratize');
			});
		});
	});

	describe('reading the drawn program', () => {
		describe('Zero', () => {
			it.skip('an empty program → no pieces', () => {
				expect(socratizeCore.readElements(factsOf(''))).toEqual([]);
			});
		});

		describe('Many', () => {
			it.skip('a one-declaration program → eight pieces', () => {
				expect(
					socratizeCore.readElements(factsOf('const x = 1;')),
				).toHaveLength(8);
			});

			it.skip('the pieces tile the source, so their texts rejoin it', () => {
				expect(
					socratizeCore
						.readElements(factsOf('const x = 1;'))
						.map((element) => element.text)
						.join(''),
				).toBe('const x = 1;');
			});

			it.skip('the pieces are in source order', () => {
				expect(
					socratizeCore
						.readElements(factsOf('const x = 1;'))
						.map((element) => element.start),
				).toEqual([0, 5, 6, 7, 8, 9, 10, 11]);
			});
		});

		describe('Exceptions', () => {
			it.skip('reading a tiling the gate would have declined throws', () => {
				expect(() =>
					socratizeCore.readElements({
						...factsOf('const x = 1;'),
						tokens: { ok: true, value: { tokens: [], comments: [] } },
					}),
				).toThrow(TypeError);
			});
		});
	});

	describe('partitioning the model', () => {
		describe('Zero', () => {
			it.skip('an empty model → no whole-program questions', () => {
				expect(partitionOf('').programLevel).toEqual([]);
			});

			it.skip('an empty model → no element-scoped questions', () => {
				expect(partitionOf('').elementScoped).toEqual([]);
			});
		});

		describe('One side only', () => {
			it.skip('a short program has no whole-program questions', () => {
				expect(partitionOf('const x = 1;').programLevel).toEqual([]);
			});

			it.skip('a short program’s questions are all element-scoped', () => {
				expect(partitionOf('const x = 1;').elementScoped).toHaveLength(4);
			});
		});

		describe('Many — both sides populated', () => {
			it.skip('a two-declaration program has one whole-program question', () => {
				expect(partitionOf('let a = 1; let b = 2;').programLevel).toHaveLength(
					1,
				);
			});

			it.skip('the whole-program side carries the read-aloud question', () => {
				expect(
					partitionOf('let a = 1; let b = 2;').programLevel[0]?.question.id,
				).toBe('read-aloud');
			});

			it.skip('the element-scoped side carries everything else', () => {
				expect(partitionOf('let a = 1; let b = 2;').elementScoped).toHaveLength(
					10,
				);
			});

			it.skip('a question anchored to a whole statement stays element-scoped', () => {
				expect(
					partitionOf('while (x) { y(); }').elementScoped.map(
						(entry) => entry.question.id,
					),
				).toContain('while-loop-behavior');
			});
		});

		describe('Boundaries — the model index rides through the split', () => {
			it.skip('the whole-program question keeps its own position in the model', () => {
				expect(
					partitionOf('let a = 1; let b = 2;').programLevel[0]?.index,
				).toBe(4);
			});

			it.skip('a side position is not a model index once the sides interleave', () => {
				expect(
					partitionOf('let a = 1; let b = 2;').elementScoped[4]?.index,
				).toBe(5);
			});

			it.skip('both sides’ indices, together, are every position in the model', () => {
				const { programLevel, elementScoped } = partitionOf(
					'let a = 1; let b = 2;',
				);
				expect(
					[...programLevel, ...elementScoped]
						.map((entry) => entry.index)
						.toSorted((one, other) => one - other),
				).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
			});
		});
	});

	describe('resolving a pick', () => {
		describe('Zero', () => {
			it.skip('an empty side resolves nothing', () => {
				expect(socratizeCore.questionsAt([], 0)).toEqual([]);
			});

			it.skip('an offset past every anchor resolves nothing', () => {
				expect(idsAt('const x = 1;', 12)).toEqual([]);
			});

			it.skip('a line terminator between statements resolves nothing', () => {
				expect(idsAt('let a = 1;\nlet b = 2;', 10)).toEqual([]);
			});
		});

		describe('One anchor', () => {
			it.skip('the program’s first offset resolves its declaration’s questions', () => {
				expect(idsAt('const x = 1;', 0)).toEqual([
					'naming-descriptiveness',
					'unused-variable',
					'what-is-declared',
				]);
			});

			it.skip('whitespace inside an anchor resolves that anchor', () => {
				expect(idsAt('const x = 1;', 9)).toHaveLength(3);
			});
		});

		describe('Many — nested anchors', () => {
			it.skip('an offset inside a nested anchor resolves both', () => {
				expect(idsAt('const x = 1;', 10)).toHaveLength(4);
			});

			it.skip('the innermost anchor comes first', () => {
				expect(idsAt('const x = 1;', 10)[0]).toBe('literal-type');
			});

			it.skip('the enclosing anchors follow, in the model’s own order', () => {
				expect(idsAt('const x = 1;', 10).slice(1)).toEqual([
					'naming-descriptiveness',
					'unused-variable',
					'what-is-declared',
				]);
			});

			it.skip('a deeply nested offset resolves eight questions', () => {
				expect(
					idsAt(
						"const d = getData();\nif (d.length > 0) {\n  console.log(d[0]);\n} else {\n  console.log('none');\n}\n",
						36,
					),
				).toHaveLength(8);
			});

			it.skip('the deepest anchor still comes first there', () => {
				expect(
					idsAt(
						"const d = getData();\nif (d.length > 0) {\n  console.log(d[0]);\n} else {\n  console.log('none');\n}\n",
						36,
					)[0],
				).toBe('literal-type');
			});
		});

		describe('Boundaries — containment is half-open', () => {
			it.skip('an offset on an anchor’s start belongs to that anchor', () => {
				expect(idsAt('const x = 1;', 10)).toContain('literal-type');
			});

			it.skip('an offset on an anchor’s end belongs to the enclosing one', () => {
				expect(idsAt('const x = 1;', 11)).not.toContain('literal-type');
			});

			it.skip('that offset still resolves the enclosing anchor', () => {
				expect(idsAt('const x = 1;', 11)).toHaveLength(3);
			});
		});

		describe('Boundaries — the order is total and stable', () => {
			it.skip('questions sharing one anchor keep the model’s order', () => {
				expect(
					socratizeCore
						.questionsAt(scopedOf('const x = 1;'), 0)
						.map((entry) => entry.index),
				).toEqual([0, 1, 2]);
			});

			it.skip('the resolution reverses the model’s outermost-first order', () => {
				expect(
					socratizeCore
						.questionsAt(scopedOf('const x = 1;'), 10)
						.map((entry) => entry.index),
				).toEqual([3, 0, 1, 2]);
			});
		});

		describe('Simple — the property the surface is made of', () => {
			it.skip('consecutive pieces within one statement resolve the identical set', () => {
				expect(idsAt('const x = 1;', 5)).toEqual(idsAt('const x = 1;', 6));
			});

			it.skip('the run reaches six consecutive pieces on a one-line program', () => {
				expect(idsAt('const x = 1;', 8)).toEqual(idsAt('const x = 1;', 0));
			});

			it.skip('a whole-program question is never resolved by a pick', () => {
				expect(idsAt('let a = 1; let b = 2;', 0)).not.toContain('read-aloud');
			});
		});
	});

	describe('a question’s present rungs', () => {
		describe('One', () => {
			it.skip('a single-rung question → that rung alone', () => {
				expect(rungsOfIndex('const x = 1;', 3)).toEqual(['pointed']);
			});

			it.skip('a question with no open rung opens on pointed', () => {
				expect(rungsOfIndex('const x = 1;', 3)[0]).toBe('pointed');
			});
		});

		describe('Many — sorted into ladder order', () => {
			it.skip('a two-rung question emitted in order keeps it', () => {
				expect(rungsOfIndex('const x = 1;', 1)).toEqual(['open', 'pointed']);
			});

			it.skip('a two-rung question emitted out of order is sorted', () => {
				expect(rungsOfIndex('if (a == b) { c(); }', 0)).toEqual([
					'open',
					'pointed',
				]);
			});

			it.skip('a three-rung question emitted in order keeps it', () => {
				expect(rungsOfIndex('const x = 1;', 0)).toEqual([
					'open',
					'pointed',
					'comparative',
				]);
			});

			it.skip('a three-rung question emitted out of order is sorted', () => {
				expect(rungsOfIndex('while (x) { y(); }', 1)).toEqual([
					'open',
					'pointed',
					'comparative',
				]);
			});

			it.skip('the lowest present rung is always first', () => {
				expect(rungsOfIndex('while (x) { y(); }', 1)[0]).toBe('open');
			});
		});

		describe('Simple — distinct', () => {
			it.skip('a rung named twice is reported once', () => {
				expect(
					socratizeCore.presentRungs({
						...modelOf('const x = 1;')[0],
						questions: [
							{ register: 'open', text: 'why this name?' },
							{ register: 'open', text: 'who reads it?' },
						],
					}),
				).toEqual(['open']);
			});

			it.skip('no question in the catalog needs that clause today', () => {
				expect(
					modelOf('let a = 1; let b = 2;').filter(
						(question) =>
							new Set(question.questions.map((prompt) => prompt.register))
								.size !== question.questions.length,
					),
				).toEqual([]);
			});
		});
	});

	describe('the rungs a card draws', () => {
		describe('Zero and One', () => {
			it.skip('a card with no recorded depth draws one rung', () => {
				expect(
					socratizeCore.shownRungs(['open', 'pointed', 'comparative']).shown,
				).toEqual(['open']);
			});

			it.skip('a card with no recorded depth can still escalate', () => {
				expect(socratizeCore.shownRungs(['open', 'pointed']).canEscalate).toBe(
					true,
				);
			});

			it.skip('a single-rung question at arrival draws that rung', () => {
				expect(socratizeCore.shownRungs(['pointed'], 1).shown).toEqual([
					'pointed',
				]);
			});

			it.skip('a single-rung question offers no escalation', () => {
				expect(socratizeCore.shownRungs(['pointed'], 1).canEscalate).toBe(
					false,
				);
			});
		});

		describe('Many', () => {
			it.skip('a three-rung question at arrival draws the lowest alone', () => {
				expect(
					socratizeCore.shownRungs(['open', 'pointed', 'comparative'], 1).shown,
				).toEqual(['open']);
			});

			it.skip('an escalated card keeps the rungs below it on screen', () => {
				expect(
					socratizeCore.shownRungs(['open', 'pointed', 'comparative'], 2).shown,
				).toEqual(['open', 'pointed']);
			});
		});

		describe('Boundaries — the cap', () => {
			it.skip('a depth past the rungs present draws them all', () => {
				expect(socratizeCore.shownRungs(['open', 'pointed'], 9).shown).toEqual([
					'open',
					'pointed',
				]);
			});

			it.skip('a fully revealed card offers no escalation', () => {
				expect(
					socratizeCore.shownRungs(['open', 'pointed'], 2).canEscalate,
				).toBe(false);
			});

			it.skip('a partly revealed card offers one', () => {
				expect(
					socratizeCore.shownRungs(['open', 'pointed'], 1).canEscalate,
				).toBe(true);
			});
		});
	});

	describe('what the pure layer returns', () => {
		it.skip('the partition is frozen', () => {
			expect(Object.isFrozen(partitionOf('const x = 1;'))).toBe(true);
		});

		it.skip('the partition’s sides are frozen', () => {
			expect(Object.isFrozen(partitionOf('const x = 1;').elementScoped)).toBe(
				true,
			);
		});

		it.skip('a resolved pick is frozen', () => {
			expect(
				Object.isFrozen(socratizeCore.questionsAt(scopedOf('const x = 1;'), 0)),
			).toBe(true);
		});

		it.skip('the present rungs are frozen', () => {
			expect(Object.isFrozen(rungsOfIndex('const x = 1;', 0))).toBe(true);
		});

		it.skip('what a card draws is frozen', () => {
			expect(
				Object.isFrozen(socratizeCore.shownRungs(['open', 'pointed'], 1)),
			).toBe(true);
		});

		it.skip('the rungs a card draws are frozen too', () => {
			expect(
				Object.isFrozen(socratizeCore.shownRungs(['open', 'pointed'], 1).shown),
			).toBe(true);
		});

		it.skip('the model arrives frozen from the engine and is passed on', () => {
			expect(Object.isFrozen(modelOf('const x = 1;'))).toBe(true);
		});

		it.skip('resolving a pick does not reorder the side it was given', () => {
			const scoped = scopedOf('const x = 1;');
			socratizeCore.questionsAt(scoped, 10);
			expect(scoped.map((entry) => entry.index)).toEqual([0, 1, 2, 3]);
		});
	});
});
