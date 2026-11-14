/**
 * A pair, by identity: the index of its cell in the run's heap. Two refs with
 * one id are one pair — what `eq?` asks.
 */
type PairReference = {
	readonly type: 'pair';
	readonly id: number;
};

export default PairReference;
