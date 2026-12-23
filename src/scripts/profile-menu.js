// ---- Menu du profil : signalé dès le clic, avant son affichage, pour que le CSS masque le fil d'actualités sans saut
const signalerProfil = e => {
  if (e.target.closest?.(".main-userWidget-box")) racine.setAttribute("data-gl-menu", "profil");
  else if (!e.target.closest?.("#context-menu")) racine.removeAttribute("data-gl-menu");
};
// Un attribut : Spotify réécrit parfois les classes de <html> pendant que le menu est ouvert
menage.push(() => racine.removeAttribute("data-gl-menu"));
for (const type of ["click", "contextmenu"]) {
  document.addEventListener(type, signalerProfil, true);
  menage.push(() => document.removeEventListener(type, signalerProfil, true));
}
