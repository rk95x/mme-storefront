export * from './core-bridge-prior-retained.js';
import {canonicalBrowserGeometry as prior} from './core-bridge-prior-retained.js';
import {canonicalBrowserGeometry as current,usesSharedMotifCandidate} from '/product-renderer/weekend/core/core-bridge.js';
import {assertCustomerRangeAvailable} from '/product-renderer/weekend/range-availability.mjs';
export const canonicalBrowserGeometry=c=>{assertCustomerRangeAvailable(c);return usesSharedMotifCandidate(c)?current(c):prior(c)};
