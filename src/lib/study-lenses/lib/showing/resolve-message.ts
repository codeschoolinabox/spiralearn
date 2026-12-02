import type {
	Message,
	ResolvedMessage,
} from '../../contracts/message/types.js';

import type ShowingContext from './types/showing-context.js';

/** Words a message in the code's human language: its template from the owner's catalogs, each slot by its kind, each span slot given its written span. */
export default function resolveMessage(
	_message: Message,
	_context: ShowingContext,
): ResolvedMessage {
	throw new Error('resolveMessage: not implemented');
}
