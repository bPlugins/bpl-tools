#!/usr/bin/env bash
#
# Ties a plugin release to the bpl-tools version its build/ was compiled from, so the build can be
# rebuilt from GitHub. Run from the plugin's folder:
#
#   bash ../bpl-tools/bin/source-ref.sh check     bpl-tools is clean and checked out at a released version (vX.Y.Z on GitHub)
#   bash ../bpl-tools/bin/source-ref.sh stamp     after building: record that version in .bpl-tools-ref and readme.txt
#   bash ../bpl-tools/bin/source-ref.sh verify    before pushing testing: the record still matches bpl-tools
#   bash ../bpl-tools/bin/source-ref.sh confirm   at release: the recorded version's tag is on GitHub, at the recorded commit
#
# Versions are released from bpl-tools with npm run release:patch | release:minor | release:major (bin/release.sh).
#
# .bpl-tools-ref (committed in the plugin, not shipped) holds two lines: the full commit and the tag (v1.1.0).
# readme.txt: the line starting `* **Shared components` (in == Source Code ==) is rewritten when present:
#   * **Shared components that `src` imports:** [github.com/bPlugins/bpl-tools](…), version [1.1.0](…/tree/v1.1.0)
set -euo pipefail

cmd=${1:-}
TOOLS=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
PLUGIN=$(git rev-parse --show-toplevel)
REF_FILE="$PLUGIN/.bpl-tools-ref"
README="$PLUGIN/readme.txt"
README_LINE='^\* \*\*Shared components'

repo_url=$(git -C "$TOOLS" remote get-url origin | sed -E 's#^git@github.com:#https://github.com/#; s#^https://[^@]+@github.com/#https://github.com/#; s#\.git$##')
repo_label=${repo_url#https://}

fail() { echo "✖ bpl-tools: $*" >&2; exit 1; }
# A tag moved on GitHub makes the fetch fail (would clobber existing tag); -q hides git's reason, so name it
fetch_tags() { git -C "$TOOLS" fetch -q origin --tags || fail "could not fetch the tags in $TOOLS. If a tag was moved on GitHub, your copy still has the old one; to see which: git -C '$TOOLS' fetch origin --tags"; }
has_readme_line() { [ -f "$README" ] && grep -q "$README_LINE" "$README"; }

# Commit a tag points at on GitHub (empty when the tag isn't there)
remote_tag_commit() {
	local c
	c=$(git -C "$TOOLS" ls-remote --tags origin "refs/tags/$1^{}" | cut -f1)
	[ -n "$c" ] || c=$(git -C "$TOOLS" ls-remote --tags origin "refs/tags/$1" | cut -f1)
	printf '%s' "$c"
}

# Sets $sha and $tag for bpl-tools' HEAD, or fails
check() {
	local dirty
	dirty=$(git -C "$TOOLS" status --porcelain)
	[ -z "$dirty" ] || fail "uncommitted changes in $TOOLS — the build would match no release. Commit them and release a version first:
$dirty"

	sha=$(git -C "$TOOLS" rev-parse HEAD)
	fetch_tags
	tag=$(git -C "$TOOLS" describe --exact-match --tags --match 'v[0-9]*' HEAD 2>/dev/null) ||
		fail "bpl-tools is at $(git -C "$TOOLS" rev-parse --short HEAD), which is not a released version. Release one first:
  cd ../bpl-tools && npm run release:patch   (or release:minor / release:major)
or check out the latest release: git -C ../bpl-tools checkout main && git -C ../bpl-tools pull"

	[ "$(remote_tag_commit "$tag")" = "$sha" ] || fail "tag $tag is not on GitHub at this commit. Push it: git -C ../bpl-tools push origin refs/tags/$tag"
}

stamp() {
	check
	printf '%s\n%s\n' "$sha" "$tag" > "$REF_FILE"

	if has_readme_line; then
		TAG=$tag VERSION=${tag#v} URL=$repo_url LABEL=$repo_label perl -i -pe '
			if (/^\* \*\*Shared components[^*]*\*\*/) {
				my $eol = /\r\n$/ ? "\r\n" : "\n";
				my ($head) = /^(\* \*\*Shared components[^*]*\*\*)/;
				$_ = "$head [$ENV{LABEL}]($ENV{URL}), version [$ENV{VERSION}]($ENV{URL}/tree/$ENV{TAG})$eol";
			}' "$README"
		echo "✔ bpl-tools ${tag#v} recorded in .bpl-tools-ref and readme.txt"
	else
		echo "✔ bpl-tools ${tag#v} recorded in .bpl-tools-ref"
	fi
}

recorded() {
	[ -f "$REF_FILE" ] || fail "no .bpl-tools-ref — build with: npm run ship"
	rec_sha=$(sed -n 1p "$REF_FILE")
	rec_tag=$(sed -n 2p "$REF_FILE")
	[[ "$rec_tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail ".bpl-tools-ref names '$rec_tag', not a bpl-tools version. Rebuild with: npm run ship"
}

verify() {
	recorded
	check
	[ "$sha" = "$rec_sha" ] || fail "build/ was recorded against bpl-tools ${rec_tag#v}, but bpl-tools is now at ${tag#v}. Rebuild with: npm run ship"
	if has_readme_line; then
		grep -q "tree/$rec_tag)" "$README" || fail "readme.txt does not name bpl-tools ${rec_tag#v}. Rebuild with: npm run ship"
	fi
	echo "✔ build/ matches bpl-tools ${rec_tag#v} on GitHub"
}

confirm() {
	recorded
	fetch_tags
	local remote
	remote=$(remote_tag_commit "$rec_tag")
	[ -n "$remote" ] || fail "tag $rec_tag is not on GitHub. Push it: git -C ../bpl-tools push origin refs/tags/$rec_tag"
	[ "$remote" = "$rec_sha" ] || fail "tag $rec_tag on GitHub points at ${remote:0:7}, not ${rec_sha:0:7} as recorded. Rebuild with: npm run ship"
	echo "✔ Built from bpl-tools ${rec_tag#v}: $repo_url/tree/$rec_tag"
}

case "$cmd" in
	check) check; echo "✔ bpl-tools ${tag#v} is a released version on GitHub" ;;
	stamp) stamp ;;
	verify) verify ;;
	confirm) confirm ;;
	*) echo "Usage: bash ../bpl-tools/bin/source-ref.sh check|stamp|verify|confirm" >&2; exit 2 ;;
esac
