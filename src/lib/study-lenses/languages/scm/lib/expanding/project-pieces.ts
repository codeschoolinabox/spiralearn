import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type { Sexp, SexpPath } from '../skimming/types.js';

import type ExpandedResult from './types/expanded-result.js';
import type ExpansionFlag from './types/expansion-flag.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

type Projection = Omit<ExpandedResult, 'ok'>;

type Entry = readonly [SexpPath, Origin];

/** One piece, projected: its tree node, its provenance entries and its flags. */
type Projected = {
	readonly node: Sexp;
	readonly entries: readonly Entry[];
	readonly flags: readonly ExpansionFlag[];
};

/**
 * Turn expanded pieces into the published shape — a skim-shaped tree, the
 * provenance of every node by output path, and the flags — frozen.
 *
 * @remarks
 * The piece at index `i` of `pieces` is projected at output path `$.i`, and the
 * item at index `j` of a branch at path `p` at `p.j` — skimming's path grammar.
 * By the piece's kind, tested positively:
 *
 * - **copied** — its `sexp` rebuilt: a string is kept, and every array, at any
 *   depth, becomes a new frozen array, so the tree shares no array with the
 *   input. The node at output path `p` and every node under it get provenance
 *   `{ from, rule: null }`, `from` the piece's `from` for the node itself and
 *   that `from` followed by the same index steps for a node under it (the node
 *   at `p.1.0` came from `<from>.1.0`). A piece whose `flag` is not `null`
 *   adds one flag, `{ path: p, from, head, reason: flag }`, `head` the first
 *   item of its `sexp` when the `sexp` is an array whose first item is a
 *   string, and `null` otherwise — an empty array, a branch first item, and a
 *   leaf `sexp` itself; the nodes under it add none.
 * - **built** — a new frozen array of its items' projections; provenance at
 *   `p` is its `origin`'s `from` and `rule`.
 * - **minted** — its `text`; provenance at `p` is its `origin`'s `from` and
 *   `rule`.
 *
 * Every provenance value is a new frozen `{ from, rule }` record, an ordinary
 * object (a flag likewise); the provenance is a record with a null prototype
 * holding exactly one entry per output node, leaves included, frozen. Flags
 * come in output-path order — a parent before its children, siblings left to
 * right — each frozen, in a frozen array. The result is frozen; the array it
 * is handed and everything it holds — pieces, origins, `items` and `sexp`
 * arrays — are never frozen or mutated. It reads pieces by their kind
 * directly and imports no sibling.
 *
 * Properties: for any skim with no failures whose forms are held as copied
 * pieces, each at `$.i` with no flag, the tree deep-equals the skim's tree, the
 * provenance's keys are the skim's span keys with each entry
 * `{ from: <its key>, rule: null }`, and the flags are empty; and the tree
 * shares no array with the input at any depth.
 */
export default function projectPieces(pieces: readonly Piece[]): Projection {
	const projected = pieces.map((piece, index) =>
		projectPiece(piece, `$.${index}`),
	);

	return freezeInPlace({
		tree: projected.map((one) => one.node),
		provenance: Object.assign(
			Object.create(null) as Record<SexpPath, Origin>,
			Object.fromEntries(projected.flatMap((one) => one.entries)),
		),
		flags: projected.flatMap((one) => one.flags),
	});
}

function projectPiece(piece: Piece, path: SexpPath): Projected {
	if (piece.kind === 'copied') {
		return projectCopied(piece.sexp, piece.from, path, piece.flag);
	}

	if (piece.kind === 'built') {
		const children = piece.items.map((item, index) =>
			projectPiece(item, `${path}.${index}`),
		);

		return {
			node: children.map((child) => child.node),
			entries: [
				[path, toOrigin(piece.origin)],
				...children.flatMap((child) => child.entries),
			],
			flags: children.flatMap((child) => child.flags),
		};
	}

	return {
		node: piece.text,
		entries: [[path, toOrigin(piece.origin)]],
		flags: [],
	};
}

function projectCopied(
	sexp: Sexp,
	from: SexpPath,
	path: SexpPath,
	flag: ExpansionFlag['reason'] | null,
): Projected {
	const rebuilt = rebuildSexp(sexp, from, path);

	return {
		node: rebuilt.node,
		entries: rebuilt.entries,
		flags:
			flag === null ? [] : [{ path, from, head: headOf(sexp), reason: flag }],
	};
}

/** Every array of the copied tree is new; each node's origin follows its index steps. */
function rebuildSexp(
	sexp: Sexp,
	from: SexpPath,
	path: SexpPath,
): Omit<Projected, 'flags'> {
	if (typeof sexp === 'string') {
		return { node: sexp, entries: [[path, toOrigin({ from, rule: null })]] };
	}

	const children = sexp.map((item, index) =>
		rebuildSexp(item, `${from}.${index}`, `${path}.${index}`),
	);

	return {
		node: children.map((child) => child.node),
		entries: [
			[path, toOrigin({ from, rule: null })],
			...children.flatMap((child) => child.entries),
		],
	};
}

function headOf(sexp: Sexp): string | null {
	if (typeof sexp === 'string') {
		return null;
	}

	const first = sexp[0];

	return typeof first === 'string' ? first : null;
}

function toOrigin(origin: Origin): Origin {
	return { from: origin.from, rule: origin.rule };
}
