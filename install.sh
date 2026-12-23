#!/bin/sh
# Installe, met à jour ou répare Glassify sous macOS et Linux.
#   curl -fsSL https://raw.githubusercontent.com/noa-panfil/Glassify/main/install.sh | sh
#   sh install.sh          pareil, avec les fichiers de ce dossier
# Spicetify est installé depuis ses versions officielles s'il manque. Windows : install.ps1
set -eu

URL=${GLASSIFY_URL:-https://raw.githubusercontent.com/noa-panfil/Glassify/main/dist/Glassify}
API=${GLASSIFY_API:-https://api.github.com/repos/spicetify/cli/releases/latest}
FILES="user.css theme.js color.ini THIRD_PARTY_LICENSES.txt"

say() { printf '%s\n' "$*"; }
fail() { printf '%s\n' "$*" >&2; exit 1; }

# Tout est dans une fonction : si le téléchargement du script est coupé, rien ne s'exécute
main() {
  [ "$(id -u)" -ne 0 ] || fail "Run this command as your normal user, without sudo."
  command -v curl >/dev/null || fail "curl is required."
  system=$(uname -s)
  case $system in Darwin | Linux) ;; *) fail "This script is for macOS and Linux. On Windows, use install.ps1." ;; esac
  temp=$(mktemp -d)
  trap 'rm -rf "$temp"' EXIT

  # 1. Spicetify
  new=
  if command -v spicetify >/dev/null; then spicetify=$(command -v spicetify)
  else
    spicetify=$HOME/.spicetify/spicetify
    [ -x "$spicetify" ] || { install_spicetify; new=1; }
  fi

  # 2. Spotify
  "$spicetify" config >/dev/null   # crée la configuration au premier lancement ; -c n'en donne que le chemin
  config=$("$spicetify" -c | tail -n 1)
  spotify=$(setting spotify_path)
  if [ -z "$spotify" ]; then
    # Vide si Spicetify a été lancé avant l'installation de Spotify : il ne le cherche qu'une fois
    for folder in /Applications/Spotify.app/Contents/Resources "$HOME/Applications/Spotify.app/Contents/Resources" \
      /opt/spotify /usr/share/spotify "$HOME/.local/share/spotify-launcher/install/usr/share/spotify" \
      /var/lib/flatpak/app/com.spotify.Client/x86_64/stable/active/files/extra/share/spotify \
      "$HOME/.local/share/flatpak/app/com.spotify.Client/x86_64/stable/active/files/extra/share/spotify"; do
      if [ -d "$folder/Apps" ]; then spotify=$folder; "$spicetify" config spotify_path "$spotify"; break; fi
    done
  fi
  if [ -z "$spotify" ] || [ ! -d "$spotify" ]; then
    [ ! -d /snap/spotify ] || fail "The Snap version of Spotify cannot be modified. Install the .deb or Flatpak version, then run this command again."
    fail "Spotify was not found. Install it from https://www.spotify.com/download, log in, wait a minute, then run this command again."
  fi
  prefs=$(setting prefs_path)
  case $spotify in
    *com.spotify.Client*) usual=$HOME/.var/app/com.spotify.Client/config/spotify/prefs; [ ! -f "$usual" ] || [ "$prefs" = "$usual" ] || prefs= ;;
    *) if [ "$system" = Darwin ]; then usual="$HOME/Library/Application Support/Spotify/prefs"; else usual=${XDG_CONFIG_HOME:-$HOME/.config}/spotify/prefs; fi ;;
  esac
  if [ -z "$prefs" ] && [ -f "$usual" ]; then prefs=$usual; "$spicetify" config prefs_path "$prefs"; fi
  [ -n "$prefs" ] && [ -f "$prefs" ] || fail "Open Spotify, log in, wait a minute, then run this command again."
  if ! writable; then
    [ "$system" = Linux ] || fail "macOS blocks changes to Spotify. Allow your terminal in System Settings > Privacy & Security > App Management, then run this command again."
    say "Spicetify needs to write in $spotify. Your password may be asked."
    sudo chmod a+wr "$spotify"
    sudo chmod -R a+wr "$spotify/Apps"
  fi

  # Une mise à jour de Spotify remplace les fichiers modifiés par Spicetify : version différente de la sauvegarde,
  # ou interface de nouveau compressée (xpui.spa)
  saved=$(setting version)
  current=$(sed -n 's/^app\.last-launched-version="\(.*\)"/\1/p' "$prefs" | head -n 1)
  changed=
  if [ -f "$spotify/Apps/xpui.spa" ] || [ -z "$saved" ] || { [ -n "$current" ] && [ "$current" != "$saved" ]; }; then changed=1; fi
  if [ -n "$changed" ] && [ -z "$new" ]; then "$spicetify" update || say "Spicetify could not be updated. Continuing with the installed version."; fi

  # 3. Les fichiers du thème, tous téléchargés avant la copie
  here=$(cd "$(dirname "$0")" 2>/dev/null && pwd || true)
  if [ -f "$here/install.sh" ] && [ -f "$here/dist/Glassify/user.css" ]; then source=$here/dist/Glassify
  else
    source=$temp
    for file in $FILES; do curl -fsSL "$URL/$file" -o "$temp/$file" || fail "Download failed: $file. Nothing was installed."; done
  fi
  target=$("$spicetify" path userdata | tail -n 1)/Themes/Glassify
  mkdir -p "$target"
  for file in $FILES; do cp "$source/$file" "$target/"; done
  say "Theme copied to $target"

  # 4. L'application du thème
  "$spicetify" config current_theme Glassify color_scheme Glassify inject_css 1 replace_colors 1 inject_theme_js 1
  if [ -n "$changed" ]; then
    # L'ancienne sauvegarde correspond à l'ancien Spotify : la restaurer abîmerait le nouveau
    [ -z "$saved" ] || "$spicetify" clear
    "$spicetify" backup apply
  else
    "$spicetify" apply
  fi
  say "Glassify is installed. To go back to the original Spotify: spicetify restore"
  [ -z "$new" ] || say "Open a new terminal to use the spicetify command."
}

setting() { sed -n "s/^[[:space:]]*$1[[:space:]]*=[[:space:]]*//p" "$config" | head -n 1 | sed 's/[[:space:]]*$//'; }

# Un vrai essai d'écriture : macOS peut refuser même quand les droits du fichier semblent bons
writable() {
  for folder in "$spotify" "$spotify/Apps"; do
    ( : > "$folder/.glassify-test" ) 2>/dev/null || return 1
    rm -f "$folder/.glassify-test"
  done
}

# Même dossier que l'installateur officiel, sans ses questions. Le fichier est comparé à l'empreinte publiée par GitHub.
install_spicetify() {
  command -v tar >/dev/null || fail "tar is required."
  case "$system $(uname -m)" in
    "Darwin arm64") kind=darwin-arm64 ;;
    "Darwin x86_64") kind=darwin-amd64 ;;
    "Linux x86_64") kind=linux-amd64 ;;
    "Linux aarch64") kind=linux-arm64 ;;
    *) fail "Spicetify does not support this computer: $system $(uname -m)." ;;
  esac
  curl -fsSL "$API" -o "$temp/release.json" || fail "GitHub cannot be reached. Try again in a few minutes."
  # Une information par ligne, que la réponse soit aérée ou compacte
  tr ',{}' '\n\n\n' < "$temp/release.json" | sed -n -E 's/^[[:space:]]*"(name|digest|browser_download_url)"[[:space:]]*:[[:space:]]*"([^"]*)".*/\1 \2/p' > "$temp/release.txt"
  digest=$(awk -v kind="$kind.tar.gz" '$1 == "name" { ok = index($2, kind) > 0 } $1 == "digest" && ok { print $2; exit }' "$temp/release.txt")
  link=$(awk -v kind="$kind.tar.gz" '$1 == "browser_download_url" && index($2, kind) { print $2; exit }' "$temp/release.txt")
  [ -n "$link" ] || fail "There is no Spicetify release for this computer ($kind)."
  say "Installing Spicetify..."
  curl -fsSL "$link" -o "$temp/spicetify.tar.gz" || fail "The Spicetify download failed. Nothing was installed."
  if command -v sha256sum >/dev/null; then sum=$(sha256sum "$temp/spicetify.tar.gz"); else sum=$(shasum -a 256 "$temp/spicetify.tar.gz"); fi
  [ "sha256:${sum%% *}" = "$digest" ] || fail "The Spicetify download is damaged. Nothing was installed: please try again."
  mkdir -p "$HOME/.spicetify"
  tar -xzf "$temp/spicetify.tar.gz" -C "$HOME/.spicetify"
  chmod +x "$spicetify"
  case ${SHELL:-} in
    *zsh) add_path "${ZDOTDIR:-$HOME}/.zshrc" 'export PATH="$PATH:$HOME/.spicetify"' ;;
    *bash) if [ "$system" = Darwin ]; then add_path "$HOME/.bash_profile" 'export PATH="$PATH:$HOME/.spicetify"'; else add_path "$HOME/.bashrc" 'export PATH="$PATH:$HOME/.spicetify"'; fi ;;
    *fish) mkdir -p "$HOME/.config/fish"; add_path "$HOME/.config/fish/config.fish" 'fish_add_path "$HOME/.spicetify"' ;;
    *) say "Add $HOME/.spicetify to your PATH to use the spicetify command." ;;
  esac
}
add_path() { grep -qs '\.spicetify' "$1" || printf '\n%s\n' "$2" >> "$1"; }

main
