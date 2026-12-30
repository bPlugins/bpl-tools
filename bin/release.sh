#!/usr/bin/env bash
#
# Releases a new bpl-tools version: npm run release:patch | release:minor | release:major
#
#   bash bin/release.sh patch|minor|major|x.y.z [--dry-run]
#
#   1. refuses unless main is checked out, clean and the same as origin/main
#   2. bumps "version" in package.json and package-lock.json (npm version, no git tag of its own)
#   3. turns "## Unreleased" in CHANGELOG.md into "## x.y.z — YYYY-MM-DD" and opens a new empty Unreleased
#   4. commits "Release x.y.z", tags vx.y.z (its message is that changelog section), pushes both together
#   5. with the gh CLI logged in, also publishes a GitHub Release with the same notes
#
# Semantic versioning: major = an existing component or prop changes or goes away (plugins may need
# edits), minor = something new (component, prop, hook), patch = fixes and styling.
#
# --dry-run prints the next version and its notes and changes nothing.
set -euo pipefail

bump=${1:-}
dry=${2:-}
BRANCH=main

cd "$(dirname "${BASH_SOURCE[0]}")/.."

fail() { echo "✖ $*" >&2; exit 1; }

[ -n "$bump" ] || fail "Usage: bash bin/release.sh patch|minor|major|x.y.z [--dry-run]"
[ -z "$dry" ] || [ "$dry" = "--dry-run" ] || fail "Unknown option: $dry"

# ---- next version ----------------------------------------------------------------
current=$(node -p "require('./package.json').version")
[[ "$current" =~ ^([0-9]+)\.([0-9]+)\.([0-9]+)$ ]] || fail "package.json version '$current' is not x.y.z"
major=${BASH_REMATCH[1]}; minor=${BASH_REMATCH[2]}; patch=${BASH_REMATCH[3]}

case "$bump" in
	patch) next="$major.$minor.$((patch + 1))" ;;
	minor) next="$major.$((minor + 1)).0" ;;
	major) next="$((major + 1)).0.0" ;;
	*)
		[[ "$bump" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Use patch, minor, major or an x.y.z version, not '$bump'"
		next=$bump
		;;
esac
tag="v$next"

# a version can only go up
[ "$(printf '%s\n%s\n' "$current" "$next" | sort -V | tail -1)" = "$next" ] && [ "$current" != "$next" ] || fail "$next is not newer than $current"

# ---- release notes: the Unreleased section ------------------------------------------
notes=$(awk '/^## Unreleased[[:space:]]*$/ { on = 1; next } on && /^## / { exit } on { print }' CHANGELOG.md | sed -e '/./,$!d' | sed -e ':a' -e '/^\n*$/{$d;N;ba' -e '}')
grep -q '^## Unreleased[[:space:]]*$' CHANGELOG.md || fail "CHANGELOG.md has no '## Unreleased' section"
[ -n "$(printf '%s' "$notes" | tr -d '[:space:]')" ] || fail "Nothing under '## Unreleased' in CHANGELOG.md — add what changed first"
[ -f package-lock.json ] || fail "package-lock.json is missing: run npm install first, the release commits it"

if [ "$dry" = "--dry-run" ]; then
	echo "Would release $current → $next (tag $tag) with these notes:"
	echo
	printf '%s\n' "$notes"
	exit 0
fi

# ---- preflight ----------------------------------------------------------------------
[ "$(git branch --show-current)" = "$BRANCH" ] || fail "Release from '$BRANCH' (you are on '$(git branch --show-current)'). Merge your branch first."
[ -z "$(git status --porcelain)" ] || fail "Uncommitted changes. Commit or stash them first:
$(git status --short)"
# A tag moved on GitHub makes the fetch fail (would clobber existing tag); -q hides git's reason, so name it
git fetch -q origin --tags || fail "Could not fetch the tags from origin. If a tag was moved on GitHub, your copy still has the old one; to see which: git fetch origin --tags"
[ "$(git rev-parse HEAD)" = "$(git rev-parse "origin/$BRANCH")" ] || fail "Local $BRANCH differs from origin/$BRANCH. Pull or push first."
if git rev-parse -q --verify "refs/tags/$tag" >/dev/null || git ls-remote --exit-code --tags origin "refs/tags/$tag" >/dev/null 2>&1; then
	fail "Tag $tag already exists."
fi

# ---- 2. package.json + package-lock.json ------------------------------------------------
# npm version writes both files (the lock file's two "version" fields too); the commit and tag are made below
npm version "$next" --no-git-tag-version --ignore-scripts >/dev/null || fail "Could not update the version in package.json and package-lock.json"
for f in package.json package-lock.json; do
	[ "$(node -p "require('./$f').version")" = "$next" ] || fail "$f still names version $(node -p "require('./$f').version"), not $next"
done

# ---- 3. CHANGELOG.md --------------------------------------------------------------------
NEXT=$next DATE=$(date +%Y-%m-%d) perl -i -pe '
	if (!$done && /^## Unreleased[ \t]*(\r?)$/) {
		my $eol = $1 . "\n";
		$_ = "## Unreleased$eol$eol## $ENV{NEXT} — $ENV{DATE}$eol";
		$done = 1;
	}' CHANGELOG.md

# ---- 4. commit, tag, push -----------------------------------------------------------------
git add package.json package-lock.json CHANGELOG.md
git commit -qm "Release $next"
# --cleanup=whitespace: the default (strip) would remove the notes' ### headings as comments
printf 'bpl-tools %s\n\n%s\n' "$next" "$notes" | git tag -a "$tag" --cleanup=whitespace -F -
git push -q --atomic origin "$BRANCH" "refs/tags/$tag"
repo_url=$(git remote get-url origin | sed -E 's#^git@github.com:#https://github.com/#; s#^https://[^@]+@github.com/#https://github.com/#; s#\.git$##')
echo "✔ Released bpl-tools $next: $repo_url/tree/$tag"

# ---- 5. GitHub Release (optional) -----------------------------------------------------------
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
	if printf '%s\n' "$notes" | gh release create "$tag" --title "bpl-tools $next" --notes-file - >/dev/null; then
		echo "✔ GitHub Release: $repo_url/releases/tag/$tag"
	else
		echo "⚠ The tag is pushed, but the GitHub Release could not be created. Create it on GitHub if you want one."
	fi
fi

echo
echo "Plugins pick it up on their next: npm run ship  (their readme will name bpl-tools $next)"
