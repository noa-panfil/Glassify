// ---- Bandeau du haut : nom et pastilles de fenêtre
const grille = $("#global-nav-bar").parentElement;
const fenetre = FocusMainWindowAPI?._windowStateClient;
const titre = ajouter(grille, creer("div", { id: "gl-titre" }, creer("button", { textContent: "Glassify" })));
if (fenetre?.setWindowState && fenetre?.closeWindow && NativeAPI?.setWindowButtonsVisibility) {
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
