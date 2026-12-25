# Google Search Console migration baseline

20 June to 19 December 2026 inclusive · Web (text-based) · [Register](register.csv)

## What changes in the migration plan

1. **Protect the homepage and login journey.** The homepage received 768 of 994 clicks in marketing-host page rows. Keep the root URL, clear brand identification and visible login on desktop and mobile. The exact queries “smartspanner” and “smart spanner” contributed 630 clicks, 62.4% of property clicks. The export cannot tell us how many were customers, prospects or homepage visits.
2. **Build pricing, demo and assets as planned.** Pricing had 11 clicks from 3,056 impressions at position 15.17. Put cost, currency and plan differences first. The demo page had 0 clicks from 654 impressions. Measure completed requests from internal journeys before judging its value. Asset management had 2 clicks from 2,161 impressions. Keep the asset record example distinct from equipment servicing.
3. **Move checklist, comparison and mobile reviews forward.** Check these pages early for continuity. Prioritise mobile and comparison copy in Wave 2 and retain both checklist bodies through cutover. Preserve their URLs. Check the actual queries for each URL before rewriting titles or removing sections.

| Page | Clicks | Impressions | Position | Editorial test |
|---|---:|---:|---:|---|
| Maintenance checklists | 26 | 5,717 | 13.44 | Show an engineer completing a real check. Link to the guide. |
| Preventive maintenance checklist guide | 20 | 10,033 | 15.48 | Preserve the useful example before introducing software. Link back to the product. |
| Best CMMS software | 16 | 14,310 | 9.78 | Check country and query mix behind 0.11% CTR. Lead with transparent selection criteria and a dated comparison. |
| Mobile CMMS | 12 | 6,375 | 11.54 | Show QR lookup and closing a job on a phone. |

The query list includes both “preventive maintenance software” (2,754 impressions) and “preventative maintenance software” (1,506). Use natural UK copy and retain the established preventative URL. Check relevance before targeting broad searches such as “product master maintenance system” (9,396 impressions, zero clicks).

## Seven overlap reviews

Figures are clicks / impressions. Four editorial mergers are agreed in the register. Before activating a redirect, compare queries filtered by each URL, internal and external links, successful leads and unique content. Preserve useful answers and test the final destination. No redirect is authorised here.

| Group | Evidence | Recommendation |
|---|---|---|
| Overview | Maintenance management 5 / 18,079, CMMS 5 / 8,314 | Keep both for now. Test planning and coordination against software evaluation. |
| Assets | Equipment 6 / 4,207, assets 2 / 2,161 | Keep both. Explain servicing on equipment and history on assets. |
| Work orders | Management 0 / 2,535, shorter URL 0 / 57 | Merge into work order management. |
| Facilities | Facility management software 5 / 8,363, facilities management maintenance 0 / 147 | Merge into facility management software. |
| Compliance | Maintenance compliance 0 / 528, compliance 1 / 263 | Check inspection evidence versus broader guidance and preserve checklist form journeys. |
| Monitoring | IoT maintenance 8 / 1,834, IoT condition monitoring 0 / 218, condition-based monitoring 1 / 603 | Merge IoT condition monitoring into IoT maintenance. Keep manual meter readings separate. |
| KPIs | Blog 8 / 5,429, product KPI page 0 / 222 | Merge the product KPI page into reporting. Keep the educational guide. |

## Baseline and limitations

The daily chart totals 1,010 clicks and 174,883 impressions, giving 0.58% CTR and an approximate impression-weighted position of 28.38. Equal 13-week windows omit 19 September from the comparison only.

| Window | Clicks | Impressions | CTR | Position |
|---|---:|---:|---:|---:|
| 20 Jun – 18 Sep | 509 | 83,412 | 0.61% | 33.30 |
| 20 Sep – 19 Dec | 501 | 90,981 | 0.55% | 23.88 |

Visibility improved while clicks were broadly flat. Query mix may have changed. The UK contributed 761 clicks. Desktop had 636, mobile 341 and tablet 33. Check both desktop and mobile journeys. Video appearance recorded 765 impressions and no clicks. Translated results recorded one impression. These are separate breakdowns.

Use the daily chart for property totals. The 1,000 exported queries account for 675 clicks. The 182 page rows sum to 1,017 clicks and 190,075 impressions. Do not combine these different aggregations or assign queries to pages from independent lists.

The register combines HTTP and HTTPS on www and bare marketing hosts, matching a missing trailing slash only where a route exists. It excludes app (21 clicks) and support (2 clicks). CTR is recalculated from totals and position weighted by impressions using rounded export values. URL count zero and blank metrics mean absent from the export. An explicit zero click count means the page appeared.

81 of 124 register paths matched, covering 993 clicks and 188,810 impressions. These include 79 sitemap paths, the manufacturing redirect and vendor PDF. The blog index and support and training page had no matching rows.

## Launch checks

- The www host recorded 690 clicks and the bare host 304. Historical variants alone cannot establish a current redirect fault. Check HTTP and HTTPS on both hosts, verify final www URLs, redirects and Google-selected canonicals. The ShireSystem source explicitly uses a bare-domain canonical. Check its sitemap entry too.
- Four marketing paths have no build match. Inspect `/tutorials/` (1 click, 653 impressions) for a useful support destination. Check `/blog/what-is-a-cmms/`, `/smartspanner-cmms` and `/smartspanner-cmms-software` (one impression each) against historical links before deciding.
- Capture the last 28 days by page immediately before launch. Compare equivalent periods by host, country and device, with completed leads tracked separately. Keep raw exports outside the public build.
