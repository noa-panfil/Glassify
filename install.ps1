# Installe, met a jour ou repare Glassify sous Windows. A lancer dans un PowerShell SANS droits administrateur.
#   iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
#   .\install.ps1              pareil, avec les fichiers de ce dossier
#   .\install.ps1 -CopyOnly    copie seulement les fichiers du theme
#   .\install.ps1 -Check       dit ce qui serait fait, sans rien changer
# Spicetify est installe depuis ses versions officielles s'il manque. Mac et Linux : install.sh
param([switch]$CopyOnly, [switch]$Check)

# Dans un bloc : lance par iex, le script ne laisse rien dans la session PowerShell
& {
    param([bool]$CopyOnly, [bool]$Check, [string]$Root)
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $url = 'https://raw.githubusercontent.com/noa-panfil/Glassify/main/dist/Glassify'
    $api = 'https://api.github.com/repos/spicetify/cli/releases/latest'
    $files = 'user.css', 'theme.js', 'color.ini', 'THIRD_PARTY_LICENSES.txt'

    function Invoke-Spicetify {
        & $spicetify @args
        if ($LASTEXITCODE -eq 0) { return }
        $me = New-Object Security.Principal.WindowsPrincipal ([Security.Principal.WindowsIdentity]::GetCurrent())
        if ($me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Spicetify refuses to run as administrator. Open a normal PowerShell window (not "Run as administrator"), then run this command again.' }
        throw "Failed: spicetify $args"
    }
    function Get-SettingValue($File, $Pattern) {
        if (-not $File -or -not (Test-Path -LiteralPath $File)) { return $null }
        $found = Select-String -LiteralPath $File -Pattern $Pattern | Select-Object -First 1
        if ($found) { return $found.Matches[0].Groups[1].Value.Trim() }
    }
    function New-TempFolder {
        $folder = Join-Path ([IO.Path]::GetTempPath()) "glassify-$([guid]::NewGuid())"
        New-Item -ItemType Directory -Path $folder | Out-Null
        $folder
    }
    # Meme dossier que l'installateur officiel, sans ses questions. Le fichier est compare a l'empreinte publiee par GitHub.
    function Install-Spicetify($Folder) {
        $arch = switch ($env:PROCESSOR_ARCHITECTURE) { 'ARM64' { 'arm64' } 'x86' { 'x32' } default { 'x64' } }
        $release = Invoke-RestMethod -UseBasicParsing -Uri $api
        $asset = $release.assets | Where-Object { $_.name -like "spicetify-*-windows-$arch.zip" } | Select-Object -First 1
        if (-not $asset) { throw 'No Spicetify release found for this PC.' }
        Write-Host "Installing Spicetify $($release.tag_name)..."
        $temp = New-TempFolder
        try {
            $zip = Join-Path $temp 'spicetify.zip'
            Invoke-WebRequest -UseBasicParsing -Uri $asset.browser_download_url -OutFile $zip
            # .NET plutot que Get-FileHash et Expand-Archive, introuvables quand PowerShell 5 est lance depuis PowerShell 7
            $sha = [Security.Cryptography.SHA256]::Create()
            $sum = [BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($zip))) -replace '-', ''
            if ("sha256:$sum" -ne $asset.digest) { throw 'The Spicetify download is damaged. Nothing was installed: please try again.' }
            Add-Type -AssemblyName System.IO.Compression.FileSystem
            [IO.Compression.ZipFile]::ExtractToDirectory($zip, (Join-Path $temp 'files'))
            New-Item -ItemType Directory -Force -Path $Folder | Out-Null
            Copy-Item -Path (Join-Path $temp 'files\*') -Destination $Folder -Recurse -Force
        } finally { Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue }
        $path = [Environment]::GetEnvironmentVariable('PATH', 'User')
        if (($path -split ';') -notcontains $Folder) { [Environment]::SetEnvironmentVariable('PATH', "$path;$Folder".TrimStart(';'), 'User') }
        if (($env:PATH -split ';') -notcontains $Folder) { $env:PATH = "$env:PATH;$Folder" }
    }

    # 1. Spicetify
    $folder = Join-Path $env:LOCALAPPDATA 'spicetify'
    $command = Get-Command spicetify -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    $spicetify = if ($command) { $command.Source } else { Join-Path $folder 'spicetify.exe' }
    $new = -not (Test-Path -LiteralPath $spicetify)
    if ($new) {
        if (-not $CopyOnly -and -not (Test-Path -LiteralPath (Join-Path $env:APPDATA 'Spotify\Spotify.exe'))) {
            throw 'Spotify was not found. Install it from https://www.spotify.com/download/windows (the Microsoft Store version does not work), log in, wait a minute, then run this command again.'
        }
        if ($Check) { Write-Host 'Spicetify is missing: it would be installed, then Glassify.'; return }
        Install-Spicetify $folder
    }

    # 2. Spotify. Une mise a jour remplace les fichiers modifies par Spicetify : version differente de la sauvegarde,
    #    ou interface de nouveau compressee (xpui.spa).
    if (-not $CopyOnly) {
        Invoke-Spicetify config | Out-Null   # cree la configuration au premier lancement ; -c n'en donne que le chemin
        $config = Invoke-Spicetify -c | Select-Object -Last 1
        $spotify = Get-SettingValue $config '^\s*spotify_path\s*=\s*(.+)$'
        $prefs = Get-SettingValue $config '^\s*prefs_path\s*=\s*(.+)$'
        $saved = Get-SettingValue $config '^\s*version\s*=\s*(\S.*)$'
        # Vides si Spicetify a ete lance avant l'installation de Spotify : il ne les cherche qu'une fois
        $usual = Join-Path $env:APPDATA 'Spotify'
        if (-not $spotify -and (Test-Path -LiteralPath (Join-Path $usual 'Spotify.exe'))) { $spotify = $usual; if (-not $Check) { Invoke-Spicetify config spotify_path $spotify } }
        if (-not $prefs -and (Test-Path -LiteralPath (Join-Path $usual 'prefs'))) { $prefs = Join-Path $usual 'prefs'; if (-not $Check) { Invoke-Spicetify config prefs_path $prefs } }
        if (-not $spotify -or -not (Test-Path -LiteralPath $spotify)) { throw 'Spotify was not found. Install it from https://www.spotify.com/download/windows (the Microsoft Store version does not work), then run this command again.' }
        if (-not $prefs -or -not (Test-Path -LiteralPath $prefs)) { throw 'Open Spotify, log in, wait a minute, then run this command again.' }
        $current = Get-SettingValue $prefs '^app\.last-launched-version="(.+)"'
        $changed = (Test-Path -LiteralPath (Join-Path $spotify 'Apps\xpui.spa')) -or ($saved -and $current -and $current -ne $saved)
        Write-Host "Spotify $current, Spicetify backup: $(if ($saved) { $saved } else { 'none' })"
        if ($Check) { Write-Host $(if ($changed) { 'Spotify has changed: the backup would be redone, then Glassify applied.' } else { 'Spotify has not changed: Glassify would be applied.' }); return }
        # Une nouvelle version de Spotify demande souvent une nouvelle version de Spicetify
        if ($changed -and -not $new) {
            & $spicetify update
            if ($LASTEXITCODE -ne 0) { Write-Warning 'Spicetify could not be updated. Continuing with the installed version.' }
        }
    }

    # 3. Les fichiers du theme
    $target = Join-Path (Invoke-Spicetify path userdata | Select-Object -Last 1) 'Themes\Glassify'
    $download = $null
    try {
        if ($Root -and (Test-Path -LiteralPath (Join-Path $Root 'dist\Glassify'))) {
            $source = Join-Path $Root 'dist\Glassify'
        } else {
            # Tout est telecharge avant la copie : une coupure ne laisse pas un theme a moitie installe
            $source = $download = New-TempFolder
            foreach ($file in $files) { Invoke-WebRequest -UseBasicParsing -Uri "$url/$file" -OutFile (Join-Path $download $file) }
        }
        New-Item -ItemType Directory -Force -Path $target | Out-Null
        foreach ($file in $files) { Copy-Item -LiteralPath (Join-Path $source $file) -Destination $target -Force }
    } finally {
        if ($download) { Remove-Item -LiteralPath $download -Recurse -Force -ErrorAction SilentlyContinue }
    }
    Write-Host "Theme copied to $target"
    if ($CopyOnly) { return }

    # 4. L'application du theme
    Invoke-Spicetify config current_theme Glassify color_scheme Glassify inject_css 1 replace_colors 1 inject_theme_js 1
    if ($changed) {
        # L'ancienne sauvegarde correspond a l'ancien Spotify : la restaurer abimerait le nouveau
        if ($saved) { Invoke-Spicetify clear }
        Invoke-Spicetify backup apply
    } else {
        Invoke-Spicetify apply
    }
    Write-Host 'Glassify is installed. To go back to the original Spotify: spicetify restore'
} $CopyOnly.IsPresent $Check.IsPresent $PSScriptRoot
