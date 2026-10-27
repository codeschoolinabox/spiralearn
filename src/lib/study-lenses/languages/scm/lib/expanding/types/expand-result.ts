import type ExpandedResult from './expanded-result.js';
import type RefusedResult from './refused-result.js';

/**
 * What expanding one skim produces: an expansion, or a refusal. Narrow on `ok`.
 */
type ExpandResult = ExpandedResult | RefusedResult;

export default ExpandResult;
