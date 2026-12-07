#!/bin/sh
# usage : sh engine/publish.sh <ep>  -> dépose la vidéo sur la branche "media" (20 dernières gardées) et imprime son URL.
set -e
ep=$1
root=$(cd "$(dirname "$0")/.." && pwd)
remote=$(git -C "$root" remote get-url origin)
repo=$(echo "$remote" | sed -E 's#\.git$##; s#.*[/:]([^/]+/[^/]+)$#\1#')
tmp=$(mktemp -d)
# Ne repartir de zéro que si la branche n'existe pas : une panne de lecture ne doit pas effacer les vidéos programmées.
rc=0; git ls-remote --exit-code --heads "$remote" media >/dev/null || rc=$?
case $rc in
  0) git clone -q --depth 1 --branch media "$remote" "$tmp" ;;
  2) git -C "$tmp" init -q; git -C "$tmp" remote add origin "$remote" ;;
  *) echo "branche media illisible (code $rc), rien n'est publié" >&2; exit 1 ;;
esac
cp "$root/out/$ep/la-notif-$ep.mp4" "$tmp/$ep.mp4"
cd "$tmp"
ls -1 *.mp4 | sort -r | tail -n +21 | xargs -r rm -f
git checkout -q --orphan nouvelle
git add -A
git -c user.name="La Notif" -c user.email="la-notif@users.noreply.github.com" commit -qm "vidéo $ep"
git push -q -f origin nouvelle:media >&2
echo "https://raw.githubusercontent.com/$repo/media/$ep.mp4"
