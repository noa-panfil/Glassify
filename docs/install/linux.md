# <img src="../icons/linux.svg" width="28" alt=""> Glassify on Linux

[← Back to the README](../../README.md) · [Français](linux.fr.md)

**Status:** installation tested on a blank Ubuntu machine with the .deb version. The display has not been checked on a real PC with a Spotify account yet: [a screenshot](https://github.com/noa-panfil/Glassify/issues) would help a lot.

## Which Spotify do you have?

| Version | Works? |
| --- | --- |
| .deb (Debian, Ubuntu, Mint) | Yes, tested |
| Flatpak | Supported, not tested |
| spotify-launcher (Arch) | Supported, not tested |
| Snap | No: Snap apps cannot be modified. Remove it with `snap remove spotify`, then install [the .deb version](https://www.spotify.com/download/linux/). |

## Installing

1. Install Spotify, log in and wait a minute.
2. Open a terminal, paste this command and press Enter. Do **not** use `sudo`.

```sh
curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
```

It installs [Spicetify](https://spicetify.app) if you don't have it, then Glassify, and restarts Spotify. It needs a 64-bit Intel or AMD PC, with `curl` and `tar`.

## Good to know

- Your password may be asked: Spicetify has to write in Spotify's folder, so the script makes that folder writable.
- The window keeps the buttons of your desktop: Glassify adds none.
- Click the glass logo in the top-left corner to change the theme, the colors or the size of the logo.

## If it doesn't work

| Message or problem | What to do |
| --- | --- |
| "Spotify was not found" | Tell Spicetify where it is: `spicetify config spotify_path /path/to/spotify`, then run the command again. |
| "Open Spotify, log in, wait a minute" | Spotify has not created its settings yet. Do what the message says, then run the command again. |
| `spicetify: command not found` | Open a new terminal. |
| Something else | [Open an issue](https://github.com/noa-panfil/Glassify/issues) with your distribution, your Spotify version and a screenshot. |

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
