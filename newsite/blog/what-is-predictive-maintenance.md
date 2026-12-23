---
layout: newsite-guide
permalink: /newsite/blog/what-is-predictive-maintenance/
canonical_url: https://www.smartspanner.com/blog/what-is-predictive-maintenance/
title: What is predictive maintenance?
description: Learn how teams use changes in machine readings to anticipate faults and what data they need before they can plan repairs around a prediction.
image: /newsite/screens/assets.webp
parent: Maintenance guides
parent_url: /blog/
sitemap: false
no_sales: true
links:
  - { title: Condition monitoring, url: /blog/iot-condition-monitoring-guide/ }
  - { title: Choosing service intervals, url: /blog/condition-based-vs-time-based-maintenance/ }
  - { title: Maintenance KPIs, url: /blog/maintenance-kpis/ }
---
## What does a prediction add?

A bearing is running hotter than it did last week. The engineer can investigate that change now. A different question is whether the bearing is likely to need attention before the next planned stop.

Predictive maintenance uses past performance, current readings and evidence from earlier failures to estimate when a problem may develop. The estimate helps a planner decide when to investigate, arrange access or order a spare.

## Compare three approaches

| Approach | Decision |
| --- | --- |
| Preventive maintenance on a schedule | Book the next service at an agreed interval |
| Condition monitoring | Investigate a change in the readings |
| Predictive maintenance | Estimate when attention may be needed and decide whether to bring work forward |

A notification that a reading has crossed a limit is an alert. A forecast also needs a time horizon and some indication of uncertainty.

## What information do you need?

Start with the [service history](/asset-management-software/) for one type of equipment. Identify when the fault was first noticed, what the engineer found and when the part was changed. Keep planned replacements separate from failures.

Match those events to readings taken before and after each repair. Check the asset reference, measurement units, dates and operating conditions. A sensor moved to a different position can make a trend difficult to interpret.

If you have only one failure on record, it may be too early to estimate a reliable warning period. Recording comparable readings during routine visits can still give the team a useful starting point.

## A practical test

Suppose a replacement part takes ten days to arrive. A forecast that gives one day’s warning may help arrange an inspection but leaves little time to order the part. Ask what decision the team could make with the warning available.

Test a forecast against earlier events using only the information available at the time. Count missed failures, unnecessary investigations and warnings that arrived early enough to act on.

## Where a CMMS fits

A maintenance system can keep the job, the original finding, parts used and the outcome together. Those records help the team assess whether a prediction was useful. Ask a supplier to demonstrate the forecasting step separately from the [recording of meter readings](/condition-based-monitoring/) and explain which tools and data it requires.
