// ---- Marqueurs « data-gl » : remplacent les sélecteurs :has(), qui font recalculer toute la page au moindre survol
// Un attribut plutôt qu'une classe : React réécrit les classes, pas les attributs qu'il ne connaît pas.
const CARTE = ".main-card-cardContainer";
const parent = e => e.parentElement;
const lie = (type, zone) => [zone + ` [id*="spotify:${type}:"]`, e => e.closest(zone)];
const raccourci = type => [`.view-homeShortcutsGrid-shortcut a[href*="/${type}/"]`, e => e.closest(".view-homeShortcutsGrid-shortcut")];
const enfantDe = zone => e => { while (e && !e.parentElement?.matches(zone)) e = e.parentElement; return e; };
const MARQUES = [
  ["raccourcis", ".view-homeShortcutsGrid-grid", enfantDe(".main-gridContainer-homepageContent")],
  ["artiste", ...raccourci("artist")], ["album", ...raccourci("album")], ["podcast", ...raccourci("show")], ["podcast", ...raccourci("episode")],
  ["artiste", ...lie("artist", CARTE)], ["artiste", ...lie("user", CARTE)], ["artiste", ...lie("artist", ".main-yourLibraryX-listItem")],
  ["porte-carte", `[data-testid="component-shelf"] div > ${CARTE}`, parent],
  ["prefixe", '[data-testid="component-shelf"] > div:first-child p.gl-prefixe', parent],
  ["fleches", ".search-searchCategory-carouselButton", e => e.closest('[data-testid="component-shelf"]')],
  ["grille-cartes", `.main-shelf-shelfGrid > ${CARTE}, .main-shelf-shelfGrid > * ${CARTE}`, e => e.closest(".main-shelf-shelfGrid")],
  ["liste", '[data-testid="artist-page"] .main-trackList-trackList', enfantDe(".main-gridContainer-gridContainer")],
  ["filtres", '#main-view .contentSpacing > .search-searchCategory-contentArea [data-encore-id="chip"]', e => e.closest(".search-searchCategory-contentArea").parentElement.parentElement],
  ["date", '.main-entityHeader-metaData [data-testid="release-date"]', e => e.closest(".main-entityHeader-metaData")],
  ["badge", '.main-entityHeader-headerText span > [data-encore-id="verifiedBadge"]', parent],
  ["actions", "div > .main-actionBar-ActionBarContainer", parent],
  ["colonne", ".Root__cinema-view .lyrics-lyricsContent-text", e => parent(parent(parent(e)))],
  ["nouveautes", "#main-view section.contentSpacing > div .search-searchCategory-contentArea", e => History.location.pathname === "/content-feed" ? e.closest("section") : null],
  ["jam", '#Desktop_PanelContainer_Id div > div > [data-encore-id="buttonPrimary"]', e => /\bJam\b/.test(e.textContent) ? parent(parent(e)) : null],
  // Vignettes carrées des résultats : le premier lien de la ligne écarte les artistes et les profils, qui restent ronds
  ["vignette", '#searchPage [data-encore-id="listRow"] .x-entityImage-xsmall', e => /\/(artist|user)\//.test(e.closest('[data-encore-id="listRow"]').querySelector("a")?.getAttribute("href")) ? null : e],
  ["aplat", "#main-view .main-actionBarBackground-background", parent],
  ["entete-nu", "#main-view .main-entityHeader-contentWrapper", e => e.querySelector(".main-entityHeader-imageContainer, #gl-portrait") || e.closest('[data-testid="artist-page"]') ? null : e],
  ["episode", '#main-view [data-encore-id="listRow"] > :is([id^="onClickHintepisode-"], [id^="onClickHint"][id*="spotify:episode:"])', e => e.closest('[data-gl~="nouveautes"]') || !e.parentElement.querySelector('[class*="list-row__bottom"]') ? null : parent(e)],
  ["vos-episodes", '.main-yourLibraryX-listItem [id$="spotify:collection:your-episodes"]', e => e.closest(".main-yourLibraryX-listItem").querySelector(".x-entityImage-imageContainer")],
  ["date-concert", "#main-view .main-entityHeader-detailsText time", e => e.closest(".main-entityHeader-detailsText")],
  ["billet", '#main-view a > div > [data-encore-id="buttonPrimary"]', e => e.closest("a")],
  ["affiche", '#main-view :is([data-testid="component-shelf"], [data-testid="concert-recommendations"]) a > div > h3[class*="title"]', e => e.closest("a")],
  ["ouvert", ".Root__right-sidebar > .Root__right-sidebar-expanded", parent],
];

// Icônes qui changent dans un même bouton : on les reconnaît au début de leur tracé.
const DESSINS = [["play", "M3 1.713"], ["play", "m7.05 3.606"], ["pause", "M2.7 1a"], ["pause", "M5.7 3a"], ["volume", "M11.5 13.614"], ["muted", "M13.86 5.47"], ["added", "M0 8a8"], ["added", "M1 12C1"]];
const BOUTONS_ICONES = '[data-testid="control-button-playpause"] svg, .main-playButton-PlayButton > [data-encore-id="buttonPrimary"] svg, .main-trackList-rowImagePlayButton svg, #volume-icon, ' +
  '.main-nowPlayingBar-left [data-testid="now-playing-widget-v2"] > div:last-child button svg, .main-trackList-rowSectionEnd > button:first-child svg';

let marques = new Map();
function marquer() {
  const suivantes = new Map();
  for (const [nom, selecteur, cible] of MARQUES) for (const e of document.querySelectorAll(selecteur)) {
    const c = cible(e);
    if (c) suivantes.set(c, (suivantes.get(c) || new Set()).add(nom));
  }
  for (const svg of document.querySelectorAll(BOUTONS_ICONES)) {
    const traces = [...svg.querySelectorAll("path")].map(p => p.getAttribute("d") || "");
    const nom = DESSINS.find(([, debut]) => traces.some(d => d.startsWith(debut)))?.[0];
    if (nom) suivantes.set(svg, new Set([nom]));
  }
  for (const e of marques.keys()) if (!suivantes.has(e)) e.removeAttribute("data-gl");
  for (const [e, noms] of suivantes) { const v = [...noms].join(" "); if (e.getAttribute("data-gl") !== v) e.setAttribute("data-gl", v); }
  marques = suivantes;
}
menage.push(() => marques.forEach((_, e) => e.removeAttribute("data-gl")));
