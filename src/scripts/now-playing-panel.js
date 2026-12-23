// ---- Bouton "En cours de lecture" du lecteur (ouvre le panneau officiel, comme un clic sur la pochette)
const details = creer("button", { id: "gl-details", title: t.details, onclick: () => $('[data-testid="cover-art-button"]')?.click() }, icone("Info"));
details.setAttribute("aria-label", t.details); menage.push(() => details.remove());

// Spotify ouvre ce panneau tout seul au lancement d'un titre ; dans rustify il ne s'ouvre qu'à la demande.
// On ne le referme que s'il s'est ouvert sans clic sur un de ses boutons, et jamais pendant une publicité.
const OUVREURS = '.main-actionButtons, .main-nowPlayingBar-extraControls, .main-nowPlayingBar-left, .Root__right-sidebar, [data-testid="cover-art-button"]';
let demande = 0, etaitOuvert = false;
const noter = e => { if (e.isTrusted && e.target.closest?.(OUVREURS)) demande = Date.now(); };
document.addEventListener("click", noter, true); menage.push(() => document.removeEventListener("click", noter, true));
function surveillerPanneau() {
  const ouvert = !!$(".Root__right-sidebar-expanded .main-nowPlayingView-panel");
  const pub = Spicetify.Player.data?.item?.type === "ad" || Spicetify.Player.data?.item?.uri?.startsWith("spotify:ad:");
  if (ouvert && !etaitOuvert && !pub && Date.now() - demande > 2000) { $('[data-testid="cover-art-button"]')?.click(); return; }
  etaitOuvert = ouvert;
}
