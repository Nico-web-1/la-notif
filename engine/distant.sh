#!/bin/sh
# Calcul des images sur GitHub Actions, son ajouté ici.
#   sh engine/distant.sh <slug> <midi|soir> [machines]     envoie le calcul (après voice.py)
#   sh engine/distant.sh <slug> <midi|soir> --attendre     attend au plus 9 min 30, puis assemble la vidéo
# codes de --attendre : 0 vidéo prête · 3 encore en cours (relancer) · 1 échec du calcul distant
set -e
slug=$1; creneau=$2
cd "$(dirname "$0")/.."
out=out/$slug
repo=$(git remote get-url origin | sed -E 's#\.git$##; s#.*[/:]([^/]+/[^/]+)$#\1#')

if [ "$3" != "--attendre" ]; then
  machines=${3:-36}
  test -f "$out/timeline.json" || { echo "timeline absente : lancer voice.py d'abord" >&2; exit 1; }
  cp "$out/timeline.json" "episodes/$slug/timeline.json"
  printf '{ "episode": "%s", "machines": %s, "creneau": "%s", "lance": "%s" }\n' "$slug" "$machines" "$creneau" "$(date -u +%FT%TZ)" > .github/rendu.json
  git add "episodes/$slug" engine/studio package.json package-lock.json .github/rendu.json
  if git diff --cached | grep -qE 'sk_[0-9a-f]{20,}'; then echo "une clé est dans les fichiers à envoyer : arrêt" >&2; exit 1; fi
  git commit -qm "Rendu distant : $slug"
  branche=$(git rev-parse --abbrev-ref HEAD)
  # si la branche a avancé entre-temps, notre demande de calcul (rendu.json) l'emporte
  git push -q origin "$branche" 2>/dev/null || { git pull -q --rebase -X theirs origin "$branche" && git push -q origin "$branche"; }
  git rev-parse HEAD > "$out/rendu.sha"
  echo "calcul envoyé ($machines machines). Suivre avec : sh engine/distant.sh $slug $creneau --attendre"
  exit 0
fi

sha=$(cat "$out/rendu.sha")
for i in $(seq 1 19); do
  if git fetch -q origin "resultat-$creneau" 2>/dev/null && [ "$(git log -1 --format=%s FETCH_HEAD)" = "Rendu $slug $sha" ]; then
    git show FETCH_HEAD:resultat/images.mp4 > "$out/images.mp4"
    ffmpeg -y -loglevel error -i "$out/images.mp4" -i "$out/audio.wav" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$out/la-notif-$slug.mp4"
    echo "vidéo prête : $out/la-notif-$slug.mp4"
    exit 0
  fi
  etat=$(gh api "repos/$repo/actions/runs?head_sha=$sha" --jq '.workflow_runs[0].conclusion // ""' 2>/dev/null || true)
  case "$etat" in failure|cancelled|timed_out) echo "le calcul distant a échoué ($etat)" >&2; exit 1 ;; esac
  sleep 30
done
echo "calcul encore en cours, relancer --attendre"
exit 3
