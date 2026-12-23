// ---- Suivi léger de l'interface : une mise à jour par image affichée, au plus
const poser = (e, classe, etat) => { if (e && e.classList.contains(classe) !== etat) e.classList.toggle(classe, etat); };
function actualiser() {
  const chemin = History.location.pathname;
  const ouverte = !$(".main-yourLibraryX-collapseButton button") && boutonsBiblio().length > 1;
  poser(racine, "gl-agrandie", ouverte);
  poser(racine, "gl-repliee", !ouverte && parseFloat(barre.style.getPropertyValue("--left-sidebar-width")) <= 80);
  boutons.forEach((b, i) => poser(b, "gl-actif", ouverte ? i === 2 : LIENS[i][3](chemin)));
  poser(racine, "gl-paroles", !!$(".Root__top-container > .Root__cinema-view"));
  poser(reglages, "gl-actif", !ouverte && chemin === "/preferences");
  placerBulle();
  const controles = $(".main-nowPlayingBar-extraControls");
  if (controles && details.parentElement !== controles) controles.append(details);
  poser(details, "gl-ouvert", !!$(".Root__right-sidebar-expanded .main-nowPlayingView-panel"));
  // "Conçu pour " + "Prénom" : Spotify coupe ces titres en deux, rustify les affiche d'un seul tenant
  document.querySelectorAll('[data-testid="component-shelf"] > div:first-child p[data-encore-id="listRowTitle"]').forEach(p => poser(p, "gl-prefixe", /\s$/.test(p.textContent)));
  const uri = Spicetify.Player.data?.item?.uri;
  const nomEnCours = Spicetify.Player.data?.item?.metadata?.title;
  if (uri) document.querySelectorAll(".main-trackList-trackListRow").forEach(l => {
    const a = l.querySelector('a[href*="/track/"]');
    const meme = a ? a.getAttribute("href").includes(uri.split(":").pop()) : l.querySelector(".main-trackList-rowMainContentTitle")?.textContent === nomEnCours;
    poser(l, "gl-en-cours", !!meme);
  });
  surveillerPanneau(); portrait(); actualiserCinema(); marquer(); mesurer();
  peindre();   // au démarrage, le titre en cours arrive après l'interface ; sans effet si la pochette n'a pas changé
}
let prevu = false, arrete = false;
menage.push(() => { arrete = true; });
const planifier = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; if (!arrete) actualiser(); }); } };
const guetteur = new MutationObserver(planifier);
// "style" n'est suivi que sur la barre latérale : la barre de progression le change en permanence
guetteur.observe(grille, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "d", "id", "href", "aria-selected"] });
guetteur.observe(barre, { attributes: true, attributeFilter: ["style"] });
menage.push(() => guetteur.disconnect(), History.listen(planifier));
Spicetify.Player.addEventListener("songchange", planifier);
menage.push(() => Spicetify.Player.removeEventListener("songchange", planifier));
addEventListener("resize", planifier); menage.push(() => removeEventListener("resize", planifier));
actualiser();
