// ---- Bandeau du haut : logo et pastilles de fenêtre
// Le logo appartient à Spotify : il est emprunté à l'application au moment de l'affichage, jamais copié dans Glassify, qui n'ajoute que le verre.
const logo = Spicetify.SVGIcons?.spotify;
const boutonLogo = creer("button", logo ? { id: "gl-logo" } : { textContent: "Glassify" });   // libellé et clic : settings-panel.js
if (logo) boutonLogo.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><defs>
  <linearGradient id="gl-logo-corps" x1="0.3" y1="0" x2="0.7" y2="1"><stop offset="0"/><stop offset="0.55"/><stop offset="1"/></linearGradient>
  <linearGradient id="gl-logo-bord" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0"/><stop offset="0.45"/><stop offset="1"/></linearGradient>
  <mask id="gl-logo-ondes"><circle cx="8" cy="8" r="7.5" fill="#fff"/><g fill="#000">${logo}</g></mask></defs>
  <circle class="gl-logo-corps" cx="8" cy="8" r="8"/><ellipse class="gl-logo-reflet" cx="8" cy="3" rx="5.2" ry="2.3"/>
  <circle class="gl-logo-bord" cx="8" cy="8" r="7.85"/><circle class="gl-logo-ondes" cx="8" cy="8" r="7.5" mask="url(#gl-logo-ondes)"/></svg>`;
if (logo) { racine.classList.add("gl-avec-logo"); menage.push(() => racine.classList.remove("gl-avec-logo")); }
const grille = $("#global-nav-bar").parentElement;
const fenetre = FocusMainWindowAPI?._windowStateClient;
const titre = ajouter(grille, creer("div", { id: "gl-titre" }, boutonLogo));
// Sous macOS et Linux, la fenêtre garde les boutons du système : les pastilles sont réservées à Windows
const surMac = racine.classList.contains("spotify__os--is-macos");
if (surMac) { racine.classList.add("gl-mac"); menage.push(() => racine.classList.remove("gl-mac")); }
if (racine.classList.contains("spotify__os--is-windows") && fenetre?.setWindowState && fenetre?.closeWindow && NativeAPI?.setWindowButtonsVisibility) {
  const NORMALE = 1, AGRANDIE = 2, REDUITE = 3;
  const pastille = (couleur, nom, texte, action) => { const b = creer("button", { title: texte, onclick: action }); b.setAttribute("aria-label", texte); b.style.setProperty("--c", couleur); b.style.setProperty("--i", `var(--gl-i-${nom})`); return b; };
  const basculer = async () => { const { state } = await fenetre.getWindowState({}); await fenetre.setWindowState({ state: state === AGRANDIE ? NORMALE : AGRANDIE }); };
  titre.append(creer("div", { id: "gl-pastilles" },
    pastille("#ffc457", "Minus", t.reduire, () => fenetre.setWindowState({ state: REDUITE })),
    pastille("#58dc8e", "Expand", t.agrandir, basculer),
    pastille("#ff6968", "Close", t.fermer, () => fenetre.closeWindow({}))));
  // Les pastilles existent : on masque les boutons de Windows et le menu "..." dessinés par-dessus la page.
  // Spotify les réaffiche chaque fois qu'un panneau ou le plein écran se ferme : on transforme cette demande en masquage.
  const montrer = NativeAPI.setWindowButtonsVisibility;
  const masquer = () => montrer.call(NativeAPI, false);
  NativeAPI.setWindowButtonsVisibility = masquer;
  masquer(); addEventListener("resize", masquer);
  menage.push(() => { removeEventListener("resize", masquer); delete NativeAPI.setWindowButtonsVisibility; NativeAPI.setWindowButtonsVisibility(true); });
  // Masqués, ces boutons restent cliquables sur 64 px de haut, donc jusque sur la photo de profil : on réduit leur zone à 1 px (0 est ignoré).
  // Spotify redonne sa hauteur à chaque changement de zoom : on la remplace aussi à ce moment-là.
  if (ControlMessageAPI?.setTitlebarHeight) {
    const regler = ControlMessageAPI.setTitlebarHeight;
    let demandee = 64;
    const reduire = () => regler.call(ControlMessageAPI, 1);
    ControlMessageAPI.setTitlebarHeight = h => { demandee = h; return reduire(); };
    // Au démarrage à froid, la demande se perd si la fenêtre n'est pas prête : on la renvoie. Passer par 2 force Spotify à l'appliquer.
    const insister = () => { regler.call(ControlMessageAPI, 2); reduire(); };
    insister();
    const rappels = [1, 3, 6, 12, 25].map(s => setTimeout(insister, s * 1000));
    addEventListener("focus", insister); addEventListener("resize", insister);
    menage.push(() => { rappels.forEach(clearTimeout); removeEventListener("focus", insister); removeEventListener("resize", insister); });
    menage.push(() => { delete ControlMessageAPI.setTitlebarHeight; ControlMessageAPI.setTitlebarHeight(demandee); });
  }
}
