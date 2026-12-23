// Badge vérifié placé juste après le nom
function badge() {
  const texte = $(".main-entityHeader-headerText"), nom = texte?.querySelector(".main-entityHeader-title :is(h1, span)");
  if (!texte || !nom || !texte.querySelector('[data-encore-id="verifiedBadge"]')) return;
  const plage = document.createRange(); plage.selectNodeContents(nom);
  const n = plage.getBoundingClientRect(), z = texte.getBoundingClientRect();
  if (!n.width) return;
  texte.style.setProperty("--gl-badge-x", Math.min(n.right - z.left + 9, z.width - 36) + "px");
  texte.style.setProperty("--gl-badge-y", n.top - z.top + n.height / 2 - 20 + "px");
}
