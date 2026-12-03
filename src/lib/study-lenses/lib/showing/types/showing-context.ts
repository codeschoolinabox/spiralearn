import type { FeatureId } from '../../../contracts/features/types.js';
import type { TextMap } from '../../../contracts/map/types.js';
import type { Catalog } from '../../../contracts/message/types.js';
import type { Pack } from '../../../contracts/pack/types.js';
import type { HumanLanguageId } from '../../../contracts/snippet/types.js';

/**
 * What showing needs beside the thing shown: whose words to use, and the two
 * texts of the program they are shown against.
 *
 * @remarks
 * `hl` is the code's human language. `catalogs` are the message owner's, one
 * per human language, the English one complete. `pack` is the build's, or
 * `null`. `lexicon` is the English word of each feature a pack may translate,
 * supplied by the embodiment module that read the program — a provisional
 * shape, since no contract types a lexicon yet. `map` is the text map and
 * `source` the source as written, which a span slot is worded from.
 */
type ShowingContext = {
	readonly hl: HumanLanguageId;
	readonly catalogs: ReadonlyArray<Catalog>;
	readonly pack: Pack | null;
	readonly lexicon: Readonly<Record<FeatureId, string>>;
	readonly map: TextMap;
	readonly source: string;
};

export default ShowingContext;
