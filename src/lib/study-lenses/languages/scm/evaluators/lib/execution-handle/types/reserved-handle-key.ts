/** The keys no extra may shadow: the base's members and the iterator. */
type ReservedHandleKey =
	| 'result'
	| 'cancel'
	| 'then'
	| typeof Symbol.asyncIterator;

export default ReservedHandleKey;
