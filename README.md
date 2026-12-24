# Glassify: a liquid glass theme for Spotify

**English** · [Français](README.fr.md)

Glassify is a free, open-source [Spicetify](https://spicetify.app) theme that gives the official Spotify desktop app a glassmorphism look: frosted-glass panels, blurred backgrounds and colors taken from the cover of the current track. It installs with one command on Windows, macOS and Linux.

Glassify only changes how Spotify looks: playback, your account and all features remain Spotify's own.

<p align="center">
  <a href="docs/install/windows.md"><img src="docs/icons/windows.svg" width="36" alt="Windows guide"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="docs/install/macos.md"><img src="docs/icons/macos.svg" width="36" alt="macOS guide"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="docs/install/linux.md"><img src="docs/icons/linux.svg" width="36" alt="Linux guide"></a>
</p>

![Artist page with the violet theme](docs/artiste.webp)

The names, covers and lyrics in these images are made up.

| Settings panel, midnight theme | Light theme | Large lyrics |
| --- | --- | --- |
| ![Glassify settings panel](docs/reglages.webp) | ![Artist page with the light theme](docs/clair.webp) | ![Lyrics next to the cover, with sample text](docs/paroles.webp) |

## Installation

Install [Spotify](https://www.spotify.com/download), log in and wait a minute. Then run the command for your system: it installs [Spicetify](https://spicetify.app) if you don't have it, then the theme, and restarts Spotify.

### <img src="docs/icons/windows.svg" width="20" alt=""> Windows

In a normal PowerShell window, not "as administrator":

```powershell
iwr -useb https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.ps1 | iex
```

[Windows guide](docs/install/windows.md): steps, Microsoft Store version, troubleshooting.

### <img src="docs/icons/macos.svg" width="20" alt=""> macOS

In Terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

[macOS guide](docs/install/macos.md): steps, macOS permission, troubleshooting.

### <img src="docs/icons/linux.svg" width="20" alt=""> Linux

In a terminal, without `sudo`:

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

[Linux guide](docs/install/linux.md): .deb, Flatpak, Arch, Snap, troubleshooting.

### Updating, repairing, uninstalling

Run the same command again to update Glassify, or to bring it back after a Spotify update. To go back to the original Spotify, run `spicetify restore`.

### Compatibility

| | System | Installation | Display |
| --- | --- | --- | --- |
| <img src="docs/icons/windows.svg" width="16" alt=""> | Windows 11 | ✅ Tested | ✅ Tested |
| <img src="docs/icons/windows.svg" width="16" alt=""> | Windows 10 | Should work, not tested | Not checked yet |
| <img src="docs/icons/macos.svg" width="16" alt=""> | macOS | ✅ Tested on a blank machine | Not checked on a real Mac yet |
| <img src="docs/icons/linux.svg" width="16" alt=""> | Linux (.deb) | ✅ Tested on a blank machine | Not checked on a real PC yet |
| <img src="docs/icons/linux.svg" width="16" alt=""> | Linux (Flatpak, Arch) | Supported, not tested | Not checked yet |
| | Microsoft Store, Snap | ❌ Cannot be modified | |

Developed with Spotify 1.3.14 and Spicetify 2.46.7. If something looks wrong, [open an issue](https://github.com/noa-panfil/Glassify/issues) with your system, your Spotify version and a screenshot.

## What changes

- **Living background**: the blurred cover of the current track colors the whole window and glides to the next one when the track changes.
- **Four themes**: violet, midnight, black and light.
- **Settings panel** inside Spotify: theme, color, blur, opacity, corner radius, logo size and animation speed.
- **Large lyrics**: the current line is sharp, the others blur out, with the cover beside them.
- **Full screen**: a large cover, and controls that fade when the mouse stops moving.
- **Mini player** that matches the theme.
- **Glass panels**: sidebar, search, player and right panel.
- **Sidebar**: home, search, library, liked songs, recents and local files one click away.
- **Full-width player** with a consistent icon set.
- **Right panel on demand**: it opens over the page and no longer pops up on its own during playback.
- **Lighter profile menu**, without the news feed.
- **Redesigned pages**: home, artist, album, playlist, library, search and lyrics.

The added interface is in English or French, depending on Spotify's language.

## Settings

Click the glass logo in the top-left corner of Spotify, or the sliders button near "Settings" in the sidebar. On macOS, that corner holds the window buttons: there is no logo, only the sliders button. Your choices are kept between sessions.

To change the default values, edit [`src/styles/settings.css`](src/styles/settings.css) and, for colors, [`src/styles/themes.css`](src/styles/themes.css). Then run `npm run build` and the installer from the project folder: `install.ps1` or `sh install.sh`.

## Development

```powershell
npm run build
npm test
```

`src/` holds the styles, scripts and icons; `dist/` holds the built theme, committed so that nobody needs Node.js to install it. The code comments and the [detailed development notes](README.fr.md) are in French. Issues and pull requests are welcome in English or French.

## Known limits

- The glass is a blur: it does not bend the image like a real lens.
- Spotify's "…" menu in the top-left corner is hidden.
- In lyrics and full screen, the cards Spotify places further down are hidden. They remain in the "Now Playing" panel.
- Notifications and friend activity appear when you hover over the top-right corner.

## Credits and license

The design reproduces that of [rustify](https://github.com/Davidonchik/rustify), adapted here to the official client. The icons come from [rust-glass](https://github.com/MasterKPG/rust-glass). `rustify` is under the MIT license, and `rust-glass` is available under MIT or Apache 2.0: Glassify uses both under MIT, reproduced in [`licenses/`](licenses).

The system icons come from [Simple Icons](https://simpleicons.org) (CC0), except the Windows one.

Glassify is released under the [MIT license](LICENSE). This project is not affiliated with or endorsed by Spotify AB.

Spotify and its logo are trademarks of Spotify AB. Windows, macOS and Linux and their logos belong to their respective owners. Glassify contains no copy of the logo: the theme displays the one already present in the app. The MIT license does not cover these trademarks.
