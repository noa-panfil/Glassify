// Quelle icône remplace quel SVG de Spotify.
// Lecture/pause, volume et « ajouté » partagent le même bouton : on les distingue par le début de leur tracé.
const paths = require("./spotify-paths.json");

const drawn = (names) => `:has(${paths[names].map((d) => `path[d^="${d}"]`).join(", ")})`;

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
  ["#volume-icon" + drawn("volumeHigh"), "Volume"],
  ["#volume-icon" + drawn("muted"), "VolumeX"],
  ['[data-testid="lyrics-button"] svg', "Mic"],
  ['[data-testid="control-button-queue"] svg', "Queue"],
  ['.main-nowPlayingBar-extraControls > span[role="presentation"] svg', "Devices"],
  ['[data-testid="fullscreen-mode-button"] svg', "Expand"],
  ...likeButtons.map((button) => [`${button} svg`, "Heart"]),
];

module.exports = { icons, likeButtons, liked: drawn("added") };
