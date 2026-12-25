# Production source after cutover

The root Jekyll pages are now the release source. Build with `sh _tests/build-candidate.sh` and use the final output path as `SITE_OUTPUT`. Run the site output, candidate browser, consent browser and accessibility checks against that build. Use `TEST_NEWSITE=1` for the separate development consent check. The development site is at `https://tenx.fraction.app/smartspanner.com/`. Use `bash _tests/rehearse-release.sh origin/main` before publishing a homepage change. The earlier preview overlay and URL promotion steps below are historical. Both public assessments belong in the sitemap.

# Rehearse the Smartspanner URL migration

Run from the repository root. This checks paths in an isolated copy. Never serve or deploy the result. It deliberately keeps preview forms and noindex tags, retains the old sitemap and simulates proposed redirects with HTML. The proposed sitemap list is a separate review file.

## Build and check

Use a fresh destination for each run. The temporary overlay enables the development generator with production URLs. The ordinary production configuration still builds the old site at the root.

```bash
set -eu
candidate=$(docker exec websites mktemp -d /tmp/ss-candidate.XXXXXX)
docker exec websites sh -ec '
  cd /srv/smartspanner.com
  echo "preview_navigation: true" > "$1.yml"
  JEKYLL_ENV=production bundle exec jekyll build --config "_config.yml,$1.yml" --destination "$1"
' sh "$candidate"
local_copy=$(mktemp -d /tmp/ss-input.XXXXXX)
docker cp "websites:$candidate/." "$local_copy"
python3 _tests/rehearse-routing.py "$local_copy"
```

The script prints the temporary output directory. Review redirects.csv and proposed-sitemap.txt there. It checks the existing register, redirects, file collisions, canonical destinations, static internal links and fragments. Scripts, form services and server behaviour require separate testing.

## Before launch

- Create a release build with the approved pages at their canonical paths. Exclude the review directory and preview-only routes. Keep the unlisted customer story, archived terms, guide downloads and confirmation pages available at their existing paths.
- Verify demo, guide, campaign and assessment flows on staging with mocked requests, including failures and repeat visits. Check consent and attribution. Keep the assessment free of trackers.
- Generate the final sitemap from approved indexable pages. Preserve noindex on the privacy and terms pages, audit assessment, confirmation pages and private resources. Verify shared links, images and the PDF download.
- Check every legacy address on the actual host, including the non-www ShireSystem address. Inspect status and Location before following redirects. Verify query strings survive, each destination returns 200 and redirects do not chain. Static Jekyll redirects alone do not prove an HTTP 301 or 308.
- Record the current live release and routing configuration before making changes. Rehearse restoring both on staging. If checks fail after launch, restore the previous release and routing together and repeat the homepage, login, pricing, demo and redirect checks.

## Test the isolated release candidate

Run `sh _tests/build-candidate.sh` from the repository root. The last line names a temporary candidate directory. The script uses a separate configuration overlay and leaves the development output alone. Keep the intermediate build private. Only the final directory has the new root pages, updated sitemap, indexing rules and redirects.

The candidate uses real form endpoints and consent settings. Do not publish it or submit forms manually. Set SITE_OUTPUT to the printed candidate directory and PLAYWRIGHT_MODULE to the installed Playwright module. Run these checks with those variables exported.

```bash
node --test _tests/site-output.test.cjs
node _tests/candidate-browser.mjs "$SITE_OUTPUT"
```

The browser test serves the candidate from disk, mocks submissions and blocks external requests. Browser redirects preserve query strings and fragments with JavaScript enabled. HTTP status codes, host redirects, live delivery and rollback still need verification on a controlled host. A normal Jekyll build does not promote the candidate.

## Accessibility and page weight

Set AXE_PATH to the installed axe-core browser bundle (axe.min.js). Use the same SITE_OUTPUT and PLAYWRIGHT_MODULE as the candidate checks above.

```bash
node _tests/candidate-audit.mjs "$SITE_OUTPUT" > /tmp/smartspanner-audit.jsonl
```

The audit loads sitemap pages and four deliberately unindexed routes in Chromium at 320 and 1440 pixels. It checks headings, document overflow, page titles, descriptions, canonical URLs, indexing, local resources and JSON-LD parsing. It runs automated WCAG A and AA checks with axe-core. The byte counts are uncompressed local resources requested during initial rendering. They vary with browser lazy loading and do not measure production network speed.

The December 2026 run covered 84 routes at both widths. Eight tables previously failed keyboard access on mobile. The repeat run with axe-core 4.10.3 reported zero violations. Deferring the two inactive homepage photos saved about 206 KB of initial requests at both widths. The separate browser test exercises keyboard interaction, trial link destinations, contact links, on-demand photos and mocked form submissions.

Before launch, test with a screen reader and real touch devices, check third-party video playback and measure performance on the staged host. Automated checks cannot establish full accessibility conformance or live delivery.

## Rehearse cutover and rollback privately

Run `bash _tests/rehearse-release.sh origin/main` from the repository root.
For the final rehearsal replace origin/main with the verified live deployment
commit. The script uses Git archives of that revision and HEAD, so uncommitted
edits stay out. Confirm both hashes against the remote and deployment history.

The first line identifies a private temporary directory. It contains two
static archives, the redirect CSV, the proposed apex condition and the source
revisions. Run `sha256sum -c SHA256SUMS` inside that directory to verify them
before use. Keep the directory private and save the actual deployed artifact
separately. A fresh build of main cannot establish what is currently live.
The last line gives the extracted candidate for the browser checks above.

The check starts a separate nginx process on a private Unix socket. It switches
a temporary symlink between the two builds, checks the candidate sitemap,
redirect destinations and selected private paths, then compares restored HTTP
response bodies with the baseline. It leaves the build directories in temporary
storage for inspection. Keep them private. No requests reach the form services.

The December 2026 rehearsal used origin/main at `91e34f7` as a proxy for the
live release. All 124 registered paths plus the extra metadata check returned
identical bodies after rollback. All 80 sitemap URLs resolved. The 26 static
redirects returned HTTP 200 and passed the separate browser navigation checks.

### Hosting checks still required

- Confirm the live deployment revision and publishing source. Save the current
  deployment artifact and edge rules. Test restoring both on staging, including
  cache invalidation. The local symlink test covers files only.
- Configure permanent HTTP redirects for the 26 aliases. Check the Location
  header with query parameters on both hostnames. A live non-www request to
  `/shire-system-alternative/?check=1` lost its query on the way to www.
- Repeat homepage and pricing checks from a normal visitor connection. The
  Cloudflare responses from the rehearsal environment were HTTP 403. Verify
  access before measuring cold and repeat visits on mobile and desktop.

## Prepare Cloudflare redirects without changing production

Run this in Bash from the repository root. Keep the output private because it
includes unlisted URLs. Generate it again from the exact release candidate
before activation.

```bash
set -euo pipefail
candidate=$(sh _tests/build-candidate.sh | tail -1)
rules=$(mktemp -d)/smartspanner-redirects.csv
python3 _tests/cloudflare-redirects.py "$candidate" > "$rules"
python3 _tests/check-cloudflare-redirects.py "$candidate" "$rules" "$rules.apex.txt"
echo "$rules" "$rules.apex.txt"
```

The [Cloudflare CSV](https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/reference/csv-file-format/)
has no header. The December candidate adds 24 exact aliases across two
hostnames (48 rows). Both schemes match. All rows use 301 and preserve query
strings. The existing manufacturing Single Redirect covers two more aliases
and their slashless variant. Keep it first. The existing bare-domain Single
Redirect preserves queries as of 24 December. Discard earlier 53-row exports.

[Single Redirects run before Bulk Redirects](https://developers.cloudflare.com/rules/url-forwarding/).
The companion expression excludes only GET and HEAD requests for those 24 paths
from the bare-domain rule. Without this exception, those requests would take
two hops. The expression assumes the existing condition is exactly
`http.host eq "smartspanner.com"`. Stop and review if the live rules differ.

1. Save current settings and confirm both hosts are proxied. Use a separate
   list and rules on staging, replacing both hosts throughout. Check for
   overlaps with other redirects and Workers.
2. Import the CSV into an inactive list. Once the destinations are available,
   activate the Bulk Redirect rule for GET and HEAD. Verify www aliases first.
   Only then replace the bare-domain rule's condition with the companion
   expression. Retain the target, 301 status and query preservation.
3. Check both hostnames with and without query parameters. For example,
   `/work-order-software/?utm_source=test&item=a%2Bb&item=c` should return
   a single 301 to the www host at `/work-order-management-software/` with the
   full query intact. Check a normal apex path such as `/pricing/` the same
   way. Its www version should serve the page without redirecting. Verify
   unrelated subdomains and paths below an exact alias are unaffected.
4. Only activate production rules as part of the approved release. To revert,
   restore the original bare-domain condition first, disable the bulk rule,
   restore the previous build and recheck
   in a fresh browser profile. Browsers may retain previously cached 301s.
