// Generated projection of the deployed canonical route recipes. Route admission only.
// Existing offer matching, canonical geometry, receipts and both owner gates remain authoritative.
export const modernRouteRecipes=Object.freeze([
  {
    "productId": "arch-house",
    "productVersionId": "classic-arch-cut-through.owner-masters.20261015",
    "family": "ARCH",
    "sizeId": "180",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "arch-house",
    "productVersionId": "arch-house.v1",
    "family": "ARCH",
    "sizeId": "250",
    "browserFixing": "ADHESIVE"
  },
  {
    "productId": "OFFSET_HORIZONTAL_V1",
    "productVersionId": "OFFSET_HORIZONTAL_V1",
    "family": "OFFSET",
    "sizeId": "300x120",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_HORIZONTAL_V1",
    "productVersionId": "OFFSET_HORIZONTAL_V1",
    "family": "OFFSET",
    "sizeId": "400x160",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_HORIZONTAL_V1",
    "productVersionId": "OFFSET_HORIZONTAL_V1",
    "family": "OFFSET",
    "sizeId": "500x200",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_SQUARE_V1",
    "productVersionId": "OFFSET_SQUARE_V1",
    "family": "OFFSET",
    "sizeId": "250x250",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_SQUARE_V1",
    "productVersionId": "OFFSET_SQUARE_V1",
    "family": "OFFSET",
    "sizeId": "300x300",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_SQUARE_V1",
    "productVersionId": "OFFSET_SQUARE_V1",
    "family": "OFFSET",
    "sizeId": "350x350",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_VERTICAL_V1",
    "productVersionId": "OFFSET_VERTICAL_V1",
    "family": "OFFSET",
    "sizeId": "140x300",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_VERTICAL_V1",
    "productVersionId": "OFFSET_VERTICAL_V1",
    "family": "OFFSET",
    "sizeId": "160x350",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "OFFSET_VERTICAL_V1",
    "productVersionId": "OFFSET_VERTICAL_V1",
    "family": "OFFSET",
    "sizeId": "180x398",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_ROUND_V1",
    "productVersionId": "CONTOUR_ROUND_V1",
    "family": "CONTOUR",
    "sizeId": "250x250",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_ROUND_V1",
    "productVersionId": "CONTOUR_ROUND_V1",
    "family": "CONTOUR",
    "sizeId": "300x300",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_ROUND_V1",
    "productVersionId": "CONTOUR_ROUND_V1",
    "family": "CONTOUR",
    "sizeId": "350x350",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_ARCH_V1",
    "productVersionId": "CONTOUR_ARCH_V1",
    "family": "CONTOUR",
    "sizeId": "220x300",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_ARCH_V1",
    "productVersionId": "CONTOUR_ARCH_V1",
    "family": "CONTOUR",
    "sizeId": "260x360",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_CAPSULE_V1",
    "productVersionId": "CONTOUR_CAPSULE_V1",
    "family": "CONTOUR",
    "sizeId": "300x120",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_CAPSULE_V1",
    "productVersionId": "CONTOUR_CAPSULE_V1",
    "family": "CONTOUR",
    "sizeId": "400x160",
    "browserFixing": "STANDOFF"
  },
  {
    "productId": "CONTOUR_CAPSULE_V1",
    "productVersionId": "CONTOUR_CAPSULE_V1",
    "family": "CONTOUR",
    "sizeId": "500x200",
    "browserFixing": "STANDOFF"
  }
]);
export function modernRouteAdmitted(c,o){
 if(!o||!c?.face||!c?.back||c.face===c.back)return false;
 return modernRouteRecipes.some(r=>r.productId===c.productId&&r.family===c.family&&r.sizeId===c.sizeId&&r.browserFixing===c.fixing);
}
