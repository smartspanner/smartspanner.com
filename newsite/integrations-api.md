---
layout: newsite-guide
permalink: /newsite/integrations-api/
canonical_url: https://www.smartspanner.com/integrations-api/
sitemap: false
image: /newsite/screens/assets.webp
title: Integrations and API access
description: Use Smartspanner data in Excel, Power BI or your own reports. Explore three ways to show overdue work across sites.
product: true
integration_example: true
sites:
  - {site: Foundry, overdue: 9}
  - {site: Assembly, overdue: 5}
  - {site: Warehouse, overdue: 2}
parent: Features
parent_url: /features/
links:
- title: Reporting
  url: /reporting/
- title: Security and hosting
  url: /security/
- title: Contact us
  url: /contact/
---
## Which site needs help this week?

Start with the open [work orders](/work-order-management-software/). Compare each due date with today and count overdue jobs by site. The same records can answer the question in several ways.

**Excel.** Use Power Query to refresh a workbook before the planning meeting. Filter by site to see which jobs need a new date or another engineer.

**Power BI.** Build a shared view for site managers. Show the overdue count for each site and let managers drill down to the jobs behind it.

**Custom reports.** A developer can use the REST API to read JSON records and match asset IDs to cost centres in your finance system.

## What does setup involve?

API access is included in [Advanced](/pricing/). Your team sets up the queries and reports. You can find the API documentation in Smartspanner after signing in.

[Send us an example of the report you need](/contact/). We can confirm which fields are available and what work the connection would involve.
