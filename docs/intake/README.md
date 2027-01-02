# SmartSpanner lead delivery

Use the [SmartSpanner workspace](https://tenx.fraction.app/markt/workspaces/smartspanner/)
for every operation. The Fraction ERP workspace is unrelated. Never use its intake,
database, credentials or HubSpot lists.

Production forms post to `https://tenx.fraction.app/smartspanner-forms/api/website/forms`.
Only the two HTTPS SmartSpanner origins are allowed. The client requires HTTP 202
and `accepted: true`. An unchanged retry uses the same UUID. The PDF version returned
by Markt is the attachment queued for that submission. The thank-you page uses it
for the download button and keeps the original site resource as a fallback.

| Markt method | Website request |
| --- | --- |
| demo_request | Live demo or discovery call, including the requested agenda |
| cmms_assessment | Maintenance or audit report, identified by source detail |
| cmms_selection | CMMS Vendor Selection Guide |
| maintenance_guide | 30-Day Spreadsheets to CMMS Guide |
| maintenance_checklist | Audit-Ready Maintenance Checklist |
| maintenance_workflow | Audit-Ready Maintenance Checklist for Manufacturers |

The assessments generate reports in the visitor's tab. Keep answers and results out
of requests. Edit the four static PDFs and replies under Contacts → Lead magnets.
For initial setup only, place the files named in seed.py in /tmp/ss-magnets in
the SmartSpanner web container and run `docker exec -i markt-smartspanner-web-1 python - < docs/intake/seed.py`.
This preserves any existing versions.

## Delivery and consent

Use SmartSpanner Settings to configure SMTP with STARTTLS and the HubSpot service
key for portal 9191859. Alert recipient and PDF reply address are
patrick.chester@smartspanner.com. Each submission queues one alert and each
resource request also queues a PDF, independently of cookie and email preferences.
The worker requires WEBSITE_EXPORT_ENABLED=true and a service key to process
pending opt-ins. The email checkbox must match Markt's NOTICE exactly. Only the
email is used to find or create a HubSpot contact. If configured, WEBSITE_LIST_ID
selects a manual list. Existing subscription preferences are preserved.

## Deployment

The SmartSpanner web and worker use the isolated markt-smartspanner-app image.
Rebuild that image after SmartSpanner form validation, resource or worker changes.
Use the smartspanner_intake login with grants.sql on markt_smartspanner only.
Store DATABASE_URL in ~/.config/smartspanner-intake.env with mode 0600. Use the
smartspanner-db host on markt_smartspanner-storage. Keep mail and CRM keys out
of this service and the site build.

Run `docker compose -p smartspanner-forms -f docs/intake/compose.yml up -d --build`.
The TenX HTTPS server uses nginx.conf and the HTTP context defines
`limit_req_zone $binary_remote_addr zone=smartspanner_forms:2m rate=20r/m;`.
Validate Nginx before reloading. Only the form endpoint and versioned downloads
are public. Check CORS with OPTIONS and fetch existing PDFs without creating leads.

Run check.py only inside the intake image on a disposable, network-isolated
PostgreSQL instance with an empty markt_smartspanner database on loopback,
local trust auth, MARKT_WORKSPACE=smartspanner, PYTHONPATH=/app, and no
DATABASE_URL. Mount docs/intake read-only at /checks. It mocks SMTP and HubSpot.
