# Recupere la derniere version du projet, puis remet Glassify en place. A lancer dans un PowerShell SANS droits administrateur.
#   .\update.ps1             tout mettre a jour (Spotify redemarre)
#   .\update.ps1 -NoPull     sans recuperer la derniere version de Glassify
#   .\update.ps1 -Check      dire ce qui serait fait, sans rien changer
param([switch]$NoPull, [switch]$Check)
$ErrorActionPreference = 'Stop'

# Seulement si le dossier est un depot sans modification en cours
if (-not $NoPull -and -not $Check -and (Test-Path -LiteralPath (Join-Path $PSScriptRoot '.git')) -and (Get-Command git -ErrorAction SilentlyContinue)) {
    if (& git -C $PSScriptRoot status --porcelain) {
        Write-Warning 'Some project files are modified: keeping the local version.'
    } else {
        & git -C $PSScriptRoot pull --ff-only
        if ($LASTEXITCODE -ne 0) { Write-Warning 'Could not fetch the latest version: keeping the local one.' }
    }
}
& (Join-Path $PSScriptRoot 'install.ps1') -Check:$Check
