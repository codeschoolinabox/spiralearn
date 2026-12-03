/**
 * The lens kind's contract: what every lens under `lenses/<id>/` exports. A
 * lens is a view of an embodiment — an identity, its declarations, an
 * applicability and a mount function.
 *
 * README.md carries the kind's mechanics and the glossary; DOCS.md carries
 * the architectural sketch this file locks. The package glossary
 * (../../README.md) owns the shared vocabulary.
 *
 * This file imports its sibling kinds, type-only, and no framework: a lens is
 * a DOM mount function.
 */

import type { Embodiment, ModuleId } from '../embodiments/types.js';
import type { EvaluatorId } from '../evaluators/types.js';
import type { Catalog, Message } from '../message/types.js';
import type { NotionalMachineId } from '../nm/types.js';
import type { Pack, TranslationsRoot } from '../pack/types.js';
import type { HumanLanguageId } from '../snippet/types.js';

// ─────────────────────────────────────────────────────────────────────────────
// Names
// ─────────────────────────────────────────────────────────────────────────────

/** The id of a lens, unique within the kind. */
export type LensId = string;

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The only value types `LensConfig` admits. Functions, symbols, dates, and
 * class instances are excluded so config hashes stay deterministic.
 */
export type SerializablePrimitive = string | number | boolean | null;

export type SerializableValue =
	| SerializablePrimitive
	| ReadonlyArray<SerializablePrimitive>;

/**
 * A lens's configuration — a flat record of primitives and primitive
 * arrays. Flat by design: per-lens defaults merge with a host's layers
 * without schema drift.
 */
export type LensConfig = Readonly<Record<string, SerializableValue>>;

// ─────────────────────────────────────────────────────────────────────────────
// Mounting
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The callback a lens raises through: it hands the orchestrator an
 * embodiment the lens built. The orchestrator always adopts it, answers
 * nothing, and leaves the raising lens mounted.
 */
export type Raise = (embodiment: Embodiment) => void;

/**
 * What a lens is told at mount, and nothing afterwards.
 *
 * @remarks
 * `ui` is the human language of the orchestrator's own frame, which a lens
 * may follow or not for its own text. `embodiment` and `config` arrive
 * frozen; a lens never mutates either. `evaluator` is the id of the evaluator
 * picked beside the module — by the learner, or at open by the host or as the
 * module's default — and names an evaluation `embodiment`
 * carries; it is `null` where the embodiment carries none of the picked one.
 * It says what the learner asked for, never that this lens can drive that
 * evaluator: a lens runs the picked evaluation, copes, or runs another the
 * embodiment carries. `config` here is the RESOLVED record —
 * the output of the lens's `config` factory (same word, two roles: the lens
 * object's member is the factory, this parameter is its result). `packs` are
 * the packs the orchestrator fetched for the lens: one for each module the
 * lens declares in `translates` that has a pack in the code's human language,
 * and none for English, for a module with nothing to translate or where the
 * root gave none; empty for a lens that translates into nothing.
 * `translationsRoot` is the session's root, the same at every mount of a
 * session: a lens may still fetch a pack itself, and one that does fetches it
 * from there and from nowhere else, handing the root whole to the package's
 * fetching members, on its `lib/`. `raise` is handed to every lens, and only
 * a lens that declares `raises` calls it. The
 * `facts` of the embodiment are opaque; a lens opens them only through the
 * guard of a module it reads, re-narrowing wherever they
 * cross a function boundary.
 */
export type LensParameters = {
	readonly ui: HumanLanguageId;
	readonly embodiment: Embodiment;
	readonly evaluator: EvaluatorId | null;
	readonly config: LensConfig;
	readonly packs: ReadonlyArray<Pack>;
	readonly translationsRoot: TranslationsRoot;
	readonly raise: Raise;
};

/**
 * What a mount function returns: calling it is the whole of a lens's
 * teardown. It cancels whatever the lens was driving and leaves the element
 * empty; a second call does nothing.
 */
export type Unmount = () => void;

/**
 * A mount function: it renders a lens into the element it is given, from the
 * parameters it is given, and returns the function that unmounts it.
 *
 * @remarks
 * Synchronous: async setup lives inside what it renders. It renders nowhere
 * but inside `element`, and may assume the lens's applicability held over the
 * embodiment it receives.
 */
export type Mount = (
	element: HTMLElement,
	parameters: LensParameters,
) => Unmount;

// ─────────────────────────────────────────────────────────────────────────────
// The lens kind
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What every lens exports: one object, the lens's identity.
 *
 * @remarks
 * Totality: `mount` may assume this lens's applicability held over the
 * embodiment it is given; mounting it otherwise is a consumer bug. For this
 * kind, refusal-as-data is realized before mount — a lens whose gate rejects
 * the embodiment, or whose `reads` and `draws` do not fit the picked entry of
 * the `pl` slot — a pairing, or a module alone — is never offered — so
 * `mount` carries no refusal arm.
 *
 * The members are readonly function properties, never methods.
 */
export type Lens = {
	/** The lens's identity within the kind. */
	readonly id: LensId;
	/**
	 * What a learner reads where this lens is offered. REQUIRED, because `id`
	 * is machine vocabulary and no surface may draw it: a learner reads
	 * _rebuild the order_, never `parsons`. A message of the lens's own,
	 * worded by `catalogs`.
	 *
	 * ONE TEST GOVERNS ITS WORDING: would a learner who never read this
	 * package's glossary understand it? So a label carries no contract
	 * vocabulary — not `lens`, not `phase` as a machine name.
	 */
	readonly label: Message;
	/**
	 * The wording of the label and of the lens's own text, one catalog per
	 * human language, the English one complete.
	 */
	readonly catalogs: ReadonlyArray<Catalog>;
	/**
	 * The notations this lens reads: the ids of the embodiment modules whose
	 * embodiments it can show.
	 */
	readonly reads: ReadonlyArray<ModuleId>;
	/**
	 * The notional machines this lens draws, by id; empty for a lens that
	 * draws none. A lens that reads modules of two languages names each
	 * machine it draws once. A lens that draws machines is listed only for a
	 * pairing whose evaluator emits one of them; the ids are compared as plain
	 * strings.
	 */
	readonly draws: ReadonlyArray<NotionalMachineId>;
	/**
	 * The embodiment modules this lens builds a program through beside those
	 * it reads — what it can turn a program into. A separate capability from
	 * `reads`; empty for a lens that translates nothing.
	 */
	readonly translates: ReadonlyArray<ModuleId>;
	/** Whether this lens ever raises an embodiment. Declared statically. */
	readonly raises: boolean;
	/**
	 * Whether this lens serves this embodiment under this UI language — cheap,
	 * pure and synchronous, opening the facts only through a module's guard.
	 * It reads no level and no verdict: neither is on an embodiment.
	 */
	readonly applicability: (
		ui: HumanLanguageId,
		embodiment: Embodiment,
	) => boolean;
	/**
	 * Pure factory (the lens object's `config` role): receives the cascade's
	 * merged overrides, returns the complete configuration — defaults live
	 * inside. Absent = the cascade's result stands as it is. An override key
	 * present with `undefined` is treated as absent; `null` is a value.
	 */
	readonly config?: (overrides?: Partial<LensConfig>) => LensConfig;
	/** The mount function — a thin view over the lens's pure core. */
	readonly mount: Mount;
};
