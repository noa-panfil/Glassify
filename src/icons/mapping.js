// Quelle icône remplace quel SVG de Spotify.
// Lecture/pause, volume et « ajouté » partagent le même bouton : src/scripts/markers.js marque l'icône affichée.
const drawn = (name) => `[data-gl="${name}"]`;

const history = ".main-globalNav-historyButtons > button";
const carousel = '[data-testid="component-shelf"] .search-searchCategory-carouselButton';
const playPause = '[data-testid="control-button-playpause"] svg';
const playButton = '.main-playButton-PlayButton > [data-encore-id="buttonPrimary"] svg';
const rowPlay = ".main-trackList-rowImagePlayButton svg";
const repeat = '[data-testid="control-button-repeat"]';

// Boutons « ajouter aux titres likés » : lecteur, puis lignes de titres.
const likeButtons = [
  '.main-nowPlayingBar-left [data-testid="now-playing-widget-v2"] > div:last-child button',
  ".main-trackList-rowSectionEnd > button:first-child:not(:only-child)",
];

// Menu du profil : Spotify laisse vide l'emplacement d'icône de presque toutes les lignes.
// data-gl-entree est posé par src/scripts/profile-menu.js sur celles qui n'ont pas de lien pour les reconnaître.
const profileRow = '[data-gl-menu="profil"] [role^="menuitem"]';
const profileIcons = [
  ["", "Info"], // ligne inconnue, ajoutée plus tard par Spotify : elle a quand même une icône
  ['[data-gl-entree="essais"]', "Flask"],
  ['[data-gl-entree="accueil"]', "Grid"],
  ['[data-gl-entree="compte"]', "Card"],
  ['[href^="/user/"]', "User"],
  ['[href="/recents"]', "History"],
  ['[href*="support.spotify.com"]', "Help"],
  ['[role="menuitemcheckbox"]', "Lock"],
  ['[href="/preferences"]', "Gear"],
  ['[data-gl-entree="deconnexion"]', "Logout"],
].map(([row, name]) => [`${profileRow}${row} > :first-child`, name]);

// L'ordre compte : à spécificité égale, la dernière règle l'emporte.
const icons = [
  [`${history}:first-of-type svg`, "ChevronLeft"],
  [`${history}:last-of-type svg`, "ChevronRight"],
  [".main-globalNav-searchInputContainer > :first-child svg", "Search"],
  [`${carousel}:first-child svg`, "ChevronLeft"],
  [`${carousel}:last-child svg`, "ChevronRight"],
  [".player-controls__left > button:first-child svg", "Shuffle"],
  [".main-actionBar-shuffleButton svg", "Shuffle"],
  ['[data-testid="control-button-skip-back"] svg', "Backward"],
  ['[data-testid="control-button-skip-forward"] svg', "Forward"],
  [`${repeat} svg`, "Repeat"],
  [`${repeat}[aria-checked="mixed"] svg`, "RepeatOne"],
  [playPause + drawn("play"), "Play"],
  [playPause + drawn("pause"), "Pause"],
  [playButton + drawn("play"), "Play"],
  [playButton + drawn("pause"), "Pause"],
  [rowPlay + drawn("play"), "Play"],
  [rowPlay + drawn("pause"), "Pause"],
  ["#volume-icon", "VolumeLow"],
  ["#volume-icon" + drawn("volume"), "Volume"],
  ["#volume-icon" + drawn("muted"), "VolumeX"],
  ['[data-testid="lyrics-button"] svg', "Mic"],
  ['[data-testid="control-button-queue"] svg', "Queue"],
  ['.main-nowPlayingBar-extraControls > span[role="presentation"] svg', "Devices"],
  ['[data-testid="pip-toggle-button"] svg', "MiniPlayer"],
  ['[data-testid="fullscreen-mode-button"] svg', "Expand"],
  ...likeButtons.map((button) => [`${button} svg`, "Heart"]),
];

module.exports = { icons, profileIcons, likeButtons, liked: drawn("added") };
