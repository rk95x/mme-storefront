import {listingImages} from './listing-assets.mjs';
import {alternateDarkImages} from './swatch-assets.mjs';
// Existing catalogue finishes, selected consistently for cards and personalisation.
const featuredDarkImages=Object.freeze({
  "tree-of-life": "/weekend/listing/tree-of-life-anthracite-silver-v1.png",
  "motif-dog": "/weekend/listing/motif-dog-anthracite-silver-v1.png",
  "motif-horse": "/weekend/listing/motif-horse-anthracite-silver-v1.png",
  "coastal-compass": "/weekend/listing/coastal-compass-anthracite-silver-v1.png",
  "coastal-boat": "/weekend/listing/coastal-boat-anthracite-silver-v1.png",
  "regency-vertical": "/weekend/listing/regency-vertical-anthracite-silver-v1.png",
  "highland-hawk-number-street": "/weekend/listing/highland-hawk-number-street-anthracite-silver-v1.png",
  "english-oak-number-street": "/weekend/listing/english-oak-number-street-anthracite-silver-v1.png",
  "OFFSET_SQUARE_V1": "/weekend/listing/offset_square_v1-anthracite-silver-v1.png",
  "CONTOUR_ARCH_V1": "/weekend/listing/contour_arch_v1-anthracite-silver-v1.png",
  "MONOLITH_VERTICAL_ADDRESS_V1": "/weekend/listing/monolith_vertical_address_v1-anthracite-silver-v1.png",
  "MONOLITH_SQUARE_HOUSE_NAME_V1": "/weekend/listing/monolith_square_house_name_v1-anthracite-silver-v1.png",
  "MONOLITH_HORIZONTAL_HOUSE_NAME_V1": "/weekend/listing/monolith_horizontal_house_name_v1-anthracite-silver-v1.png",
  "DATUM_LANDSCAPE_V1": "/weekend/listing/datum_landscape_v1-anthracite-silver-v1.png"
});
export const darkListingImages=Object.freeze({...featuredDarkImages,...alternateDarkImages});
export const listingFinish=id=>featuredDarkImages[id]?'anthracite-silver':'sage-gold';
export function listingCutout(id,finish){
 return finish==='anthracite-silver'?darkListingImages[id]:finish==='sage-gold'?listingImages[id]:undefined;
}
