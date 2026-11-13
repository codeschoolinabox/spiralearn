import type Announcement from './announcement.js';
import type HandedPaths from './handed-paths.js';

/**
 * Every handed path re-keyed into the shape on screen: what crossed, and an
 * announcement for each selection, focus or annotation that declined.
 *
 * @remarks
 * A path that declined is absent from `handed`: a hover becomes `null`
 * silently, the others become `null` or leave the list with an announcement.
 */
type ShapeChange = {
	readonly handed: HandedPaths;
	readonly announcements: ReadonlyArray<Announcement>;
};

export default ShapeChange;
