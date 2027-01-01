#!/usr/bin/env bash
# Copy browser assets only from the integrity-checked npm installation.
set -euo pipefail
cd "$(dirname "$0")/.."
src=node_modules/pyodide
dest=site/vendor/pyodide
version=$(node -p 'require("./node_modules/pyodide/package.json").version')
[[ "$version" == "$(node -p 'require("./package-lock.json").packages["node_modules/pyodide"].version')" ]] || exit 1
mkdir -p "$dest"
for f in pyodide.mjs pyodide.asm.mjs pyodide.asm.wasm python_stdlib.zip pyodide-lock.json; do
  cp "$src/$f" "$dest/$f"
done
echo "$version" > "$dest/VERSION"
echo "Pyodide $version copied from the locked package"
