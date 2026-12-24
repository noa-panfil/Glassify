# <img src="../icons/windows.svg" width="28" alt=""> Glassify on Windows

[← Back to the README](../../README.md) · [Français](windows.fr.md)

**Status:** installation and display tested on Windows 11. Windows 10 should work but has not been tested.

## Installing

1. Install Spotify [from its website](https://www.spotify.com/download), log in and wait a minute.
2. Open PowerShell: press the Windows key, type `powershell`, press Enter. Do **not** choose "Run as administrator".
3. Paste this command and press Enter:

```powershell
iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
```

It installs [Spicetify](https://spicetify.app) if you don't have it, then Glassify, and restarts Spotify.

## Good to know

- Glassify replaces the usual window buttons with three colored dots in the top-right corner: minimize, maximize, close.
- Click the glass logo in the top-left corner to change the theme, the colors or the size of the logo.

## If it doesn't work

| Message or problem | What to do |
| --- | --- |
| "Spotify was not found" | You may have the Microsoft Store version, which cannot be modified. Uninstall it, then install Spotify [from its website](https://www.spotify.com/download). |
| "Open Spotify, log in, wait a minute" | Spotify has not created its settings yet. Do what the message says, then run the command again. |
| "Spicetify refuses to run as administrator" | Close the window and open a normal PowerShell. |
| `spicetify` is not recognized | Open a new PowerShell window. |
| Something else | [Open an issue](https://github.com/noa-panfil/Glassify/issues) with your Spotify version and a screenshot. |

## Updating or repairing

Run the installation command again. It fetches the latest version of Glassify and, if Spotify has been updated, puts the theme back in place.

## Uninstalling

To go back to the original Spotify:

```powershell
spicetify restore
```

To also remove Spicetify, its settings and all its themes:

```powershell
Remove-Item -Recurse -Force "$env:APPDATA\spicetify", "$env:LOCALAPPDATA\spicetify"
```
