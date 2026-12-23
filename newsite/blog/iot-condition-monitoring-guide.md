---
layout: newsite-guide
permalink: /newsite/blog/iot-condition-monitoring-guide/
canonical_url: https://www.smartspanner.com/blog/iot-condition-monitoring-guide/
title: IoT condition monitoring for maintenance teams
description: See how readings travel from a sensor to the maintenance team, which changes to investigate and when a manual reading may be enough.
image: /newsite/screens/assets.webp
parent: Maintenance guides
parent_url: /blog/
sitemap: false
no_sales: true
links:
  - { title: Connected sensors, url: /iot-maintenance-software/ }
  - { title: Manual readings, url: /condition-based-monitoring/ }
  - { title: Predictive maintenance, url: /blog/what-is-predictive-maintenance/ }
---
## How a reading becomes a maintenance decision

A motor has needed two bearing repairs in a year. Between visits, the engineer has little information about how it runs. Would a vibration sensor have given the team time to investigate?

Internet of Things (IoT) condition monitoring uses connected devices to collect readings from equipment. The useful part is what someone can do with a change in those readings.

## What connects to what?

1. A sensor measures a property such as temperature or vibration.
2. A device or gateway sends readings to a monitoring system.
3. The system associates each reading with equipment, a time and a unit.
4. Someone reviews a change against the operating conditions and earlier readings.
5. Where a visit is needed, the planner records what the engineer should investigate.

Ask which of these steps the proposed equipment covers. Check how a sensor identifier is matched to your asset register, how missing readings appear and whether a connection to your maintenance software needs separate work.

## What should you measure?

| Question | Information to compare |
| --- | --- |
| Has the motor’s vibration changed? | Readings taken at the same point under similar loads |
| Is the machine running hotter? | Equipment temperature, surrounding temperature and operating state |
| Has production demand changed? | Flow, output and running time over comparable shifts |

A change needs context. If vibration increased on the day production speed changed, the engineer will want to see both records.

## Manual readings or connected sensors?

A technician already visiting a plant room can record a reading against the asset. That may be enough for a slow change. If readings are needed between visits, compare the cost of the extra travel with sensors, installation, connectivity and ongoing support.

Check network coverage at the equipment and agree what happens during an outage. A gap in the chart should be distinguishable from a steady reading.

## Run a pilot on one machine

Choose a fault with a known history. Agree who reviews changes, what information they need and where to log a finding. Keep the original reading with the [work order](/work-order-management-software/) and record what the engineer found.

Review alerts that led to work, alerts with no finding and faults that arrived without warning. Use that evidence to decide whether to extend the trial. Confirm hardware, integration and costs before ordering for another site.
