import { describe, expect, it } from 'vitest';

import deriveTokens from '../derive-tokens.js';
import embody from '../index.js';

describe('failure accounts', () => {
	describe('the token prefix', () => {
		it('a stop before any complete turn publishes an empty prefix', () => {
			const stage = deriveTokens({ source: '@', type: 'module' });
			expect(!stage.ok && stage.value?.tokens).toEqual([]);
		});

		it('an empty prefix carries an empty bounded sequence, not an absent one', () => {
			const stage = deriveTokens({ source: '@', type: 'module' });
			expect(!stage.ok && stage.value?.inputElements).toEqual([]);
		});

		it('a one-turn reading keeps its one token', () => {
			const stage = deriveTokens({ source: 'let @', type: 'module' });
			expect(!stage.ok && stage.value?.tokens.length).toBe(1);
		});

		it('a longer reading keeps every completed turn', () => {
			const stage = deriveTokens({ source: "let x = 'oops", type: 'module' });
			expect(!stage.ok && stage.value?.tokens.length).toBe(3);
		});

		it('comments set aside before the stop travel with the prefix', () => {
			const stage = deriveTokens({ source: '//c\nlet @', type: 'module' });
			expect(!stage.ok && stage.value?.comments.length).toBe(1);
		});

		it('a stop with no comment set aside carries an empty comment channel', () => {
			const stage = deriveTokens({ source: 'let @', type: 'module' });
			expect(!stage.ok && stage.value?.comments).toEqual([]);
		});

		it('every comment set aside before the stop is kept', () => {
			const stage = deriveTokens({ source: '//a\n//b\nlet @', type: 'module' });
			expect(!stage.ok && stage.value?.comments.length).toBe(2);
		});

		it('the bounded sequence starts at offset zero', () => {
			const stage = deriveTokens({ source: "let x = 'oops", type: 'module' });
			expect(!stage.ok && stage.value?.inputElements?.[0]?.start).toBe(0);
		});

		it('the bounded sequence ends at the last token when no comment follows', () => {
			const stage = deriveTokens({ source: "let x = 'oops", type: 'module' });
			expect(!stage.ok && stage.value?.inputElements?.at(-1)?.end).toBe(7);
		});

		it('the extent follows the later channel when a comment outlasts the tokens', () => {
			const stage = deriveTokens({ source: 'let //c\n@', type: 'module' });
			expect(!stage.ok && stage.value?.inputElements?.at(-1)?.end).toBe(7);
		});

		it('the bounded texts join to the sliced source when the comment outlasts the tokens', () => {
			const stage = deriveTokens({ source: 'let //c\n@', type: 'module' });
			expect(
				!stage.ok &&
					stage.value?.inputElements?.map((element) => element.text).join(''),
			).toBe('let //c');
		});

		it('the bounded texts join to the sliced source when no comment follows', () => {
			const stage = deriveTokens({ source: "let x = 'oops", type: 'module' });
			expect(
				!stage.ok &&
					stage.value?.inputElements?.map((element) => element.text).join(''),
			).toBe('let x =');
		});

		it('the bounded texts join to the sliced source when the tokens outlast the comment', () => {
			const stage = deriveTokens({ source: '//c\nlet @', type: 'module' });
			expect(
				!stage.ok &&
					stage.value?.inputElements?.map((element) => element.text).join(''),
			).toBe('//c\nlet');
		});

		it('the extent sits at or before the reported stopping point', () => {
			const stage = deriveTokens({ source: "let x = 'oops", type: 'module' });
			expect(
				!stage.ok &&
					stage.cause.offset !== undefined &&
					(stage.value?.inputElements?.at(-1)?.end ??
						Number.MAX_SAFE_INTEGER) <= stage.cause.offset,
			).toBe(true);
		});

		it('a reading of many statements keeps every completed turn', () => {
			const stage = deriveTokens({
				source: "let a = 1; let b = 'oops",
				type: 'module',
			});
			expect(!stage.ok && stage.value?.tokens.length).toBe(8);
		});

		it('the bounded sequence tiles the longer prefix completely', () => {
			const stage = deriveTokens({
				source: "let a = 1; let b = 'oops",
				type: 'module',
			});
			expect(!stage.ok && stage.value?.inputElements?.length).toBe(14);
		});

		it('a failing prefix freezes its own token while the singleton type stays untouched', () => {
			const { facts } = embody('let @');
			const prefix = facts.tokens.ok ? undefined : facts.tokens.value;
			expect(
				prefix !== undefined &&
					Object.isFrozen(prefix.tokens[0]) &&
					!Object.isFrozen(prefix.tokens[0].type),
			).toBe(true);
		});

		it('bounded element token indices stay inside the prefix', () => {
			const stage = deriveTokens({
				source: "let a = 1; let b = 'oops",
				type: 'module',
			});
			const prefix = stage.ok ? undefined : stage.value;
			const tokenCount = prefix?.tokens.length ?? 0;
			expect(
				prefix?.inputElements?.every((element) =>
					element.tokenIndices.every((index) => index < tokenCount),
				),
			).toBe(true);
		});
	});

	describe('the recovered account', () => {
		it('a program that lexes but does not parse carries a recovered tree', () => {
			const { facts } = embody('const x = ;');
			expect(!facts.ast.ok && facts.ast.value?.type).toBe('Program');
		});

		it('the recovered tree carries the statement the reader recovered', () => {
			const { facts } = embody('const x = ;');
			const statement = facts.ast.ok ? undefined : facts.ast.value?.body[0];
			expect(statement?.type).toBe('VariableDeclaration');
		});

		it('the invented nodes are enumerated exactly when the tree is published', () => {
			const { facts } = embody('const x = ;');
			expect(
				!facts.ast.ok &&
					facts.ast.value !== undefined &&
					Array.isArray(facts.ast.invented),
			).toBe(true);
		});

		it('every enumerated invention is a node of the recovered tree itself', () => {
			const { facts } = embody('const x = ;');
			const recovered = facts.ast.ok ? undefined : facts.ast.value;
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			const members = new Set<unknown>();
			const pending: unknown[] = [recovered];
			while (pending.length > 0) {
				const candidate = pending.pop();
				if (
					typeof candidate === 'object' &&
					candidate !== null &&
					!members.has(candidate)
				) {
					members.add(candidate);
					const slots = candidate as unknown as Record<string, unknown>;
					pending.push(...Object.values(slots));
				}
			}
			expect(
				invented.length > 0 && invented.every((node) => members.has(node)),
			).toBe(true);
		});

		it('a recovery inventing nothing enumerates the empty account', () => {
			const { facts } = embody('foo(1,2');
			expect(
				!facts.ast.ok &&
					facts.ast.value !== undefined &&
					facts.ast.invented?.length === 0,
			).toBe(true);
		});

		it('the accounts still derive over an invention-free recovery', () => {
			const { facts } = embody('foo(1,2');
			expect(
				!facts.entwined.ok &&
					facts.entwined.value !== undefined &&
					!facts.environment.ok &&
					facts.environment.value !== undefined,
			).toBe(true);
		});

		it('an invention-free recovery marks nothing', () => {
			const { facts } = embody('foo(1,2');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const references = root
				? [root, ...root.childScopes].flatMap((scope) => scope.references)
				: [];
			expect(
				references.length > 0 &&
					references.every((reference) => !('invented' in reference)),
			).toBe(true);
		});

		it('a reading inventing twice enumerates both inventions distinctly', () => {
			const { facts } = embody('const x = ; const y = ;');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			expect(invented.length === 2 && new Set(invented).size === 2).toBe(true);
		});

		it('an invention bridging a missing source string is enumerated too', () => {
			const { facts } = embody('import x from');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			expect(invented.some((node) => node.type === 'Literal')).toBe(true);
		});

		it('a tokens failure publishes no recovered tree', () => {
			const { facts } = embody('@');
			expect(!facts.ast.ok && facts.ast.value === undefined).toBe(true);
		});

		it('a tokens failure enumerates no inventions either', () => {
			const { facts } = embody('@');
			expect(!facts.ast.ok && facts.ast.invented === undefined).toBe(true);
		});

		it('a tokens failure publishes no recovered binding', () => {
			const { facts } = embody('@');
			expect(!facts.entwined.ok && facts.entwined.value === undefined).toBe(
				true,
			);
		});

		it('a tokens failure publishes no environment account', () => {
			const { facts } = embody('@');
			expect(
				!facts.environment.ok && facts.environment.value === undefined,
			).toBe(true);
		});

		it('the entwined account binds the recovered tree, not another', () => {
			const { facts } = embody('const x = ;');
			const recovered = facts.ast.ok ? undefined : facts.ast.value;
			expect(!facts.entwined.ok && facts.entwined.value?.root.node).toBe(
				recovered,
			);
		});

		it('the recovered binding resolves a path to its very node', () => {
			const { facts } = embody('const x = ;');
			const recovered = facts.ast.ok ? undefined : facts.ast.value;
			const declaration = recovered?.body[0];
			const id =
				declaration?.type === 'VariableDeclaration'
					? declaration.declarations[0]?.id
					: undefined;
			const bound = facts.entwined.ok
				? undefined
				: facts.entwined.value?.byPath['$.body.0.declarations.0.id']?.node;
			expect(id !== undefined && bound === id).toBe(true);
		});

		it('the recovered binding indexes every source offset', () => {
			const source = 'const x = ;';
			const { facts } = embody(source);
			expect(!facts.entwined.ok && facts.entwined.value?.byOffset.length).toBe(
				source.length,
			);
		});

		it('the recovered binding resolves an offset to its deepest node', () => {
			const { facts } = embody('const x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			expect(
				binding !== undefined &&
					binding.byOffset[6] === binding.byPath['$.body.0.declarations.0.id'],
			).toBe(true);
		});

		it('an invented node covers no offset — its ancestor stands', () => {
			const { facts } = embody('const x = ;');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			expect(
				invented.length > 0 &&
					binding !== undefined &&
					binding.byOffset[10] === binding.byPath['$.body.0'] &&
					invented.every((node) => binding.byOffset[10]?.node !== node),
			).toBe(true);
		});

		it('the recovered binding carries the paren record the reader made', () => {
			const { facts } = embody('const x = (1 + 2); const y = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			expect(binding?.parenSpans['$.body.0.declarations.0.init']).toEqual([
				{ start: 10, end: 17 },
			]);
		});

		it('a paren span on the recovered arm freezes with its record', () => {
			const { facts } = embody('const x = (1 + 2); const y = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const spans = binding?.parenSpans['$.body.0.declarations.0.init'];
			expect(spans !== undefined && Object.isFrozen(spans[0])).toBe(true);
		});

		it('two pairs key the record, one over an expression resting on invention', () => {
			const { facts } = embody('const a = (1); const y = (2 + ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			expect(binding?.parenSpans).toEqual({
				'$.body.0.declarations.0.init': [{ start: 10, end: 13 }],
				'$.body.1.declarations.0.init': [{ start: 25, end: 30 }],
			});
		});

		it('the recovered root ties every token of the reading', () => {
			const { facts } = embody('const x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const published = facts.tokens.ok
				? facts.tokens.value.tokens.length
				: undefined;
			expect(
				published !== undefined && binding?.root.tokens.length === published,
			).toBe(true);
		});

		it('a recovered declarator ties only the tokens it spans', () => {
			const { facts } = embody('const x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const declarator = binding?.byPath['$.body.0.declarations.0'];
			expect(declarator?.tokens.length).toBe(2);
		});

		it('the recovered binding ties the very tokens the machine read', () => {
			const { facts } = embody('const x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const tied = binding?.root.tokens[0]?.token;
			const published = facts.tokens.ok
				? facts.tokens.value.tokens[0]
				: undefined;
			expect(published !== undefined && tied === published).toBe(true);
		});

		it('the recovered root ties every comment the machine set aside', () => {
			const { facts } = embody('// c\nconst x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const published = facts.tokens.ok
				? facts.tokens.value.comments.length
				: undefined;
			expect(
				published !== undefined &&
					published > 0 &&
					binding?.root.comments.length === published,
			).toBe(true);
		});

		it('a recovered declarator ties only the comment inside its span', () => {
			const { facts } = embody('const x = /* c */ ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const declarator = binding?.byPath['$.body.0.declarations.0'];
			expect(declarator?.comments.length).toBe(1);
		});

		it('the comment stays off the recovered id beside it', () => {
			const { facts } = embody('const x = /* c */ ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const id = binding?.byPath['$.body.0.declarations.0.id'];
			expect(id?.comments.length).toBe(0);
		});

		it('the recovered binding ties the very comment the machine set aside', () => {
			const { facts } = embody('// c\nconst x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const tied = binding?.root.comments[0]?.comment;
			const published = facts.tokens.ok
				? facts.tokens.value.comments[0]
				: undefined;
			expect(published !== undefined && tied === published).toBe(true);
		});

		it('a leading comment on the recovered arm sits before the first token', () => {
			const { facts } = embody('// c\nconst x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const tie = binding?.root.comments[0];
			const first = binding?.root.tokens[0];
			expect(
				first !== undefined && tie?.previous === null && tie?.next === first,
			).toBe(true);
		});

		it('the environment account reads the recovered tree', () => {
			const { facts } = embody('const x = ;');
			expect(!facts.environment.ok && facts.environment.value?.root.type).toBe(
				'global',
			);
		});

		it('the environment account holds the very recovered tree ast built', () => {
			const { facts } = embody('const x = ;');
			const recovered = facts.ast.ok ? undefined : facts.ast.value;
			expect(!facts.environment.ok && facts.environment.value?.root.block).toBe(
				recovered,
			);
		});

		it('an environment element resting on invention is marked', () => {
			const { facts } = embody('const x = ;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			expect(
				root !== undefined &&
					[root, ...root.childScopes].some((scope) =>
						scope.references.some((reference) => reference.invented === true),
					),
			).toBe(true);
		});

		it('a real reference beside an invention stays unmarked', () => {
			const { facts } = embody('const x = ; y;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const references = root
				? [root, ...root.childScopes].flatMap((scope) => scope.references)
				: [];
			const marked = references.filter(
				(reference) => reference.invented === true,
			);
			expect(references.length === 3 && marked.length === 1).toBe(true);
		});

		it('a reading inventing twice marks each resting reference, no other', () => {
			const { facts } = embody('const x = ; const y = ;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const references = root
				? [root, ...root.childScopes].flatMap((scope) => scope.references)
				: [];
			const marked = references.filter(
				(reference) => reference.invented === true,
			);
			expect(references.length === 4 && marked.length === 2).toBe(true);
		});

		it('an invention-free recovery marks no definition', () => {
			const { facts } = embody('const a = 1; foo(1,2');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const definitions = root
				? [root, ...root.childScopes].flatMap((scope) =>
						scope.variables.flatMap((variable) => variable.defs),
					)
				: [];
			expect(
				definitions.length > 0 &&
					definitions.every((definition) => !('invented' in definition)),
			).toBe(true);
		});

		it('a definition resting on invention is marked', () => {
			const { facts } = embody('const = 5');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const definitions = root
				? [root, ...root.childScopes].flatMap((scope) =>
						scope.variables.flatMap((variable) => variable.defs),
					)
				: [];
			const marked = definitions.filter(
				(definition) => definition.invented === true,
			);
			expect(definitions.length === 1 && marked.length === 1).toBe(true);
		});

		it('a real definition beside an invented one stays unmarked', () => {
			const { facts } = embody('const = 5; const z = 1;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const definitions = root
				? [root, ...root.childScopes].flatMap((scope) =>
						scope.variables.flatMap((variable) => variable.defs),
					)
				: [];
			const marked = definitions.filter(
				(definition) => definition.invented === true,
			);
			expect(definitions.length === 2 && marked.length === 1).toBe(true);
		});

		it('a real definition over an invented initializer stays unmarked', () => {
			// the declared name is real while the declarator's subtree holds the
			// invention — a marker keyed on the declaring node would wrongly mark
			const { facts } = embody('const x = ;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const definitions = root
				? [root, ...root.childScopes].flatMap((scope) =>
						scope.variables.flatMap((variable) => variable.defs),
					)
				: [];
			expect(
				definitions.length === 1 &&
					definitions.every((definition) => !('invented' in definition)),
			).toBe(true);
		});

		it('the marked definitions rest on the enumerated inventions by name', () => {
			const { facts } = embody('const = 5');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const definitions = root
				? [root, ...root.childScopes].flatMap((scope) =>
						scope.variables.flatMap((variable) => variable.defs),
					)
				: [];
			const marked = definitions.filter(
				(definition) => definition.invented === true,
			);
			expect(
				marked.length === invented.length &&
					marked.every((definition) => invented.includes(definition.name)),
			).toBe(true);
		});

		it('an invention-free recovery marks no variable', () => {
			const { facts } = embody('const a = 1; foo(1,2');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			expect(
				variables.length > 0 &&
					variables.every((variable) => !('invented' in variable)),
			).toBe(true);
		});

		it('a variable introduced by invention is marked', () => {
			const { facts } = embody('const = 5');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			const marked = variables.filter((variable) => variable.invented === true);
			expect(variables.length === 1 && marked.length === 1).toBe(true);
		});

		it('a real variable beside an invented one stays unmarked', () => {
			const { facts } = embody('const = 5; const z = 1;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			const marked = variables.filter((variable) => variable.invented === true);
			expect(variables.length === 2 && marked.length === 1).toBe(true);
		});

		it('a real variable over an invented initializer stays unmarked', () => {
			// negative control, not a leg-discriminator: the dummy read resolves
			// to nothing, so the identifiers leg and the subsumed resolves-through
			// reading agree here
			const { facts } = embody('const x = ;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			expect(
				variables.length === 1 &&
					variables.every((variable) => !('invented' in variable)),
			).toBe(true);
		});

		it('a marked variable rests on an enumerated invention itself', () => {
			const { facts } = embody('const = 5');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			const marked = variables.filter((variable) => variable.invented === true);
			expect(
				marked.length > 0 &&
					marked.every((variable) =>
						variable.identifiers.some((identifier) =>
							invented.includes(identifier),
						),
					),
			).toBe(true);
		});

		it('an invention on the declaration source leaves its binding unmarked', () => {
			// the invented Literal sits on the declaration's source, never on the
			// binding's own name or node — silence by design, not missed coverage
			const { facts } = embody('import x from');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const definitions = root
				? [root, ...root.childScopes].flatMap((scope) =>
						scope.variables.flatMap((variable) => variable.defs),
					)
				: [];
			expect(
				invented.length > 0 &&
					definitions.length === 1 &&
					definitions.every((definition) => !('invented' in definition)),
			).toBe(true);
		});

		it('the marked references rest on the enumerated inventions themselves', () => {
			const { facts } = embody('const x = ; const y = ;');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const references = root
				? [root, ...root.childScopes].flatMap((scope) => scope.references)
				: [];
			const marked = references.filter(
				(reference) => reference.invented === true,
			);
			expect(
				marked.length === invented.length &&
					marked.every((reference) => invented.includes(reference.identifier)),
			).toBe(true);
		});

		it('the accounts freeze with their arms', () => {
			const { facts } = embody('const x = ;');
			const recovered = facts.ast.ok ? undefined : facts.ast.value;
			expect(recovered !== undefined && Object.isFrozen(recovered)).toBe(true);
		});

		it('an invented node freezes with the recovered tree that holds it', () => {
			const { facts } = embody('const x = ;');
			const invented = facts.ast.ok ? [] : (facts.ast.invented ?? []);
			expect(
				invented.length > 0 && invented.every((node) => Object.isFrozen(node)),
			).toBe(true);
		});

		it('the recovered binding freezes with its arm', () => {
			const { facts } = embody('const x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			expect(
				binding !== undefined &&
					Object.isFrozen(binding) &&
					Object.isFrozen(binding.root),
			).toBe(true);
		});

		it('an entry inside the recovered binding freezes with the arm too', () => {
			const { facts } = embody('const x = ;');
			const binding = facts.entwined.ok ? undefined : facts.entwined.value;
			const entry = binding?.byPath['$.body.0.declarations.0.id'];
			expect(entry !== undefined && Object.isFrozen(entry)).toBe(true);
		});

		it('the environment reading freezes with its arm', () => {
			const { facts } = embody('const x = ;');
			const reading = facts.environment.ok
				? undefined
				: facts.environment.value;
			expect(
				reading !== undefined &&
					Object.isFrozen(reading) &&
					Object.isFrozen(reading.root),
			).toBe(true);
		});

		it('a variable inside the environment reading freezes with the arm too', () => {
			const { facts } = embody('const x = ;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			expect(
				variables.length > 0 &&
					variables.every((variable) => Object.isFrozen(variable)),
			).toBe(true);
		});

		it('a definition inside the environment reading freezes with the arm too', () => {
			const { facts } = embody('const x = ;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			const definition = variables[0]?.defs[0];
			expect(definition !== undefined && Object.isFrozen(definition)).toBe(
				true,
			);
		});

		it('a reference inside the environment reading freezes with the arm too', () => {
			const { facts } = embody('const x = ;');
			const root = facts.environment.ok
				? undefined
				: facts.environment.value?.root;
			const variables = root
				? [root, ...root.childScopes].flatMap((scope) => scope.variables)
				: [];
			const reference = variables[0]?.references[0];
			expect(reference !== undefined && Object.isFrozen(reference)).toBe(true);
		});

		it('the cause still names the failing stage beside its account', () => {
			const { facts } = embody('const x = ;');
			expect(!facts.ast.ok && facts.ast.cause.stage).toBe('ast');
		});

		it('the cause still reports the stopping point beside its account', () => {
			const { facts } = embody('const x = ;');
			expect(!facts.ast.ok && facts.ast.cause.offset).toBe(10);
		});

		it("the cause still speaks in the parser's voice beside its account", () => {
			const { facts } = embody('const x = ;');
			expect(!facts.ast.ok && facts.ast.cause.message).toContain(
				'Unexpected token',
			);
		});

		it('phase accessibility is unchanged by an account', () => {
			const { study } = embody('const x = ;');
			expect(
				study.ast.accessible &&
					!study.environment.accessible &&
					!study.evaluation.accessible,
			).toBe(true);
		});

		it('a barred phase carries the very upstream cause at the public surface', () => {
			const { facts, study } = embody('const x = ;');
			expect(
				!facts.entwined.ok &&
					!study.environment.accessible &&
					study.environment.cause === facts.entwined.cause,
			).toBe(true);
		});

		it('the evaluation door carries the same upstream cause', () => {
			const { facts, study } = embody('const x = ;');
			expect(
				!facts.entwined.ok &&
					!study.evaluation.accessible &&
					study.evaluation.cause === facts.entwined.cause,
			).toBe(true);
		});
	});
});
