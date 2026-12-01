#!/usr/bin/env bash
# Genera un mapa compacto del código con coste en líneas.
# Uso: scripts/project-map.sh
set -euo pipefail

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "No es un repo git."; exit 1; }

echo "# Mapa del código ($(date +%F))"
echo "# líneas  archivo"

find src functions \
  -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' -o -name '*.rules' \) \
  -not -path '*/node_modules/*' -not -path '*/.next/*' -print0 2>/dev/null \
  | sort -z \
  | xargs -0 -r wc -l \
  | sed '$d' \
  | awk '{printf "%6d  %s\n", $1, $2}'

total=$(find src functions \
  -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' -o -name '*.rules' \) \
  -not -path '*/node_modules/*' -not -path '*/.next/*' -print0 2>/dev/null \
  | xargs -0 -r cat | wc -l)

echo "---"
echo "total: ${total} líneas"
