# Glassify: a liquid glass theme for Spotify

**English** · [Français](README.fr.md) · [Install](#installation)

Glassify is a free, open-source [Spicetify](https://spicetify.app) theme that gives the official Spotify desktop app a glassmorphism look: frosted-glass panels, blurred backgrounds and colors taken from the cover of the current track. It installs with one command on Windows, macOS and Linux.

Glassify only changes how Spotify looks: playback, your account and all features remain Spotify's own.

<p align="center">
  <a href="docs/install/windows.md"><img src="docs/icons/windows.svg" width="36" alt="Windows guide"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="docs/install/macos.md"><img src="docs/icons/macos.svg" width="36" alt="macOS guide"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="docs/install/linux.md"><img src="docs/icons/linux.svg" width="36" alt="Linux guide"></a>
</p>

![Glassify on Spotify's home page, colored by the album being played](docs/accueil.webp)

## See it in motion

https://github.com/user-attachments/assets/691b107f-bce3-40f5-91c4-d428ff6771f1

47 seconds. The player starts muted: turn the sound on.

## It takes the color of your music

The cover of the current track lights up the whole window. Here are five artists, with the same theme:

<p align="center">
  <img src="docs/artiste-don-toliver.webp" width="49%" alt="Don Toliver's page, violet and red">
  <img src="docs/artiste-drake.webp" width="49%" alt="Drake's page, brown and gold">
</p>
<p align="center">
  <img src="docs/artiste-kendrick-lamar.webp" width="32%" alt="Kendrick Lamar's page, red and grey">
  <img src="docs/artiste-bad-bunny.webp" width="32%" alt="Bad Bunny's page, red, yellow and green">
  <img src="docs/artiste-eminem.webp" width="32%" alt="Eminem's page, deep blue">
</p>

## Four themes

Violet is the one above. The other three are midnight, black and light:

<p align="center">
  <img src="docs/theme-bleu-nuit.webp" width="32%" alt="Midnight theme">
  <img src="docs/theme-noir.webp" width="32%" alt="Black theme">
  <img src="docs/theme-clair.webp" width="32%" alt="Light theme">
</p>

## Settings and lyrics

A settings panel built into Spotify, and large lyrics next to the cover:

<p align="center">
  <img src="docs/reglages.webp" width="49%" alt="Glassify settings panel: theme, color, blur, opacity, corner radius">
  <img src="docs/paroles.webp" width="49%" alt="Large lyrics next to the cover, with a made-up song">
</p>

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

The covers, photos and artist names in the images and the video belong to their owners. They only show what the theme looks like: these artists and their labels are not affiliated with Glassify. The song in the lyrics image is made up, and the music in the video is royalty-free ([Mixkit](https://mixkit.co)), not by the artists shown.
