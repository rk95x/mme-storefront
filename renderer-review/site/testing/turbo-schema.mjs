import {cleanTurbo as cleanV1} from './turbo-schema-v1.mjs';
import {cleanCompact} from './turbo-compact.mjs';
export {TURBO_ORIGIN,MAX_TURBO_BYTES} from './turbo-schema-v1.mjs';
export const TURBO_SCHEMA='mme.turbo-performance/2';
export function cleanTurbo(input){return input?.schema==='mme.turbo-performance/1'?cleanV1(input):cleanCompact(input);}
