import type DrawingProperties from '../../types/drawing-properties.js';

import type Announcement from './announcement.js';
import type CrossingRoute from './crossing-route.js';

/**
 * What the stage core decides: the drawing's properties in the shape on
 * screen, the route a click crosses back by, and everything to announce.
 *
 * @remarks
 * `properties` lacks only the two callbacks, which the shell's view supplies:
 * each crosses the drawing's reported path back to the elements grammar by
 * `route` before the lens hears of it.
 */
type StagedDrawing = {
	readonly properties: Omit<DrawingProperties, 'onHover' | 'onSelect'>;
	readonly route: CrossingRoute;
	readonly announcements: ReadonlyArray<Announcement>;
};

export default StagedDrawing;
