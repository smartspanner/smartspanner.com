#!/bin/sh
# Build outside the development server's public directory. Never deploy from here.
set -eu
candidate=$(docker exec websites mktemp -d /tmp/ss-release.XXXXXX)
docker exec websites sh -ec '
  cd /srv/smartspanner.com
  printf "preview_navigation: true\nrelease_candidate: true\n" > "$1.yml"
  JEKYLL_ENV=production bundle exec jekyll build --config "_config.yml,$1.yml" --destination "$1"
' sh "$candidate"
local_copy=$(mktemp -d /tmp/ss-release-input.XXXXXX)
docker cp "websites:$candidate/." "$local_copy"
python3 _tests/rehearse-routing.py "$local_copy" --candidate
