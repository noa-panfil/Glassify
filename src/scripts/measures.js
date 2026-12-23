// ---- Mesures : refaites seulement quand la taille ou le contenu change, jamais pendant un survol ou un défilement
let nomMesure = "", texteSuivi = null, zoneSuivie = null;

// Badge vérifié placé juste après le nom
function placerBadge() {
  const nom = texteSuivi?.querySelector(".main-entityHeader-title :is(h1, span)");
  if (!nom || !texteSuivi.querySelector('[data-encore-id="verifiedBadge"]')) return;
  const plage = document.createRange(); plage.selectNodeContents(nom);
  const n = plage.getBoundingClientRect(), z = texteSuivi.getBoundingClientRect();
  if (!n.width) return;
  texteSuivi.style.setProperty("--gl-badge-x", Math.min(n.right - z.left + 9, z.width - 36) + "px");
  texteSuivi.style.setProperty("--gl-badge-y", n.top - z.top + n.height / 2 - 20 + "px");
}
// Raccourcis de l'accueil : 2 à 4 colonnes selon la largeur
function compterColonnes(largeur) {
  if (largeur) zoneSuivie.style.setProperty("--gl-colonnes", Math.max(2, Math.min(4, Math.floor(largeur / 285))));
}
const tailles = new ResizeObserver(entrees => entrees.forEach(({ target, contentRect }) => target === zoneSuivie ? compterColonnes(contentRect.width) : placerBadge()));
menage.push(() => tailles.disconnect());
const suivre = (ancien, e) => { if (ancien !== e) { if (ancien) tailles.unobserve(ancien); if (e) tailles.observe(e); } return e; };
function mesurer() {
  zoneSuivie = suivre(zoneSuivie, $(".view-homeShortcutsGrid-grid"));
  texteSuivi = suivre(texteSuivi, $(".main-entityHeader-headerText"));
  const nom = texteSuivi ? texteSuivi.textContent + !!texteSuivi.querySelector('[data-encore-id="verifiedBadge"]') : "";
  if (nom !== nomMesure) { nomMesure = nom; placerBadge(); }
}
