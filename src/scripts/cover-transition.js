// ---- Pochette du lecteur : l'ancienne glisse vers la gauche pendant que la nouvelle arrive
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const animer = (e, etapes, ms) => e.animate(etapes, { duration: ms * VITESSES[choix.vitesse], easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
function glisser(image, ancienne) {
  const cadre = image.closest(".main-nowPlayingWidget-coverArt");
  if (!cadre || calme.matches || choix.vitesse === "aucune") return;
  cadre.querySelectorAll(".gl-ancienne").forEach(e => e.remove());
  const trace = creer("div", { className: "gl-ancienne" }); trace.style.backgroundImage = `url("${ancienne}")`; cadre.append(trace);
  animer(trace, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-45%) scale(0.86)" }], 620).onfinish = () => trace.remove();
  animer(image, [{ opacity: 0, transform: "translateX(45%) scale(0.86)" }, { opacity: 1, transform: "none" }], 620);
  const texte = $(".main-nowPlayingWidget-trackInfo");
  if (texte) animer(texte, [{ opacity: 0, transform: "translateX(12px)" }, { opacity: 1, transform: "none" }], 480);
}
const SELECTEUR_POCHETTE = ".main-nowPlayingWidget-coverArt img";
const zoneLecteur = $(".Root__now-playing-bar");
let affichee = $(SELECTEUR_POCHETTE)?.src || "";
const guetteurPochette = new MutationObserver(() => {
  const image = $(SELECTEUR_POCHETTE), suivante = image?.src;
  if (!suivante || suivante === affichee) return;
  const ancienne = affichee; affichee = suivante;
  if (ancienne) glisser(image, ancienne);
});
if (zoneLecteur) guetteurPochette.observe(zoneLecteur, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
menage.push(() => guetteurPochette.disconnect());
