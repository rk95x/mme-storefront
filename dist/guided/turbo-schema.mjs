import {cleanTurbo as cleanV1} from './turbo-schema-v1.mjs?v=45ad17f95560f5fd';
import {cleanCompact} from './turbo-compact.mjs?v=45ad17f95560f5fd';
export {TURBO_ORIGIN,MAX_TURBO_BYTES} from './turbo-schema-v1.mjs?v=45ad17f95560f5fd';
export const TURBO_SCHEMA='mme.turbo-performance/2';
export function cleanTurbo(input){return input?.schema==='mme.turbo-performance/1'?cleanV1(input):cleanCompact(input);}
