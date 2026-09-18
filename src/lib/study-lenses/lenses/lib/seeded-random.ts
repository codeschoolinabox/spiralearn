/**
 * A reproducible source of randomness, from an integer seed.
 *
 * @remarks
 * Mulberry32. Two exercises handed the same seed blank and shuffle identically,
 * which is what lets a learner re-roll a question deliberately rather than
 * having it change under them, and what lets a failing case be reproduced from
 * the seed alone.
 *
 * The returned function is stateful — successive calls advance it — but this
 * function is not: the same seed always yields the same series. Each caller
 * takes its own generator rather than sharing one, so two consumers on one seed
 * do not interleave and desynchronise.
 */
export default function seededRandom(_seed: number): () => number {
	throw new Error('seededRandom: not implemented');
}
