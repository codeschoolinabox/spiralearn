import type ExpandedResult from './types/expanded-result.js';
import type Piece from './types/piece.js';

type Projection = Omit<ExpandedResult, 'ok'>;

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
 * right — each frozen, in a frozen array. The result is frozen. It reads
 * pieces by their kind directly and imports no sibling.
 *
 * Properties: for any skim with no failures whose forms are held as copied
 * pieces, each at `$.i` with no flag, the tree deep-equals the skim's tree, the
 * provenance's keys are the skim's span keys with each entry
 * `{ from: <its key>, rule: null }`, and the flags are empty; and the tree
 * shares no array with the input at any depth.
 */
export default function projectPieces(_pieces: readonly Piece[]): Projection {
	throw new Error('not implemented');
}
