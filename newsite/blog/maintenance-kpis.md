---
layout: newsite-guide
permalink: /newsite/blog/maintenance-kpis/
canonical_url: https://www.smartspanner.com/blog/maintenance-kpis/
title: Maintenance KPIs and how to calculate them
description: Calculate MTBF, MTTR, downtime and planned maintenance completion. Use a worked example to decide which repairs to investigate first.
image: /newsite/screens/pm.webp
photo: /newsite/screens/pm.webp
alt: Preventive maintenance completed on time by month and site
parent: Maintenance guides
parent_url: /blog/
sitemap: false
no_sales: true
links:
  - { title: Maintenance reports, url: /reporting/ }
  - { title: Failure codes, url: /maintenance-failure-codes/ }
  - { title: Root cause analysis, url: /root-cause-analysis-software/ }
---
## Which machine needs attention?

Two pumps each stopped three times last month. One was out of service for an hour in total. The other was down for a full shift. Counting breakdowns alone makes the pumps look alike.

A maintenance key performance indicator (KPI) is a measure you use to make a decision. Start with the decision. If the question is how to recover a lost shift, check where the hours went.

## Reliability and repair time

Suppose the second pump ran for 600 hours and failed three times. Engineers spent six hours repairing it and another two waiting for parts.

| Measure | Calculation | Result |
| --- | --- | --- |
| Mean time between failures (MTBF) | 600 operating hours ÷ 3 failures | 200 hours |
| Mean time to repair (MTTR) | 6 hands-on repair hours ÷ 3 repairs | 2 hours |
| Total unplanned downtime | 6 repair hours + 2 waiting hours | 8 hours |

Here, MTTR counts hands-on time. If your team measures from the stop to the restart, label that measure separately. Otherwise a delay in the stores can look like a slow repair.

Compare machines over similar operating periods. If a machine runs without failing, report its hours and zero failures. There is no failure interval to calculate for that period.

## How much work was planned?

Divide hours spent on planned work by all maintenance hours in the period. If the team spent 90 of 120 hours on planned jobs, the planned share was 75%. Counting jobs instead gives a short inspection the same weight as a two-day repair.

Keep [reactive and preventive work](/blog/reactive-vs-preventive-maintenance/) distinct. A repair can be planned ahead after a fault has been found.

## Are scheduled jobs finishing on time?

Take the jobs due in the month. Of 40 due, suppose 36 closed by their due date, two closed late and two remain open.

- **Work order completion** is 38 out of 40, or 95%, at month end.
- **On-time completion** is 36 out of 40, or 90%.
- **Preventive maintenance compliance** uses the same on-time calculation for preventive jobs alone. It measures adherence to the schedule.

Keep the original due dates for this comparison. Review missed critical jobs individually, even in a month with a high completion rate.

## What to do at the next review

Open the [service history](/asset-management-software/) for the pump. Were the same parts needed on all three visits? If so, review the recurring fault. If different repairs were held up by the same delivery delay, look at [stock levels](/spare-part-inventory-software/) first.

Agree one change, name the person responsible and compare the next month’s figures using the same definitions.
