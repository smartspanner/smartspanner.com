#!/bin/sh
# Build the production source without touching the development output.
set -eu
candidate=$(docker exec websites mktemp -d /tmp/ss-release.XXXXXX)
docker exec websites sh -ec '
  cd /srv/smartspanner.com
  JEKYLL_ENV=production bundle exec jekyll build --safe --destination "$1"
' sh "$candidate"
local_copy=$(mktemp -d /tmp/ss-release-input.XXXXXX)
docker cp "websites:$candidate/." "$local_copy"
python3 _tests/rehearse-routing.py "$local_copy"
echo "$local_copy"
