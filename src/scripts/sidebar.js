// ---- Barre latérale
const barre = $("#Desktop_LeftSidebar_Id");
const boutonsBiblio = () => [...document.querySelectorAll(".main-yourLibraryX-headerContent > div:last-child > button")];
const agrandie = () => racine.classList.contains("gl-agrandie");
const boutonPlier = () => $(".main-yourLibraryX-collapseButton button");
// Barre repliée, Spotify n'a pas de bouton pour agrandir la bibliothèque : le dernier serait "Créer"
const basculerBiblio = () => { const b = boutonsBiblio(); if (b.length > 1) b.at(-1).click(); };
const quand = (pret, action, echec, essais = 60) => { if (pret()) action(); else if (essais) requestAnimationFrame(() => quand(pret, action, echec, essais - 1)); else echec(); };
// Spotify doit déplier la barre pour ouvrir la bibliothèque : Glassify la garde petite à l'écran, et la replie vraiment à la sortie
let garderPetite = false;
const lacherPetite = () => { garderPetite = false; planifier(); };
function ouvrirBiblio() {
  if (agrandie()) return;
  const ouvrir = () => { copierListe(); basculerBiblio(); };
  garderPetite = racine.classList.contains("gl-repliee");
  if (!garderPetite) return ouvrir();
  boutonPlier()?.click();
  quand(() => boutonsBiblio().length > 1, ouvrir, lacherPetite);
}
const fermerBiblio = () => { if (agrandie()) basculerBiblio(); };
const barrePetite = () => parseFloat(barre.style.getPropertyValue("--left-sidebar-width")) <= 80;
// Appelé dès que la bibliothèque se ferme, par un bouton de Glassify ou de Spotify
function replierApresBiblio() {
  if (garderPetite) quand(boutonPlier, () => { if (!barrePetite()) boutonPlier().click(); quand(barrePetite, lacherPetite, lacherPetite); }, lacherPetite);
}
function plierBarre() {
  if (!agrandie()) return boutonPlier()?.click();
  garderPetite = !garderPetite; planifier();
}
const LIENS = [
  ["Home", t.accueil, () => aller("/"), c => c === "/"],
  ["Search", t.recherche, () => { aller("/search"); $(".main-globalNav-searchInputContainer input")?.focus(); }, c => c.startsWith("/search")],
  ["Library", t.votre, ouvrirBiblio, () => false],
  ["Heart", t.likes, () => aller("/collection/tracks"), c => c === "/collection/tracks"],
  ["Clock", t.recents, () => aller("/recents"), c => c === "/recents"],
  ["Folder", t.locaux, () => aller("/collection/local-files"), c => c === "/collection/local-files"],
];
const lien = ([nom, texte, action], i) => {
  const b = creer("button", { className: "gl-lien", title: texte, onclick: () => partirVers(b, action) }, icone(nom, nom === "Heart" ? "gl-coeur" : ""), creer("span", { textContent: texte }));
  if (i !== undefined) b.style.top = `calc(75px + var(--gl-pas) * ${i})`;
  return b;
};
const boutons = LIENS.map(lien);
const reglages = Object.assign(lien(["Gear", t.reglages, () => aller("/preferences")]), { id: "gl-reglages" });
const copie = creer("div", { id: "gl-copie" });
const plier = creer("button", { id: "gl-plier", title: t.plier, onclick: plierBarre }, icone("ChevronLeft"));
const panneau = creer("div", { id: "gl-panneau" }, creer("h1", { textContent: t.biblio }), plier, ...boutons, creer("div", { id: "gl-trait" }), creer("div", { id: "gl-epingles", textContent: t.epingles }), copie, reglages);
barre.prepend(panneau); menage.push(() => panneau.remove());

// Quand la bibliothèque s'agrandit, sa liste quitte le panneau : on en garde une copie cliquable
function copierListe() {
  copie.replaceChildren(...[...document.querySelectorAll(".main-yourLibraryX-listItem")].map(ligne => {
    const uri = ligne.querySelector('[id^="onClickHint"]')?.id.replace("onClickHint", "") || "";
    const nom = ligne.querySelector('[data-encore-id="listRowTitle"]')?.textContent;
    const image = ligne.querySelector("img")?.src;
    const chemin = Spicetify.URI.isValid?.(uri) === false ? null : Spicetify.URI.fromString?.(uri)?.toURLPath?.(true);
    if (!nom || !chemin) return "";
    const page = PAGE_DE_LISTE.test(uri);
    const b = creer("button", { className: "gl-ligne" + (uri.includes(":artist:") ? " gl-rond" : ""), title: nom, onclick: () => page ? partirVers(b, () => aller(chemin)) : aller(chemin) }, image ? creer("img", { src: image, alt: "" }) : icone("Folder"), creer("span", { textContent: nom }));
    if (page) b.dataset.glPage = "";
    return b;
  }));
}
