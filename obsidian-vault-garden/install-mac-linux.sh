#!/usr/bin/env bash
# Installs Aurora Vault into an Obsidian vault: bash install-mac-linux.sh "/path/to/vault"
set -e
here="$(cd "$(dirname "$0")" && pwd)"; vault="${1:-}"
[ -z "$vault" ] && read -r -p "Path of your Obsidian vault folder: " vault
[ -d "$vault/.obsidian" ] || { echo "No .obsidian folder in $vault. Open it as a vault in Obsidian first."; exit 1; }
mkdir -p "$vault/.obsidian/plugins/aurora-vault" "$vault/.obsidian/snippets"
cp "$here/plugins/aurora-vault/"* "$vault/.obsidian/plugins/aurora-vault/"
cp "$here/snippets/aurora-vault.css" "$vault/.obsidian/snippets/"
echo "Installed. In Obsidian: Settings > Community plugins > turn on Aurora Vault; Settings > Appearance > CSS snippets > turn on aurora-vault."
