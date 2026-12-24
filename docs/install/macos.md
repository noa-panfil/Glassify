# <img src="../icons/macos.svg" width="28" alt=""> Glassify on macOS

[← Back to the README](../../README.md) · [Français](macos.fr.md)

**Status:** installation tested on a blank Mac. The display has not been checked on a real Mac with a Spotify account yet: [a screenshot](https://github.com/noa-panfil/Glassify/issues) would help a lot.

## Installing

1. Install Spotify [from its website](https://www.spotify.com/download), log in and wait a minute.
2. Open Terminal: press Cmd + Space, type `terminal`, press Enter.
3. Paste this command and press Enter:

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

It installs [Spicetify](https://spicetify.app) if you don't have it, then Glassify, and restarts Spotify. It supports both Apple Silicon and Intel Macs.

## Good to know

- The red, yellow and green buttons are those of macOS: Glassify does not change them.
- There is no logo in the top-left corner, since these buttons are there. To change the theme or the colors, use the sliders button at the bottom of the sidebar.

## If it doesn't work

| Message or problem | What to do |
| --- | --- |
| "macOS blocks changes to Spotify" | Allow Terminal in *System Settings > Privacy & Security > App Management*, then run the command again. |
| "Spotify was not found" | Move Spotify to the Applications folder, open it once, then run the command again. |
| "Open Spotify, log in, wait a minute" | Spotify has not created its settings yet. Do what the message says, then run the command again. |
| `command not found: spicetify` | Open a new Terminal window. |
| Something else | [Open an issue](https://github.com/noa-panfil/Glassify/issues) with your macOS version, your Spotify version and a screenshot. |

## Updating or repairing

Run the installation command again. It fetches the latest version of Glassify and, if Spotify has been updated, puts the theme back in place.

## Uninstalling

To go back to the original Spotify:

```sh
spicetify restore
```

To also remove Spicetify, its settings and all its themes:

```sh
rm -rf ~/.spicetify ~/.config/spicetify ~/.local/state/spicetify
```
