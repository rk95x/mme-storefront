# Product content and search foundations

Reviewed on 22 November 2026. Scope: the 35 designs currently in the website catalogue. Etsy also lists other product types and colour/construction variants; those are not automatically added to this storefront.

## Sources and product matching

The website copy is newly written, using the current catalogue for supported wording, shape, sizes and configuration options. Etsy supplies supporting product context. It is not a verbatim import of Etsy's listing titles or descriptions.

| Website design | Etsy reference | Treatment |
| --- | --- | --- |
| Botanical Bee | [Bee acrylic address plaque](https://www.etsy.com/uk/listing/4518449124/personalised-bee-house-sign-black-mirror) | Bee motif and contrasting cut-out construction; website colours and wording rules retained. |
| Tree of Life | [Tree of Life plaque](https://www.etsy.com/uk/listing/4519586367/personalised-tree-of-life-house-sign) | Tree motif and layered effect; Etsy's extra name-only option is not claimed where the website supports number-and-address only. |
| Rose Motif | [Rose house sign](https://www.etsy.com/uk/listing/4520095888/personalised-rose-house-sign-sage-green) | Floral design context; no fixed colour copied into configurable copy. |
| Sailing Boat | [Sailing Boat caravan plaque](https://www.etsy.com/uk/listing/4542723800/personalised-caravan-sign-with-sailing) | Nautical use and personalisation; current website sizes and mounting options retained. |
| Beach Hut | [Beach Hut caravan plaque](https://www.etsy.com/uk/listing/4542051307/personalised-beach-hut-caravan-sign) | Coastal motif and wording; Etsy landscape dimensions are not substituted for this website's portrait configuration. |
| Lighthouse | [Lighthouse caravan plaque](https://www.etsy.com/uk/listing/4542629623/personalised-stick-on-caravan-sign-with) | Coastal motif and wording; Etsy's stick-on title is not used to claim adhesive mounting for the current standoff-only website configuration. |
| Tall Bee | [Vertical Bee plaque](https://www.etsy.com/uk/listing/4549781444/personalised-vertical-house-sign-with) | Vertical arrangement only. This Etsy version specifies brushed gold and 5 mm thickness; those are not assigned to the website's mirror finish. |
| Other nature motifs | [Colour and motif collection](https://www.etsy.com/uk/listing/4476884499/personalised-acrylic-house-sign-with) and local catalogue | Design identity from the local catalogue. No claim of an exact Etsy SKU match, breed, motif variant or unsupported wording. |
| Offset, Contour, Monolith, Datum, Regency, Simply Numbered, Classic Arch | Local catalogue | Original descriptions of the actual shape, layout and supported wording. No exact Etsy variant match established. |

The [raised-lettering square Etsy sign](https://www.etsy.com/uk/listing/4540903758/personalised-black-house-sign-square) is a distinct construction. It is not treated as evidence that the website's Monolith, Offset or Contour designs have raised lettering.

Prices, Etsy-only sizes, material brand names, exact thicknesses, same-day dispatch promises and shipping offers are not imported. Existing user-supplied fulfilment information is retained. Etsy shop-wide review scores are not presented as ratings for individual products.

## Implementation

- `product-copy.mjs` contains the 35 original descriptions, short introductions, relevant feature points, titles and meta descriptions. It also supplies the live buying page, so the two versions use the same product information.
- `/weekend/products/` is a static collection page. Each design has a permanent, lowercase product URL with a descriptive slug. These pages contain the descriptions and specifications in their initial HTML, without depending on JavaScript, a customer session or a 3D render.
- Collection images and design names open permanent product pages. The separate Make it yours button preserves direct access to personalisation. The selected colour is carried into the product page and into the personalisation steps. The shop footer and initial loading fallback also link to the product collection.
- Static pages have a unique H1, title, meta description, descriptive example-image alt text, product copy, related-product links and a Make it yours link that selects the correct design.
- JSON-LD uses Product with truthful name, description, category, material and brand data. It deliberately omits Offers, availability, SKU, reviews and AggregateRating because final commerce data is not connected. This is a foundation, not a claim of eligibility for product rich results.
- Personalised customer numbers and addresses are not put in product URLs, meta descriptions or structured data.

## Launch requirements

The existing `noindex,nofollow` HTML directives and Vercel `X-Robots-Tag` are retained. New product documents also remain noindex. This prevents unfinished shopping previews and temporary prices from becoming search listings.

Set `SITE_ORIGIN` to the chosen HTTPS storefront origin before the production build, for example an owned origin without a path or tracking parameters. This adds absolute self-canonical URLs, Open Graph URLs/images, BreadcrumbList data, Product URL/image fields and `/weekend/product-sitemap.xml`. No canonical host or sitemap is guessed when the final domain is unset.

Before opening indexing, confirm the live domain, final prices, supported products, stock/ordering status, dispatch lead time and policies. Then update **both** the HTML robot directives and the Vercel response header, add truthful commerce data, validate structured data, submit the sitemap in Search Console and inspect representative pages. The current preview has not been submitted or published by this work.

## Google guidance used

- [Unique titles and descriptions; JavaScript rendering](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)
- [Ecommerce URL structure and canonicals](https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites)
- [Product structured data](https://developers.google.com/search/docs/appearance/structured-data/product-snippet)

No search-volume or ranking claim is made. Phrases are based on product identity and customer intent, with natural wording rather than lists of synonyms.
