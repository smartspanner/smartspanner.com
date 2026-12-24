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
