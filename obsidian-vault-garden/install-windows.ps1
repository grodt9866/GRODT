# Installs Aurora Vault into an Obsidian vault.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$vault = Read-Host "Paste the full path of your Obsidian vault folder"
$vault = $vault.Trim('"', ' ')
$obs = Join-Path $vault ".obsidian"
if (-not (Test-Path $obs)) { Write-Host "No .obsidian folder in $vault. Open that folder as a vault in Obsidian first, then run this again." -ForegroundColor Red; Read-Host "Press Enter to close"; exit 1 }
$plug = Join-Path $obs "plugins\aurora-vault"; $snip = Join-Path $obs "snippets"
New-Item -ItemType Directory -Force -Path $plug, $snip | Out-Null
Copy-Item (Join-Path $here "plugins\aurora-vault\*") $plug -Force
Copy-Item (Join-Path $here "snippets\aurora-vault.css") $snip -Force
Write-Host "Installed. In Obsidian: Settings > Community plugins > turn on Aurora Vault, and Settings > Appearance > CSS snippets > turn on aurora-vault." -ForegroundColor Green
Read-Host "Press Enter to close"
