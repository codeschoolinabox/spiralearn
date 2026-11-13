/**
 * One named control a lens declares; the shell draws it.
 *
 * @remarks
 * Replaces the single difficulty number six prototypes could not order. Every
 * range knob carries a `describe`: the number was never the problem, the
 * unexplained number was.
 */
type Knob =
	| {
			readonly kind: 'range';
			readonly name: string;
			readonly label: string;
			readonly min: number;
			readonly max: number;
			readonly step: number;
			readonly value: number;
			readonly describe: (value: number) => string;
	  }
	| {
			readonly kind: 'toggle';
			readonly name: string;
			readonly label: string;
			readonly value: boolean;
			readonly describe: ((value: boolean) => string) | null;
	  }
	| {
			readonly kind: 'choice';
			readonly name: string;
			readonly label: string;
			readonly value: string;
			readonly options: ReadonlyArray<{
				readonly value: string;
				readonly label: string;
			}>;
			readonly describe: ((value: string) => string) | null;
	  };

export default Knob;
