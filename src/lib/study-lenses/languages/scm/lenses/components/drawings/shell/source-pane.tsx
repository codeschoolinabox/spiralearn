import type { ReactElement } from 'react';

import type { SexpPath, SpansByPath } from '../../../../lib/skimming/types.js';
import type SourceFacts from '../types/source-facts.js';

import type HandedPaths from './types/handed-paths.js';

type SourcePaneProperties = {
	readonly facts: SourceFacts & {
		readonly shape: 'elements';
		readonly source: string;
		readonly spans: SpansByPath;
	};
	readonly handed: HandedPaths;
	readonly onHover: (path: SexpPath | null) => void;
	readonly onSelect: (path: SexpPath | null) => void;
};

/**
 * Show the source as typed beside the drawing, lit, each segment reporting its
 * owner in the elements grammar when pointed at.
 */
export default function SourcePane(
	_properties: SourcePaneProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
