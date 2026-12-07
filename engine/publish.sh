#!/bin/sh
# usage : sh engine/publish.sh <ep>  -> dépose la vidéo sur la branche "media" (20 dernières gardées) et imprime son URL.
set -e
ep=$1
root=$(cd "$(dirname "$0")/.." && pwd)
remote=$(git -C "$root" remote get-url origin)
repo=$(echo "$remote" | sed -E 's#\.git$##; s#.*[/:]([^/]+/[^/]+)$#\1#')
tmp=$(mktemp -d)
git clone -q --depth 1 --branch media "$remote" "$tmp" 2>/dev/null || { git -C "$tmp" init -q; git -C "$tmp" remote add origin "$remote"; }
cp "$root/out/$ep/la-notif-$ep.mp4" "$tmp/$ep.mp4"
cd "$tmp"
ls -1 *.mp4 | sort -r | tail -n +21 | xargs -r rm -f
git checkout -q --orphan nouvelle
git add -A
git -c user.name="La Notif" -c user.email="la-notif@users.noreply.github.com" commit -qm "vidéo $ep"
git push -q -f origin nouvelle:media >&2
echo "https://raw.githubusercontent.com/$repo/media/$ep.mp4"
