/**
 * Single typedef home for the context gauge's bounded context (see
 * scripts/DOCS.md § Context gauge and scripts/README.md § Context gauge).
 * Like every gauge file, it is read by the hook's `node` — v20.11.0, measured
 * on 2026-11-04 — so it uses no API newer than Node 20.11.
 *
 * @typedef {object} Tail The end of the transcript the gauge reads.
 * @property {string} text The tail's bytes, decoded as UTF-8.
 * @property {boolean} fromStart Whether the tail begins at the transcript's
 *   first byte; when it does not, its first line may be cut.
 *
 * @typedef {object} GaugeSettings What the gauge pins.
 * @property {number} bound The context size, in tokens, at or past which the
 *   handoff notice prints.
 * @property {number} tailBytes How many bytes from the transcript's end the
 *   tail holds at most.
 */

export {};
