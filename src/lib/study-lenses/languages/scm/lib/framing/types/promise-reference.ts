/**
 * A promise, by identity: the index of its cell in the run's promise store.
 * One reference object per promise, minted when the promise is made and never
 * rebuilt: the shelf's `eq?` compares it by object, so a second object with the
 * same id would not be `eq?` to it. Forcing it changes its cell, never this
 * value.
 */
type PromiseReference = {
	readonly type: 'promise';
	readonly id: number;
};

export default PromiseReference;
