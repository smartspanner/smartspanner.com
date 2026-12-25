# Migration working guide

[Register](register.csv) · [Editorial guide](editorial.md)

The register covers the 21 December 2026 development build outside `/newsite/`. Paths are relative to https://www.smartspanner.com. It includes all 81 sitemap entries plus 43 other HTML, PDF, XML and text routes, including existing redirects. Media and application assets are outside this inventory. Build flags describe generated files, not Google indexing or HTTP status. A dash means no flag recorded.

## Proposed cutover waves

Use the proposed wave for sequencing. Batch remains the original editorial grouping. The supplied GA4 session figures are directional. Their date range and attribution have not been verified. Keep sessions separate from Search Console clicks. The 81 sitemap URLs reconcile as 13 + 24 + 17 + 27. Two additional legal routes are in Wave 4. Check the other 41 non-sitemap routes with their parent journeys or redirect targets. The two new previews below sit outside the existing-route inventory. [Review the full development pass](https://tenx.fraction.app/smartspanner.com/newsite/review/).

1. **Buyer journey.** Review the 13 existing pages first. The first development pass is ready, including Facilities Management, About, Contact, Oiltech and Nadon Thai. Verify all promoted feature destinations before cutover. Use AMES as lead evidence. Keep Nadon Thai in the directory.
2. **Product and comparisons.** Retain 24 URLs. Reuse the work order prototype. Start with mobile, assets, preventive maintenance and the buying guide. Correct the ShireSystem www canonical at release. Check both forms of the proposed integrations alias against live routing and inbound links before adding a rule. Verify the status at the serving layer.
3. **Consolidation.** Merge four of the 17 URLs and keep 13. See the register for destinations and the [search baseline](search.md) for evidence. Keep manual meter readings separate from connected sensors, and checklist capture separate from compliance reporting.
4. **Continuity.** Preserve 27 sitemap pages and the privacy and terms pages. Include Support and Training. Prioritise navigation and link checks on both checklist pages, maintenance KPIs and the CMMS explainer. Preserve specialist assessment privacy, focused campaign layouts, form destinations and CS-17 copy. Check these before launch even if rewriting comes later.

### New previews

- **Getting started with Smartspanner** (`/onboarding/`) — Cover setup and switching together. The buyer needs to know what to prepare and what help is included. Use one page with two short starting points and a shared walkthrough.
  - **Using spreadsheets?** Pick one site and list its assets, service dates and outstanding work. Link to the [spreadsheet guide](https://www.smartspanner.com/switching-from-spreadsheets-to-cmms/) for detailed preparation.
  - **Replacing another CMMS?** Decide which records need to move, check available exports and agree what happens to historical records. Confirm migration options before promising imports, costs or timing.
  - **First job** — Show how to add one asset, assign a work order and set the next service date. Explain training for one nominated administrator and link to the [support policy](https://www.smartspanner.com/support-and-training/) for scope and charges. Invite the buyer to bring a real example to the demo.
- **/security/** — Answer buyer questions on hosting, access, backup and recovery using verified service documentation. Record a source and owner for each assertion before publishing. Avoid inferring hosting location from UK support.
  - **Multi-factor authentication (MFA)** — Include under account access in the preview. Smartspanner expects rollout within days of 21 December 2026. Confirm availability before publication and verify supported methods, plan coverage and whether administrators can require MFA before describing those details.

Wave 1 is the first editorial milestone. Before switching domains or templates, test all retained routes, forms, menus, redirects, privacy choices and metadata. A page may retain its current body while its rewrite is queued.

**Keep** preserves useful content or behaviour. **Rewrite** means start from the visitor’s question. **Merge** records an agreed editorial destination. Existing redirects and planned destinations are separate columns. Check backlinks, update internal links and verify destinations before activating permanent redirects at cutover. No outright removals are planned.

Move each row from Queued to Briefed, Preview, Approved and Verified. For each review, add a dated section here or link a separate brief in the review note. Record the evidence, proposed destination, preview link, unresolved questions and approval. Use Verified after checking the released URL.

## Page formats

Choose sections by usefulness. Word ranges are editing guides.

| Format | Reading order | Words |
|---|---|---|
| Home | Promise → product → customer result → use cases → reasons to switch → pricing → next step | 350–450 |
| Feature | Task → product view → workflow → important detail → related customer evidence → demo or trial | 400–650 |
| Industry | Recognisable site problem → specific equipment and jobs → relevant workflow → customer example → demo | 500–750 |
| Customer story | Attributed result → profile → problem → change in practice → outcomes → quote → related features | 500–800 |
| Comparison | Decision criteria → dated like-for-like comparison → trade-offs → switching → plans | 600–900 |
| Resource | Direct answer → worked example → steps → relevant further reading | As needed |
| Company | Who we are → people and experience → support → contact | 300–500 |
| Directory | One organising question → grouped descriptive links → help choosing | As needed |
| Pricing and demo | Use the briefs below | As needed |

For regional pages, establish a genuine local difference. For policies, archived documents and utility routes, preserve the approved text and behaviour. For campaigns and assessments, follow the complete journey including completion, downloads and privacy.

## Repeatable review

- [ ] Record the audience, decision, main query, next action and closest competing page. Check production against the branch for newer changes.
- [ ] Compare Search Console landing pages and queries over the last 90 days and prior year where available. Record clicks, impressions, leads, referring links and campaign dependencies. Mark missing evidence as unknown. Do not remove a route on title similarity alone.
- [ ] Extract verified facts, screenshots, permissions and useful answers. Write a new outline without looking at the old section order. Record what to keep, cut and check. Draft the title, H1, opening, proof and next step.
- [ ] Build under `/newsite/` with shared navigation and footer. Keep previews noindex and out of the sitemap. Check mobile reading order, keyboard use, focus, contrast, image loading and links.
- [ ] Before release, retain working URLs wherever possible. For an approved move, record the old and new URL, update inbound links and verify the actual permanent HTTP redirect without chains. Check www canonical, metadata, structured data, sitemap and intended indexability. Preserve restricted pages.
- [ ] Test forms with mocked submissions, consent choices, failures and repeat visits. Keep assessment answers local and personal details out of analytics. Verify only successful matching confirmations emit lead events.
- [ ] Record reviewer, date and release reference. Check live responses and links, then compare errors, search traffic and successful enquiries against baseline after one and four weeks.

## First reviews · 21 December 2026

See the [six-month search baseline](search.md) for landing page performance and review priorities. Page-specific queries, backlinks and conversion data remain unknown. Keep all three existing paths.

### Pricing · /pricing/

**Buyer question** — What will my team pay, and which plan covers our work?

**Suggested title** — CMMS pricing and plans | Smartspanner

**Clear pricing**<br>
Choose a plan for the way your team works. Prices are per user, per month, ex VAT.

1. Put GBP, USD, EUR, AUD and NZD above the three plans. Use the existing currency logic and check the reference rates before release.
2. Lead with the decision. Essential (£18) covers everyday jobs, assets and schedules. Professional (£25) adds procedures and checklists. Advanced (£35) adds team assignment, checks, permits and API access. Show the full differences once in a comparison table.
3. Put the 14-day trial, UK support and onboarding for one administrator together. Explain additional training charges. Keep a trial link per plan and one demo link for help choosing.
4. Remove repeated sales copy. Answer remaining billing questions from verified terms. Test all five currencies, mobile comparison and trial destinations.

**Source check** — Compare `pricing.html`, `_data/pricing.yml` and production change `4a99a0c`. The design branch lacks “Filter by asset criticality” under Essential. Carry that exact capability into the preview.

### Demo · /book-a-demo/

**Buyer question** — What will I see, how long will it take and what happens after I submit?

**Suggested title** — Book a CMMS demo | Smartspanner

**See Smartspanner at work**<br>
Follow a job from the first report to the completed repair. In 45 minutes, we’ll show you how your team could manage work orders and plan the next service.

1. Put the request form beside the invitation and immediately after it on mobile. Keep first name and email required. Group optional questions about the team and its priorities.
2. Replace the overlapping learning, suitability and takeaway sections with a short agenda. Show one asset, one job and one preventive schedule. Offer the recorded tour below.
3. Use “Request a demo” for submission. Explain that the team will contact the visitor to agree a time. Use “Request received” on the confirmation page.

**Source check** — `book-a-demo.html` gives both 30–45 and 45 minutes. Confirm duration and the 24-hour response promise before release. `book-a-demo-thank-you.html` implies an appointment is already booked. Verify field mappings, error recovery and one successful demo event with stubs. Never submit a real lead during testing.

### Asset management · /asset-management-software/

**Buyer question** — When a machine stops, can the engineer see what happened last time?

**Suggested title** — Asset management software for maintenance teams | Smartspanner

**Every machine has a history**<br>
Scan the QR code on a machine to see previous repairs, find the manual and check when the next service is due.

1. Show an actual asset record with legible history. Follow one machine through a recurring fault, the previous repair and the next work order. Label any illustrative scenario.
2. Show the planner’s view separately. Filter by criticality to find important assets. Keep spare parts and documents in the example, replacing the generic capability grid.
3. Link to work orders and mobile use at the point of need. Keep root cause analysis as a related Advanced feature only after checking availability. End with a demo and trial.

**Source check** — Compare `asset-management-software.html` with `equipment-maintenance-software.html`. Keep record lookup distinct from service planning pending query evidence. Preserve the existing `/asset-management/` redirect. Verify the QR journey and screenshot against the current app.
