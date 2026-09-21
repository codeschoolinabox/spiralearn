/**
 * @file Canonical types for the socratize lens.
 *
 * The domain model in TypeScript: the model the engine emits, one question
 * with the position it holds in that model, the split of the model into the
 * two surfaces that draw it, the per-card revealed depth, and the one
 * configuration knob.
 *
 * See `./README.md` for the vocabulary these types encode — the partition,
 * the Feedback Ladder, the anchor, the pick and its resolution — and
 * `./DOCS.md` for the shape a correct implementation must take. The
 * questions themselves are not derived here; see
 * `../../languages/js/lib/questioning/socratizing/README.md`.
 */

import type {
	CodeQuestion,
	QuestionRegister,
} from '../../languages/js/lib/questioning/socratizing/types.js';

/**
 * ⚠ **Five types this module deliberately does not declare**, recorded here
 * so none is re-invented by a reader who expects it:
 *
 * - **`Rung`.** `register` already has three names — the engine's field,
 *   this document's prose, and the DOM attribute. A fourth appearing in
 *   code would be permanent, so the rhetorical rung stays
 *   `QuestionRegister` under the engine's own name. It is imported where
 *   it is used and **never re-exported from here** — the same discipline
 *   the questioning parent applies to its own grid types (`./README.md`
 *   § Glossary).
 * - **A picked-span type.** The picked span *is* the active question's
 *   `location`; a local offset pair would restate a field the engine
 *   already publishes and create a second place for it to drift.
 * - **An arrival-state union.** The three arrival states are properties of
 *   the partition's two sides, derived at render, and nothing on the root
 *   carries one — this surface has no analogue to a sibling's
 *   `data-reading`. A union would be a second encoding of emptiness with
 *   no attribute behind it.
 * - **A pick type.** A pick is a bare source offset. One number with no
 *   invariant binding it to anything else does not earn a state type.
 * - **An element type.** The drawn pieces are embody's published
 *   `InputElement`s, used as published; deriving one here is exactly what
 *   § What it reads forbids.
 */

/**
 * Every question the engine had to say about this program, in the engine's
 * own order.
 *
 * Consumed as-is: this lens never edits a question, never drops one, never
 * re-derives one, and never changes this order. ⚠ **That rule is about the
 * model, not about the prompts inside a question** — those the lens does
 * sort, into ladder order (`./README.md` § The Feedback Ladder).
 *
 * An alias rather than a repeated array literal, because "the model" is a
 * glossary term this module names in prose throughout and the naming
 * contract says a glossary term becomes a type name.
 */
export type SocraticModel = ReadonlyArray<CodeQuestion>;

/**
 * One question together with the position it held in the model.
 *
 * ⚠ **`index` is the MODEL index, never a position within one side of the
 * partition.** The distinction is a contract obligation and is invisible
 * until it is a bug: revealed depth keys on the model index (the engine's
 * `id` is stable per *analyzer*, so a two-declaration program yields two
 * questions carrying one id — `./README.md` § Edge cases), while a keyboard
 * walk over the element-scoped questions counts positions within **that**
 * side. If the partition returned bare question arrays the two numbers would
 * diverge silently and a walk would escalate the wrong card.
 *
 * The program-level questions do not sit at the front of the model —
 * measured, they fall in its middle — so the offset between a side position
 * and a model index is neither zero nor constant.
 */
export type PositionedQuestion = {
	readonly index: number;
	readonly question: CodeQuestion;
};

/**
 * The model split into the two populations that reach a learner by
 * different routes: questions no single element can carry, and everything
 * else.
 *
 * The discriminant is `question.nodeType === 'Program'` — the string the
 * engine sets on a whole-program question. **It is a convention, not an
 * invariant**: nothing enforces it, and a program analyzer may return a
 * question with any `nodeType` it likes. The split is sound over today's
 * catalog and no type can say more than that (`./README.md`
 * § The partition).
 *
 * Field order follows the glossary's own — *"the model split into
 * program-level and element-scoped"* — because the naming contract makes
 * the README's ordering the one a reader predicts. ⚠ Not because the
 * discriminant's true branch comes first (no such convention exists here) and
 * not because the shelf arrives before any press (the DOM contract draws
 * the panel above the shelf).
 *
 * Both sides carry `PositionedQuestion`, never a bare question, for the
 * reason that type's own remark gives.
 */
export type SocraticPartition = {
	readonly programLevel: ReadonlyArray<PositionedQuestion>;
	readonly elementScoped: ReadonlyArray<PositionedQuestion>;
};

/**
 * How many rungs each card currently draws, keyed by the question's model
 * index. The only state that outlives a render, and it dies with the mount.
 *
 * **A depth, never a rung.** The value counts into the question's own
 * ladder-ordered rungs; `1` draws the lowest **present** rung, which is
 * usually `open` and is not always `open`.
 *
 * **An absent key is one rung, and supplying that is the pure layer's job,
 * not the render's.** A lookup here answers `number | undefined`, and
 * `shownRungs` takes the depth optionally and defaults it — so every card's
 * arrival state is decided where a core test reaches it rather than by a
 * fallback written at draw time.
 *
 * ⚠ **The rung-valued alternative was considered and REJECTED.** A map of
 * model index to `QuestionRegister` has no correct default: some questions
 * in the catalog carry no `open` rung at all, so "absent means `open`" is
 * wrong for them, while "absent means one rung" is right for every
 * question. It also admits values that mean nothing for a given question —
 * `comparative` stored against a two-rung question — an invariant no type
 * can state, whose failure is silent: an out-of-ladder rung takes a prefix
 * of nothing and the card renders empty.
 *
 * ⚠ **`Partial` is load-bearing.** `noUncheckedIndexedAccess` is not
 * enabled in this project, so a bare `Record<number, number>` would type
 * every lookup as `number` while the central rule of this type is that most
 * keys are absent — and the fallback that supplies the default would read
 * as dead code. A `Record` rather than a `Map`, per the region's
 * deep-freeze rule.
 *
 * ⚠ **`ladder` is a homonym this module resolves rather than extends.** The
 * name here is the README's own words — *a card's revealed depth* — and
 * deliberately not `RevealLadder`, which would put a fourth `ladder` into
 * code beside the Feedback Ladder, the difficulty ladder, and the
 * `disclosure: 'ladder'` value.
 */
export type RevealedDepths = Readonly<Partial<Record<number, number>>>;

/**
 * The two disclosure modes.
 *
 * - `ladder` — the default. The lowest present rung first; escalate on
 *   demand.
 * - `all` — every present rung at once, with no reveal control.
 *
 * A closed union rather than `string`, so a misspelling is a compile error
 * at every site that can be typed rather than a setting that silently does
 * nothing. ⚠ The value that reaches the component cannot be typed this way
 * — see `SocratizeLensConfig` — which is why the narrowing happens twice.
 *
 * **`all` is defined and has no render path.** Capturing the contract costs
 * one type and keeps the knob's name and meaning stable; building a second
 * full render path before anyone has asked for it would be future-proofing
 * (`./README.md` § Configuration).
 */
export type Disclosure = 'ladder' | 'all';

/**
 * What one card draws of its question's ladder, and whether the learner has
 * anywhere further to go.
 *
 * The two travel together because they answer to one number: the prefix a
 * revealed depth names, and whether that prefix has reached the end of the
 * rungs the question actually carries. Returning the prefix alone would put
 * the reveal control's presence back in the render, computed at draw time
 * rather than derived where a core test can reach it.
 *
 * ⚠ **`canEscalate` answers to the rungs, not to the configuration.** Two
 * of the reveal control's three absence conditions live here — fully
 * revealed, and a question with a single rung. The third is the immediate
 * disclosure mode, and **v1 does not implement it**: that mode has no render
 * path, so a card under it falls through to the staged ladder and keeps its
 * control. The DOM contract's third clause states what the value means; the
 * fall-through is what v1 does, and a test pins it (human ruling 2026-09-11).
 * A parameter for the mode here would build what § Configuration says is
 * unbuilt.
 */
export type ShownRungs = {
	readonly shown: ReadonlyArray<QuestionRegister>;
	readonly canEscalate: boolean;
};

/**
 * The field this lens reads from the open `LensConfig`.
 *
 * Documentation type: no runtime import consumes this alias — the factory
 * and the component each narrow the open-shape record at their own
 * boundary. This is the canonical statement of the field and its default.
 *
 * - `disclosure` — which disclosure mode the Feedback Ladder runs in.
 *   Default `ladder`. An unrecognized value resolves to `ladder`, at the
 *   factory and again at render.
 *
 * Unknown **keys** pass through the factory unchanged, per the kind's
 * open-shape contract; it is the unknown **value** of this key that is
 * normalized. Configuration stays flat and serializable — a string
 * primitive, never a nested object.
 *
 * ⚠ **What is deliberately not a key here**: which categories or registers
 * the analyzers emit. The engine has a build-time filter for exactly that,
 * and forwarding a slice of it is a different knob from the runtime
 * disclosure this lens owns (`./README.md` § Configuration).
 */
export type SocratizeLensConfig = Readonly<{ disclosure?: Disclosure }>;
