# Remet Glassify en place et a jour, en une commande. A lancer dans un PowerShell SANS droits administrateur.
#   .\update.ps1             tout mettre a jour (Spotify redemarre)
#   .\update.ps1 -NoPull     sans recuperer la derniere version de Glassify
#   .\update.ps1 -Check      dire ce qui serait fait, sans rien changer
param([switch]$NoPull, [switch]$Check)
$ErrorActionPreference = 'Stop'

function Invoke-Spicetify {
    & spicetify @args
    if ($LASTEXITCODE -ne 0) { throw "Echec de : spicetify $args" }
}
function Get-SettingValue($File, $Pattern) {
    if (-not (Test-Path -LiteralPath $File)) { return $null }
    $found = Select-String -LiteralPath $File -Pattern $Pattern | Select-Object -First 1
    if ($found) { return $found.Matches[0].Groups[1].Value.Trim() }
}

if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
    throw 'Spicetify est introuvable. Installation : https://spicetify.app/docs/getting-started'
}

# Une mise a jour de Spotify remplace les fichiers modifies par Spicetify.
# Les deux signes : une version differente de la sauvegarde, ou une interface de nouveau compressee (xpui.spa).
$config = Invoke-Spicetify -c | Select-Object -Last 1
$spotify = Get-SettingValue $config '^\s*spotify_path\s*=\s*(.+)$'
$prefs = Get-SettingValue $config '^\s*prefs_path\s*=\s*(.+)$'
$saved = Get-SettingValue $config '^\s*version\s*=\s*(.+)$'
$current = if ($prefs) { Get-SettingValue $prefs '^app\.last-launched-version="(.+)"' }
if (-not $spotify -or -not (Test-Path -LiteralPath $spotify)) { throw "Spotify est introuvable (spotify_path dans $config)." }
$unpatched = Test-Path -LiteralPath (Join-Path $spotify 'Apps\xpui.spa')
$updated = $unpatched -or -not $saved -or ($current -and $current -ne $saved)

Write-Host "Spotify    : $current"
Write-Host "Sauvegarde : $(if ($saved) { $saved } else { 'aucune' })"
Write-Host $(if ($updated) { 'Spotify a change : la sauvegarde sera refaite.' } else { 'Spotify n''a pas change.' })
if ($Check) { return }

# 1. Glassify, seulement si le dossier est un depot sans modification en cours
if (-not $NoPull -and (Test-Path -LiteralPath (Join-Path $PSScriptRoot '.git')) -and (Get-Command git -ErrorAction SilentlyContinue)) {
    if (& git -C $PSScriptRoot status --porcelain) {
        Write-Warning 'Des fichiers du projet sont modifies : la version locale est gardee.'
    } else {
        & git -C $PSScriptRoot pull --ff-only
        if ($LASTEXITCODE -ne 0) { Write-Warning 'Recuperation impossible : la version locale est gardee.' }
    }
}

# 2. Spicetify, car une nouvelle version de Spotify en demande souvent une nouvelle
if ($updated) {
    & spicetify update
    if ($LASTEXITCODE -ne 0) { Write-Warning 'Spicetify n''a pas pu se mettre a jour. On continue avec la version installee.' }
}

# 3. Le theme
& (Join-Path $PSScriptRoot 'install.ps1') -CopyOnly
Invoke-Spicetify config current_theme Glassify color_scheme Glassify inject_css 1 replace_colors 1 inject_theme_js 1
if ($updated) {
    # L'ancienne sauvegarde correspond a l'ancien Spotify : la restaurer abimerait le nouveau
    if ($saved) { Invoke-Spicetify clear }
    Invoke-Spicetify backup apply
} else {
    Invoke-Spicetify apply
}
Write-Host 'Glassify est en place.'
