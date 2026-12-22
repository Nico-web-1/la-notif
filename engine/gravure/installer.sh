#!/bin/sh
# Prépare le générateur de gravures (une fois par machine, 2 à 4 min : 4,2 Go à télécharger).
# FLUX.2 klein 4B, version OpenVINO 4 bits d'Intel : licence Apache 2.0, usage commercial permis, aucun quota.
# Il faut 8 Go de mémoire et un processeur récent (AMX) : environ 2 min par gravure sur 2 cœurs.
set -e
M=${GRAVURE_MODELE:-$HOME/modele-gravure}
python3 -c "import cv2, scipy, soundfile, PIL, openvino, tokenizers, huggingface_hub" 2>/dev/null || pip install -q --break-system-packages opencv-python-headless scipy soundfile pillow openvino "tokenizers<1" huggingface_hub 2>&1 | grep -v WARN || true
[ -s "$M/transformer/openvino_model.bin" ] || hf download OpenVINO/FLUX.2-klein-4B-int4-ov --local-dir "$M" >/dev/null 2>&1
test -s "$M/transformer/openvino_model.bin" && echo "générateur prêt"
