/**
 * @file THE EXERCISE SHELL — one anatomy for every lens.
 *
 * Measured 2026-09-18, before this existed: 7,416 lines of proto chrome against
 * 4,617 lines of actual pictures, 22+ independently invented idioms for the same
 * five widgets, and 3 of 11 protos with any disclosure at all. Eleven exercises
 * had eleven visual languages, and more code in the frame than in the painting.
 *
 * The shell is the same move the view registry was: find the dimension every
 * exercise shares, build it once, adopt it everywhere. What every exercise needs
 * turns out to be small and identical.
 *
 * THE ANATOMY, fixed, in this order, so a learner's eye lands in the same place
 * in every lens:
 *
 *   task      one imperative sentence. ALWAYS visible. What to do, not what this is.
 *   status    one line of state — progress, streak, what is left.
 *   stage     the picture. Everything else is subordinate to it.
 *   feedback  transient, always in the same place, never stacked.
 *   controls  the exercise's knobs. COLLAPSED by default.
 *   help      how to read this, why it is asked. COLLAPSED by default.
 *
 * Collapsed-by-default is the whole point. `balance` shipped seven simultaneous
 * surfaces and its own author said it "may just read as busy"; `build-the-view`
 * shipped 886 lines of surface and had to tell the reader to move a slider to
 * 100 before it looked like anything. Neither is a content problem. Both are
 * disclosure problems.
 */

import type { ComponentType, ReactNode } from 'react';

/**
 * One knob an exercise declares. The shell renders it; the exercise never draws
 * a control itself.
 *
 * THIS IS FINDING #1 MADE CONCRETE. Six protos independently reported that one
 * `difficulty` number cannot order their space — `slot-fill` needs blanked-count
 * AND source-hidden as separate axes, `match-the-code` needs edit-count AND
 * parting-depth, `shape-match`'s slider is a dead 4-band step. So an exercise
 * declares NAMED knobs and the shell draws them, which is also the shape
 * `LensConfig` wants: a flat record of named, serializable values.
 */
export type Knob =
	| {
			readonly kind: 'range';
			readonly name: string;
			readonly label: string;
			readonly min: number;
			readonly max: number;
			readonly step?: number;
			readonly value: number;
			/** What this setting MEANS right now, in words. Shown beside the control. */
			readonly describe: (value: number) => string;
	  }
	| {
			readonly kind: 'toggle';
			readonly name: string;
			readonly label: string;
			readonly value: boolean;
			readonly describe?: (value: boolean) => string;
	  }
	| {
			readonly kind: 'choice';
			readonly name: string;
			readonly label: string;
			readonly value: string;
			readonly options: ReadonlyArray<{ readonly value: string; readonly label: string }>;
			readonly describe?: (value: string) => string;
	  };

export type KnobValue = number | boolean | string;

/** Transient feedback. One at a time, always in the same place. */
export type Feedback = {
	readonly tone: 'right' | 'wrong' | 'neutral' | 'progress';
	readonly message: ReactNode;
	/** Optional detail, disclosed rather than dumped — see `shape-match`'s 14-issue cards. */
	readonly detail?: ReactNode;
};

export type ExerciseProperties = {
	/** One imperative sentence. Always visible. */
	readonly task: ReactNode;
	/** One line of state. */
	readonly status?: ReactNode;
	/** The picture, and anything inseparable from it. */
	readonly children: ReactNode;
	readonly feedback?: Feedback | null;
	readonly knobs?: ReadonlyArray<Knob>;
	readonly onKnob?: (name: string, value: KnobValue) => void;
	/** How to read this / why it is asked. Collapsed. */
	readonly help?: ReactNode;
	/** Rendered in the controls row, before the knobs — a view picker, usually. */
	readonly tools?: ReactNode;
	/** Breadcrumb trail, when the exercise has a focus. */
	readonly trail?: ReactNode;
	/** The lens id, for style scoping. */
	readonly id: string;
	/**
	 * The view on screen. The shell renders ITS `legend` at the top of the help
	 * disclosure, so "how to read this picture" follows the picture instead of
	 * being re-explained by eleven exercises — and switching view switches the
	 * explanation. Pass it whenever the exercise draws one.
	 */
	readonly view?: {
		readonly label: string;
		readonly blurb: string;
		readonly legend?: ComponentType<Record<string, never>>;
	};
};
