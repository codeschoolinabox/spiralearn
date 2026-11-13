import type { ComponentType } from 'react';

import type DrawingCapabilities from './drawing-capabilities.js';
import type DrawingProperties from './drawing-properties.js';

/**
 * A drawing's entry: what it declares about itself, its picture and its legend.
 *
 * @remarks
 * `id` matches the drawing's directory name; `label` is its human name in the
 * picker; `blurb` is one sentence shown beside the legend. `render` and
 * `legend` are the module's only two React touchpoints: the shell renders
 * `render` on the stage and `legend` in the help region.
 */
type Drawing = {
	readonly id: string;
	readonly label: string;
	readonly blurb: string;
	readonly draws: DrawingCapabilities;
	readonly render: ComponentType<DrawingProperties>;
	readonly legend: ComponentType<Record<string, never>>;
};

export default Drawing;
