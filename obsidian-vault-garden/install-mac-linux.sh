#!/usr/bin/env bash
# Installs Vault Garden into an Obsidian vault: bash install-mac-linux.sh "/path/to/vault"
set -e
here="$(cd "$(dirname "$0")" && pwd)"; vault="${1:-}"
[ -z "$vault" ] && read -r -p "Path of your Obsidian vault folder: " vault
[ -d "$vault/.obsidian" ] || { echo "No .obsidian folder in $vault. Open it as a vault in Obsidian first."; exit 1; }
mkdir -p "$vault/.obsidian/plugins/vault-garden" "$vault/.obsidian/snippets"
cp "$here/plugins/vault-garden/"* "$vault/.obsidian/plugins/vault-garden/"
cp "$here/snippets/vault-garden-aurora.css" "$vault/.obsidian/snippets/"
echo "Installed. In Obsidian: Settings > Community plugins > turn on Vault Garden; Settings > Appearance > CSS snippets > turn on vault-garden-aurora."
