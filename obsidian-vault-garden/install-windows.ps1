# Installs Vault Garden into an Obsidian vault.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$vault = Read-Host "Paste the full path of your Obsidian vault folder"
$vault = $vault.Trim('"', ' ')
$obs = Join-Path $vault ".obsidian"
if (-not (Test-Path $obs)) { Write-Host "No .obsidian folder in $vault. Open that folder as a vault in Obsidian first, then run this again." -ForegroundColor Red; Read-Host "Press Enter to close"; exit 1 }
$plug = Join-Path $obs "plugins\vault-garden"; $snip = Join-Path $obs "snippets"
New-Item -ItemType Directory -Force -Path $plug, $snip | Out-Null
Copy-Item (Join-Path $here "plugins\vault-garden\*") $plug -Force
Copy-Item (Join-Path $here "snippets\vault-garden-aurora.css") $snip -Force
Write-Host "Installed. In Obsidian: Settings > Community plugins > turn on Vault Garden, and Settings > Appearance > CSS snippets > turn on vault-garden-aurora." -ForegroundColor Green
Read-Host "Press Enter to close"
