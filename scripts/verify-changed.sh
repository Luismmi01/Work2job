#!/usr/bin/env bash
# Verifica solo lo que cambió: typecheck filtrado a archivos TS/TSX modificados.
# Uso: scripts/verify-changed.sh [base-git]   (base por defecto: HEAD)
set -uo pipefail

base="${1:-HEAD}"
cd "$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "No es un repo git."; exit 1; }

mapfile -t files < <(
  {
    git diff --name-only --diff-filter=ACMR "$base" -- '*.ts' '*.tsx' 2>/dev/null
    git ls-files --others --exclude-standard -- '*.ts' '*.tsx' 2>/dev/null
  } | sort -u
)

if [ "${#files[@]}" -eq 0 ]; then
  echo "verify-changed: sin cambios TS/TSX respecto a '$base'. Nada que verificar."
  exit 0
fi

echo "verify-changed: ${#files[@]} archivo(s) TS/TSX cambiados:"
printf '  %s\n' "${files[@]}"

out="$(mktemp)"
pat="$(mktemp)"
trap 'rm -f "$out" "$pat"' EXIT

for f in "${files[@]}"; do printf '%s(\n' "$f" >>"$pat"; done

echo "→ typecheck (filtrado a tus archivos)..."
npx tsc --noEmit --pretty false >"$out" 2>&1
status=$?

grep -F -f "$pat" "$out" || true
relevant=$(grep -F -c -f "$pat" "$out" 2>/dev/null || echo 0)
total=$(wc -l <"$out" | tr -d ' ')

if [ "$status" -eq 0 ]; then
  echo "✓ typecheck OK."
  exit 0
fi

if [ "$relevant" -gt 0 ]; then
  echo "✗ typecheck: $relevant error(es) en tus archivos (de $total en total)."
  exit 1
fi

echo "⚠ typecheck global falla ($total error(es)), pero ninguno en tus archivos (deuda previa)."
exit 0
