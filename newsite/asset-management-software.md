---
layout: newsite-guide
permalink: /newsite/asset-management-software/
canonical_url: https://www.smartspanner.com/asset-management-software/
sitemap: false
walkthrough: asset
image: /newsite/screens/mixer.webp
title: Asset management software for maintenance teams
description: Track machines and components by site, filter by criticality and scan QR labels to check service history, manuals and upcoming work.
product: true
parent: Features
parent_url: /features/
links:
- title: Equipment servicing
  url: /equipment-maintenance-software/
- title: Mobile app
  url: /mobile-cmms/
- title: Spare parts
  url: /spare-part-inventory-software/
photo: /newsite/screens/mixer.webp
alt: Sand mixer record showing its criticality, location, photograph and service history tab
---
## What happened last time?

A forklift is back in the workshop. Before calling the supplier, open its record. Check which part was replaced, read the engineer’s notes and look up the warranty. The record stays with the truck when the person who repaired it changes.

## Trace a component back to its machine

Two dust collectors stand in the same foundry bay. Expand the first collector in the asset tree to see its filter bank and extraction fan. Expand the fan to find its 15 kW drive motor and check the asset ID before raising a job.

{% include newsite/guide-screen.html screen="asset-tree" alt="Asset tree showing the filter sets and fan motors under separate Oiltech dust collectors" %}

## Find the right machine

Group assets by site and location. Give identical machines distinct references and link the spares each one uses. Filter by criticality to find the machines that matter most to production. Select Unrated to find assets that still need a rating.

{% include newsite/guide-screen.html screen="asset-criticality" alt="Asset list filtered to 20 machines marked Critical, with the criticality menu open" %}

## Asset labels

Oiltech labels each cartridge filter bank with its own asset ID and location. In Foundry Bay 2, a technician can scan the QR code with the [mobile app](/mobile-cmms/) to open the right record and check its service history before raising a job.

{% include newsite/guide-screen.html screen="asset-label" label=true width=1698 height=564 alt="Oiltech Bearings QR label for cartridge filter bank OB-09-04-FLT in Foundry, Bay 2" %}

## Start with one area

Add the machines on one line. Attach the documents engineers use most often, then [schedule the next service](/preventative-maintenance-software/). Each completed work order builds the history.

## Which plan?

Essential includes asset records and filtering by asset criticality. Professional adds asset labels.
