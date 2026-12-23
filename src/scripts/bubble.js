// ---- Bulle de la barre latérale : une seule case, qui glisse jusqu'au bouton ou à la ligne de la page ouverte
const bulle = creer("div", { id: "gl-bulle" });
panneau.prepend(bulle);
const LIGNE = '[data-encore-id="listRow"]';
const DUREE_BULLE = 420;
const ATTENTE_MAX = 1500;
const PAGE_DE_LISTE = /:(playlist|album|artist|show):/;   // un dossier s'ouvre sur place, les titres likés ont leur bouton
let cible = null, hauteurBulle = null, effacement = 0;
let attendue = null, finAttente = 0;

// Le bouton ou la ligne de la page réellement affichée
function pageOuverte() {
  if (agrandie()) return boutons[2];
  const chemin = History.location.pathname, i = LIENS.findIndex(l => l[3](chemin));
  if (i >= 0) return boutons[i];
  return chemin === "/preferences" ? reglages : $(`.main-yourLibraryX-listItem[aria-selected="true"] ${LIGNE}`);
}
function mesurerCible(e) {
  if (panneau.contains(e) && !copie.contains(e)) return { x: e.offsetLeft, y: e.offsetTop, l: e.offsetWidth, h: e.offsetHeight, visible: true };
  // Ligne de la liste : elle défile, la bulle se cache quand la ligne sort de la zone visible
  const p = panneau.getBoundingClientRect(), r = e.getBoundingClientRect(), zone = (copie.contains(e) ? copie : $(".main-navBar-mainNav")).getBoundingClientRect();
  const milieu = r.top + r.height / 2;
  return { x: r.left - p.left, y: r.top - p.top, l: r.width, h: r.height, visible: milieu > zone.top && milieu < zone.bottom };
}
function placerBulle(suivre = false) {
  const ouverte = pageOuverte();
  if (attendue && (attendue === ouverte || !attendue.isConnected || !attendue.offsetParent)) { attendue = null; clearTimeout(finAttente); }
  const e = attendue || ouverte;
  [...boutons, reglages].forEach(b => poser(b, "gl-actif", b === e));
  if (!e) {
    // La ligne de la nouvelle page peut être marquée un peu après : on attend avant d'effacer la bulle
    if (cible && !effacement) effacement = setTimeout(() => { cible = hauteurBulle = null; effacement = 0; poser(bulle, "gl-visible", false); }, 300);
    return;
  }
  clearTimeout(effacement); effacement = 0;
  const nouvelle = e !== cible;
  if (!nouvelle && !suivre && panneau.contains(e)) return;
  const m = mesurerCible(e), y = Math.round(m.y * 10) / 10;
  if (!nouvelle && !suivre && y === hauteurBulle) return;
  const immobile = calme.matches || choix.vitesse === "aucune";
  const glisse = nouvelle && !suivre && !immobile && hauteurBulle !== null && bulle.classList.contains("gl-visible") && m.visible;
  const distance = Math.abs(y - (hauteurBulle ?? y));
  cible = e; hauteurBulle = y;
  poser(bulle, "gl-suit", !glisse);
  // "Rapides" reste assez long pour qu'on voie le mouvement
  const duree = DUREE_BULLE * Math.max(0.8, VITESSES[choix.vitesse]);
  if (glisse) { bulle.style.setProperty("--gl-temps-bulle", `${duree}ms`); bulle.getBoundingClientRect(); }   // part de la position affichée, même en plein mouvement
  const avant = { l: bulle.offsetWidth, h: bulle.offsetHeight };
  Object.assign(bulle.style, { translate: `${m.x}px ${y}px`, width: `${m.l}px`, height: `${m.h}px` });
  poser(bulle, "gl-visible", m.visible);
  if (!glisse) return;
  // Changement de taille joué en transform : contrairement à width, il continue pendant qu'une page se charge
  if (avant.l !== bulle.offsetWidth || avant.h !== bulle.offsetHeight) bulle.animate(
    { transform: [`translate(${(avant.l - m.l) / 2}px, ${(avant.h - m.h) / 2}px) scale(${avant.l / m.l}, ${avant.h / m.h})`, "none"] },
    { duration: duree * 0.6, easing: "ease-out" });
  if (!distance) return;
  // Comme une goutte : elle s'étire au départ, se tasse un peu à l'arrivée, puis reprend sa forme
  const f = Math.min(1, 0.35 + distance / 300);
  bulle.getAnimations().filter(a => a.id === "gl-goutte").forEach(a => a.cancel());
  bulle.animate([
    { scale: "1 1", easing: "ease-out" },
    { scale: `${1 - 0.09 * f} ${1 + 0.38 * f}`, offset: 0.15, easing: "ease-in-out" },
    { scale: `${1 + 0.025 * f} ${1 - 0.07 * f}`, offset: 0.46, easing: "ease-in-out" },
    { scale: "1 1", offset: 0.8 },
    { scale: "1 1" },
  ], { id: "gl-goutte", duration: duree });
}

// La bulle part dès l'appui, sans attendre la page. Elle garde sa cible tant que la page n'est pas ouverte.
function viser(e) {
  attendue = e; clearTimeout(finAttente); finAttente = setTimeout(oublier, ATTENTE_MAX);
  placerBulle();
}
function oublier() { clearTimeout(finAttente); if (attendue) { attendue = null; placerBulle(); } }
// La page change une image plus tard : la charger bloque l'affichage un instant, alors qu'un mouvement déjà lancé continue sans à-coup
function partirVers(bouton, action) {
  viser(bouton);
  requestAnimationFrame(() => setTimeout(action));
}
const appui = e => {
  if (e.button !== 0) return;
  let vise = e.target.closest(".gl-lien, .gl-ligne[data-gl-page]");
  if (!vise && !agrandie() && e.target.closest('[class*="list-row__on-click"]')) {
    const ligne = e.target.closest(LIGNE);
    if (PAGE_DE_LISTE.test(ligne?.querySelector('[id^="onClickHint"]')?.id)) vise = ligne;
  }
  if (!vise) return;
  viser(vise);
  // Relâché ailleurs, ou ligne qu'on déplace : la bulle revient
  let clique = false;
  const clic = c => { clique = vise.contains(c.target); };   // relâché ailleurs, le clic arrive sur un parent
  const fin = () => { removeEventListener("pointerup", fin, true); removeEventListener("pointercancel", fin, true); setTimeout(() => { removeEventListener("click", clic, true); if (!clique && attendue === vise) oublier(); }, 60); };
  addEventListener("click", clic, true); addEventListener("pointerup", fin, true); addEventListener("pointercancel", fin, true);
};
barre.addEventListener("pointerdown", appui, true);
const suivreListe = () => { if (cible && !panneau.contains(cible)) placerBulle(true); };
barre.addEventListener("scroll", suivreListe, { capture: true, passive: true });
const tailleBarre = new ResizeObserver(() => placerBulle(true));
tailleBarre.observe(panneau);
menage.push(() => { barre.removeEventListener("pointerdown", appui, true); barre.removeEventListener("scroll", suivreListe, { capture: true }); tailleBarre.disconnect(); clearTimeout(effacement); clearTimeout(finAttente); });

// Bibliothèque : Spotify fond toute la fenêtre, barre comprise, ce qui la dédouble et fige la bulle.
// On passe directement à la page ; sidebar.css la fait apparaître.
// Plein écran et paroles : même fondu, qui fige l'image pendant que Windows agrandit la fenêtre. lyrics.css a sa propre arrivée.
// Les autres fondus de Spotify ne changent pas.
const FONDUS_PASSES = ["cinema-library", "cinema-npv"];
if (document.startViewTransition) {
  const origine = document.startViewTransition;
  document.startViewTransition = function (action) {
    if (!FONDUS_PASSES.includes(racine.getAttribute("data-transition"))) return origine.apply(document, arguments);
    const fait = Promise.resolve(action());
    return { ready: fait, finished: fait, updateCallbackDone: fait, skipTransition() {} };
  };
  menage.push(() => { delete document.startViewTransition; });
}
