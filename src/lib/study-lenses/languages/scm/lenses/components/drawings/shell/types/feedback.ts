/**
 * One transient message in the feedback region — one at a time, never
 * stacked, the latest replacing the one before; detail disclosed, not dumped.
 *
 * @remarks
 * `message` and `detail` are text, never markup: what a learner typed reaches
 * the page as text.
 */
type Feedback = {
	readonly tone: 'right' | 'wrong' | 'neutral' | 'progress';
	readonly message: string;
	readonly detail: string | null;
};

export default Feedback;
