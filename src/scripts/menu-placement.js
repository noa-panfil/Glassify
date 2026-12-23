// ---- Placement des menus : Spotify ajoute parfois des lignes après l'ouverture, sans recaler le menu.
// On redemande son placement dès que sa taille change, sinon il peut dépasser de l'écran.
const tailleMenus = new ResizeObserver(liste => liste.forEach(({ target }) => {
  if (target.isConnected) target._tippy?.popperInstance?.update(); else tailleMenus.unobserve(target);
}));
const surveillerTaille = calque => { if (calque.matches?.("[data-tippy-root]")) tailleMenus.observe(calque); };
const guetteurPlacement = new MutationObserver(liste => liste.forEach(m => {
  m.addedNodes.forEach(surveillerTaille);
  m.removedNodes.forEach(e => { if (e instanceof Element) tailleMenus.unobserve(e); });
}));
guetteurPlacement.observe(document.body, { childList: true });
menage.push(() => { guetteurPlacement.disconnect(); tailleMenus.disconnect(); });
document.querySelectorAll("body > [data-tippy-root]").forEach(surveillerTaille);
