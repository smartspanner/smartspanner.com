# Smartspanner review guide

[Open the development index](https://tenx.fraction.app/smartspanner.com/newsite/review/). All five batches are at first review. No production cutover, redirects or approvals are implied.

## Suggested review order

1. **Buyer journey.** Read About, Getting started and Security together. Does the voice sound like the UK team? Compare the Facilities and Manufacturing examples. Read the Oiltech sister-company disclosure and both customer quotations in context. No customer logos were added.
2. **Core product.** Follow a work order from the homepage to a machine record and mobile use. Check that the plan boundaries are correct, particularly criticality filtering, labels and team assignment.
3. **Specialist features.** Review the difference between work-order checklists and operator checks. Confirm permit, fire risk, sensor and investigation workflows with product owners. Manual readings and connected sensors have distinct pages.
4. **Alternatives and regional pages.** Each supplier comparison uses a different practical test and links to the supplier’s published information. Recheck those references when launching. The UK, US, Australian and New Zealand pricing links preselect a currency. Confirm the published currency snapshot and billing terms before launch.
5. **Resources and policies.** The 12 existing articles reuse their source bodies in the new layout. Review the archived update list, checklist guide, spreadsheet guide and policies for readability. The December terms and support policy use the production wording. Preserve the existing archived terms destination.

## Scope

The 82 previews cover 77 retained sitemap entries, the privacy and terms pages, the unlisted audit assessment and two new pages. The directory itself is a separate development-only page. The four source pages below remain live until launch.

| Source | Destination at cutover |
| --- | --- |
| /work-order-software/ | /work-order-management-software/ |
| /facilities-management-maintenance/ | /facility-management-software/ |
| /iot-condition-monitoring/ | /iot-maintenance-software/ |
| /cmms-kpi-performance-indicators/ | /reporting/ |

## Before production

- Confirm the MFA rollout, account coverage and available controls. Security keeps hosting location, backup retention and recovery targets open for confirmation. Verify daily backups with the service owner.
- Confirm the office address in the company configuration and the addresses in the policies. Contact currently uses Unit 3, while the legal documents refer to 6 Queens Court. Confirm whether these are separate correspondence and registered addresses.
- The demo and two guide requests are local simulations. Campaign submissions and the assessment report request are disabled. The assessment questions remain interactive. Trial and login links go to the real app. The recorded demo only loads Vimeo when clicked.
- Retain the approved campaign copy. Verify form mappings, spam prevention, success and failure handling, privacy notices, consent, attribution and matching confirmation events with mocked requests before enabling production submissions. Preserve the separate assessment privacy rules.
- Check link equity, query overlap and campaign dependencies before switching URLs. Verify actual HTTP redirects, canonicals, sitemap, metadata, measurement and recovery plan on the release build.
- The Jekyll development generator reuses reference content and maps links to the previews. It runs under the development configuration. Build production-ready paths and navigation from the approved pages before cutover. Exclude the review directory and remove preview-only noindex restrictions only on approved public pages.
