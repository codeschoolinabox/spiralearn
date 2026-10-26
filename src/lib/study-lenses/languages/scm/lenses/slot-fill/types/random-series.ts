/**
 * The random series a puzzle draws from: for each index, a number in `[0, 1)`,
 * the same number every time that index is asked.
 *
 * @remarks
 * A function of its index rather than a stream, so no caller and no part of the
 * core keeps a counter: the lens passes `(index) => seededRandom(seed, index)`,
 * which closes over nothing that changes. Any draw can be asked for again, which
 * is what lets each random choice own a part of the series no other choice reads.
 */
type RandomSeries = (index: number) => number;

export default RandomSeries;
