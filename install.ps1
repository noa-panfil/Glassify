# Installe Glassify dans Spicetify. A lancer dans un PowerShell SANS droits administrateur.
#   .\install.ps1              copie, active et applique le theme (Spotify redemarre)
#   .\install.ps1 -CopyOnly    copie seulement les fichiers
param([switch]$CopyOnly)
$ErrorActionPreference = 'Stop'

function Invoke-Spicetify {
    & spicetify @args
    if ($LASTEXITCODE -ne 0) { throw "Echec de : spicetify $args" }
}

if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
    throw 'Spicetify est introuvable. Installation : https://spicetify.app/docs/getting-started'
}

$source = Join-Path $PSScriptRoot 'dist\Glassify'
$target = Join-Path (Invoke-Spicetify path userdata | Select-Object -Last 1) 'Themes\Glassify'
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Path (Join-Path $source '*') -Destination $target -Force
Write-Host "Theme copie dans $target"

if (-not $CopyOnly) {
    Invoke-Spicetify config current_theme Glassify color_scheme Glassify inject_css 1 replace_colors 1 inject_theme_js 1
    Invoke-Spicetify apply
}
