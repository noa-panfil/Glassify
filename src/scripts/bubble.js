// ---- Bulle de la barre latérale : une seule case, qui glisse jusqu'au bouton ou à la ligne de la page ouverte
const bulle = creer("div", { id: "gl-bulle" });
panneau.prepend(bulle);
const LIGNE_OUVERTE = '.main-yourLibraryX-listItem[aria-selected="true"] [data-encore-id="listRow"]';
const DUREE_BULLE = 700;   // comme dans sidebar.css
let cible = null, hauteurBulle = null, effacement = 0;
let attendue = null, finAttente = 0;

// Au clic, la bulle part d'abord et la page change juste après : charger une page bloque l'affichage un instant,
// alors qu'un mouvement déjà lancé continue sans à-coup.
function partirVers(bouton, action) {
  attendue = bouton; clearTimeout(finAttente);
  placerBulle();
  requestAnimationFrame(() => setTimeout(() => {
    action();
    finAttente = setTimeout(oublierAttente, 250);   // le temps que la page ou la bibliothèque s'affiche
  }));
}
const oublierAttente = () => { clearTimeout(finAttente); if (attendue) { attendue = null; planifier(); } };

function mesurerCible(e) {
  if (panneau.contains(e)) return { x: e.offsetLeft, y: e.offsetTop, l: e.offsetWidth, h: e.offsetHeight, visible: true };
  // Ligne de la liste : elle défile, la bulle se cache quand la ligne sort de la zone visible
  const p = panneau.getBoundingClientRect(), r = e.getBoundingClientRect(), zone = $(".main-navBar-mainNav").getBoundingClientRect();
  const milieu = r.top + r.height / 2;
  return { x: r.left - p.left, y: r.top - p.top, l: r.width, h: r.height, visible: milieu > zone.top && milieu < zone.bottom };
}
function placerBulle(suivre = false) {
  const e = attendue || [...boutons, reglages].find(b => b.classList.contains("gl-actif")) || (agrandie() ? null : $(LIGNE_OUVERTE));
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
  const glisse = nouvelle && !suivre && hauteurBulle !== null && bulle.classList.contains("gl-visible") && m.visible;
  const distance = Math.abs(y - (hauteurBulle ?? y));
  cible = e; hauteurBulle = y;
  poser(bulle, "gl-suit", !glisse);
  if (glisse) bulle.getBoundingClientRect();   // part de la position affichée, même en plein mouvement
  Object.assign(bulle.style, { translate: `${m.x}px ${y}px`, width: `${m.l}px`, height: `${m.h}px` });
  poser(bulle, "gl-visible", m.visible);
  if (!glisse || calme.matches || choix.vitesse === "aucune") return;
  // Elle s'étire dans le sens du mouvement, un peu plus quand elle va loin
  const force = Math.min(1, distance / 320);
  bulle.getAnimations().filter(a => a.id === "gl-etirement").forEach(a => a.cancel());
  bulle.animate([{ scale: "1 1", easing: "ease-in-out" }, { scale: `${1 - 0.06 * force} ${1 + 0.34 * force}`, offset: 0.3, easing: "cubic-bezier(0.3, 0, 0.2, 1)" }, { scale: "1 1" }], { id: "gl-etirement", duration: DUREE_BULLE * VITESSES[choix.vitesse] });
}
const clicListe = e => { if (!panneau.contains(e.target)) oublierAttente(); };
barre.addEventListener("click", clicListe, { capture: true });
const suivreListe = () => { if (cible && !panneau.contains(cible)) placerBulle(true); };
barre.addEventListener("scroll", suivreListe, { capture: true, passive: true });
const tailleBarre = new ResizeObserver(() => placerBulle(true));
tailleBarre.observe(panneau);
menage.push(() => { barre.removeEventListener("click", clicListe, { capture: true }); barre.removeEventListener("scroll", suivreListe, { capture: true }); tailleBarre.disconnect(); clearTimeout(effacement); clearTimeout(finAttente); });
