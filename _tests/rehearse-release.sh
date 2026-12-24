#!/usr/bin/env bash
# Build both revisions from tracked files only. Nothing here publishes a site.
set -euo pipefail
baseline=$(git rev-parse --verify "${1:-origin/main}^{commit}")
release=$(git rev-parse --verify "HEAD^{commit}")
work=$(mktemp -d /tmp/ss-rehearsal.XXXXXXXX)
remote=$(docker exec websites mktemp -d /tmp/ss-rehearsal.XXXXXXXX)
echo "Private rehearsal: $work (container: $remote)"
printf 'baseline %s\nrelease %s\n' "$baseline" "$release" | tee "$work/revisions.txt"

for name in baseline release; do
  revision=$baseline
  if [[ $name == release ]]; then revision=$release; fi
  git archive "$revision" | docker exec -i websites sh -ec '
    mkdir "$1/$2-source"
    cd "$1/$2-source"
    tar -xf -
    config=_config.yml
    if [ "$2" = release ]; then
      printf "preview_navigation: true\nrelease_candidate: true\n" > "$1/overlay.yml"
      config="_config.yml,$1/overlay.yml"
    fi
    JEKYLL_ENV=production bundle exec jekyll build --config "$config" --destination "$1/$2"
  ' sh "$remote" "$name"
done

docker cp "websites:$remote/release" "$work/input"
docker cp "websites:$remote/baseline" "$work/baseline"
git archive "$release" _tests docs/migration/register.csv | tar -xf - -C "$work"
cd "$work"
python3 _tests/rehearse-routing.py "$work/input" --candidate | tee build.log
candidate=$(tail -1 build.log)
test -f "$candidate/index.html"
docker cp "$candidate" "websites:$remote/candidate"
docker cp docs/migration/register.csv "websites:$remote/register.csv"
docker exec -i websites python3 - "$remote" < _tests/rehearse-cutover.py
python3 _tests/cloudflare-redirects.py "$candidate" > redirects.csv
python3 _tests/check-cloudflare-redirects.py "$candidate" redirects.csv apex.txt
for name in baseline candidate; do
  directory="$work/baseline"
  if [[ $name == candidate ]]; then directory=$candidate; fi
  tar -czf "$name.tar.gz" -C "$directory" .
  tar -dzf "$name.tar.gz" -C "$directory"
done
sha256sum baseline.tar.gz candidate.tar.gz redirects.csv apex.txt revisions.txt > SHA256SUMS
sha256sum -c SHA256SUMS
echo "$candidate"
