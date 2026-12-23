# Installe Glassify dans Spicetify. A lancer dans un PowerShell SANS droits administrateur.
#   .\install.ps1              copie, active et applique le theme (Spotify redemarre)
#   .\install.ps1 -CopyOnly    copie seulement les fichiers
#   iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
#                              pareil, sans telecharger le projet
param([switch]$CopyOnly)

# Dans un bloc : lance par iex, le script ne laisse rien dans la session PowerShell
& {
    param([bool]$CopyOnly, [string]$Root)
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $url = 'https://raw.githubusercontent.com/noa-panfil/Glassify/main/dist/Glassify'
    $files = 'user.css', 'theme.js', 'color.ini', 'THIRD_PARTY_LICENSES.txt'

    function Invoke-Spicetify {
        & spicetify @args
        if ($LASTEXITCODE -ne 0) { throw "Echec de : spicetify $args" }
    }

    if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
        throw 'Spicetify est introuvable. Installation : https://spicetify.app/docs/getting-started'
    }

    $target = Join-Path (Invoke-Spicetify path userdata | Select-Object -Last 1) 'Themes\Glassify'
    $download = $null
    try {
        if ($Root -and (Test-Path -LiteralPath (Join-Path $Root 'dist\Glassify'))) {
            $source = Join-Path $Root 'dist\Glassify'
        } else {
            # Tout est telecharge avant la copie : une coupure ne laisse pas un theme a moitie installe
            $source = $download = Join-Path ([IO.Path]::GetTempPath()) "glassify-$([guid]::NewGuid())"
            New-Item -ItemType Directory -Path $download | Out-Null
            foreach ($file in $files) { Invoke-WebRequest -UseBasicParsing -Uri "$url/$file" -OutFile (Join-Path $download $file) }
        }
        New-Item -ItemType Directory -Force -Path $target | Out-Null
        foreach ($file in $files) { Copy-Item -LiteralPath (Join-Path $source $file) -Destination $target -Force }
    } finally {
        if ($download) { Remove-Item -LiteralPath $download -Recurse -Force -ErrorAction SilentlyContinue }
    }
    Write-Host "Theme copie dans $target"

    if (-not $CopyOnly) {
        Invoke-Spicetify config current_theme Glassify color_scheme Glassify inject_css 1 replace_colors 1 inject_theme_js 1
        # Premiere utilisation de Spicetify : il lui faut d'abord une sauvegarde de Spotify
        $config = Invoke-Spicetify -c | Select-Object -Last 1
        if (Select-String -LiteralPath $config -Pattern '^\s*version\s*=\s*\S' -Quiet) { Invoke-Spicetify apply } else { Invoke-Spicetify backup apply }
    }
} $CopyOnly.IsPresent $PSScriptRoot
