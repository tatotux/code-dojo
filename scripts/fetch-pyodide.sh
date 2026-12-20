#!/usr/bin/env bash
# Descarga Pyodide desde el registro oficial de npm y copia solo los archivos
# que el sitio necesita a site/vendor/pyodide/. Se corre antes de publicar
# (también sirve como "build command" en Cloudflare Pages).
set -euo pipefail

PYODIDE_VERSION="314.0.8"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/site/vendor/pyodide"

if [[ -f "$DEST/VERSION" && "$(cat "$DEST/VERSION")" == "$PYODIDE_VERSION" ]]; then
  echo "Pyodide $PYODIDE_VERSION ya está en $DEST"
  exit 0
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
( cd "$TMP" && npm pack --silent "pyodide@$PYODIDE_VERSION" >/dev/null && tar -xzf "pyodide-$PYODIDE_VERSION.tgz" )

rm -rf "$DEST"
mkdir -p "$DEST"
for f in pyodide.mjs pyodide.asm.mjs pyodide.asm.wasm python_stdlib.zip pyodide-lock.json; do
  cp "$TMP/package/$f" "$DEST/$f"
done
echo "$PYODIDE_VERSION" > "$DEST/VERSION"
echo "Pyodide $PYODIDE_VERSION copiado a $DEST"
