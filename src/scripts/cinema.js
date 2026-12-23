// ---- Paroles en grand et plein écran : pochette, titre et état de chaque ligne de paroles
const cadreCine = creer("div", { className: "gl-cadre" });
const titreCine = creer("strong"), artisteCine = creer("span");
const cine = ajouter(grille, creer("div", { id: "gl-cine" }, cadreCine, creer("div", { className: "gl-legende" }, titreCine, artisteCine)));
cine.setAttribute("aria-hidden", "true");   // le lecteur annonce déjà le titre
let imageCine = "";

function remplirCine() {
  const meta = Spicetify.Player.data?.item?.metadata || {};
  const url = adresse(meta.image_xlarge_url || meta.image_large_url || meta.image_url) || "";
  const artistes = Object.keys(meta).filter(c => /^artist_name(:\d+)?$/.test(c)).map(c => meta[c]).join(", ") || meta.show_name || "";
  if (titreCine.textContent !== (meta.title || "")) titreCine.textContent = meta.title || "";
  if (artisteCine.textContent !== artistes) artisteCine.textContent = artistes;
  if (url === imageCine) return;
  imageCine = url;
  const image = creer("img", { src: url, alt: "" });
  const montrer = () => {
    if (url !== imageCine) return;
    const anciennes = [...cadreCine.children];
    cadreCine.append(image);
    const retirer = () => anciennes.forEach(e => e.remove());
    if (!anciennes.length || calme.matches || choix.vitesse === "aucune") return retirer();
    anciennes.forEach(e => animer(e, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-18%) scale(0.94)" }], 700));
    animer(image, [{ opacity: 0, transform: "translateX(18%) scale(0.94)" }, { opacity: 1, transform: "none" }], 700).onfinish = retirer;
  };
  image.decode().then(montrer, () => { if (url === imageCine) imageCine = ""; });
}

// Spotify change la classe d'une ligne selon son état, avec des noms illisibles qui varient d'une version à l'autre.
// On lit donc une fois la couleur que donne chaque classe : seule la ligne chantée prend « --lyrics-color-active ».
const etatsLignes = new Map();
function estChantee(ligne) {
  if (!etatsLignes.has(ligne.className)) {
    const essai = ligne.cloneNode(false);
    essai.style.cssText = "transition: none !important; position: absolute; visibility: hidden; --lyrics-color-active: rgb(1, 2, 3) !important; --lyrics-color-inactive: red !important; --lyrics-color-passed: red !important;";
    ligne.after(essai);
    etatsLignes.set(ligne.className, getComputedStyle(essai).color === "rgb(1, 2, 3)");
    essai.remove();
  }
  return etatsLignes.get(ligne.className);
}
function marquerLignes(lignes) {
  // Paroles non synchronisées : toutes les lignes ont le même état, on les laisse nettes
  const chantee = new Set(lignes.map(l => l.className)).size > 1 ? lignes.findIndex(estChantee) : -1;
  lignes.forEach((l, i) => {
    const v = chantee < 0 ? "nette" : String(Math.min(4, Math.abs(i - chantee)));
    if (l.getAttribute("data-gl-ligne") !== v) l.setAttribute("data-gl-ligne", v);
  });
}

// La pochette est prête avant l'ouverture : rien à télécharger au moment du clic
Spicetify.Player.addEventListener("songchange", remplirCine);
menage.push(() => Spicetify.Player.removeEventListener("songchange", remplirCine));
remplirCine();

// Vue affichée par Spotify. Ses boutons du haut la donnent ; ils manquent pour les podcasts et les clips.
// Chercher la pochette ne suffit pas : sans mouvement de souris, Spotify en ajoute une petite sur la photo de l'artiste.
function vueSpotify(zone) {
  const bouton = zone.querySelector('[role="radiogroup"] [role="radio"][aria-checked="true"]')?.value;
  if (bouton) return bouton === "artwork" ? "pochette" : "autre";
  const cle = imageCine.slice(-24);
  const grande = cle && [...zone.querySelectorAll(".main-actionBar-ActionBarContainer > div > div:first-child img")].some(i => i.src.endsWith(cle) && i.clientWidth > 120);
  return grande ? "pochette" : "autre";
}

// Au changement de titre, Spotify montre la pochette le temps de charger la photo ou les paroles : on patiente avant de la suivre
const PATIENCE = 1500;
let titreVu = "", vueAvant = "", finPatience = 0, rappelCine = 0;
function actualiserCinema() {
  const zone = $(".Root__cinema-view");
  let vue = "";
  if (zone) {
    remplirCine();
    const uri = Spicetify.Player.data?.item?.uri || "";
    if (uri !== titreVu) {
      if (titreVu && /autre|paroles|attente/.test(vueAvant)) { finPatience = performance.now() + PATIENCE; clearTimeout(rappelCine); rappelCine = setTimeout(planifier, PATIENCE + 20); }
      titreVu = uri;
    }
    const lignes = [...zone.querySelectorAll(".lyrics-lyricsContent-text")].map(e => e.parentElement);
    if (lignes.length) { vue = "paroles"; marquerLignes(lignes); }
    else vue = vueSpotify(zone);
    if (vue === "pochette" && performance.now() < finPatience) vue = "attente";
  } else { titreVu = ""; finPatience = 0; }
  vueAvant = vue;
  if ((racine.getAttribute("data-gl-vue") || "") !== vue) vue ? racine.setAttribute("data-gl-vue", vue) : racine.removeAttribute("data-gl-vue");
}
menage.push(() => racine.removeAttribute("data-gl-vue"));

// Molette dans les paroles : tout redevient net le temps de lire
let finLecture = 0;
const lireParoles = e => {
  if (!e.target.closest?.(".Root__cinema-view")) return;
  poser(racine, "gl-lecture-libre", true);
  clearTimeout(finLecture); finLecture = setTimeout(() => poser(racine, "gl-lecture-libre", false), 3500);
};
document.addEventListener("wheel", lireParoles, { passive: true });

// Plein écran : les commandes s'effacent quand la souris ne bouge plus
const DELAI_INACTIF = 2600;
let finActivite = 0, derniereSouris = "";
const bouger = e => {
  if (!racine.classList.contains("fullscreen")) { if (finActivite) { clearTimeout(finActivite); finActivite = 0; poser(racine, "gl-inactif", false); } return; }
  // Chromium renvoie un mouvement immobile quand la page change sous la souris
  if (e?.type === "mousemove") { const ici = e.screenX + "," + e.screenY; if (ici === derniereSouris) return; derniereSouris = ici; }
  poser(racine, "gl-inactif", false);
  clearTimeout(finActivite);
  finActivite = setTimeout(() => { if (!document.querySelector('[role="menu"], dialog[open], .playback-progressbar:active')) poser(racine, "gl-inactif", true); else bouger(); }, DELAI_INACTIF);
};
const GESTES = ["mousemove", "mousedown", "keydown", "wheel"];
GESTES.forEach(g => document.addEventListener(g, bouger, { passive: true, capture: true }));
const guetteurEcran = new MutationObserver(() => { if (racine.classList.contains("fullscreen") !== !!finActivite) bouger(); });
guetteurEcran.observe(racine, { attributes: true, attributeFilter: ["class"] });
menage.push(() => {
  document.removeEventListener("wheel", lireParoles); GESTES.forEach(g => document.removeEventListener(g, bouger, { capture: true }));
  guetteurEcran.disconnect(); clearTimeout(rappelCine); clearTimeout(finLecture); clearTimeout(finActivite);
});
