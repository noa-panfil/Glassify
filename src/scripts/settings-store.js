// ---- Réglages choisis dans le panneau, gardés par Spotify et appliqués avant même que l'interface soit prête
const CLE_REGLAGES = "glassify:reglages";
const THEMES = ["violet", "nuit", "noir", "clair"];
const VITESSES = { aucune: 0, lente: 1.6, normale: 1, rapide: 0.5 };
const LOGOS = ["petit", "normal", "moyen", "grand"];   // tailles : titlebar.css
// null = valeur du thème
const PAR_DEFAUT = { theme: "violet", accent: null, flou: null, opacite: null, arrondis: null, vitesse: "normale", logo: "normal" };
const borne = (v, min, max) => typeof v === "number" && v >= min && v <= max ? v : null;
function lireReglages() {
  let r = {};
  try { r = JSON.parse(localStorage.getItem(CLE_REGLAGES)) || {}; } catch {}
  return {
    theme: THEMES.includes(r.theme) ? r.theme : PAR_DEFAUT.theme,
    accent: /^#[0-9a-f]{6}$/i.test(r.accent) ? r.accent : null,
    flou: borne(r.flou, 0, 60), opacite: borne(r.opacite, 0, 100), arrondis: borne(r.arrondis, 0, 130),
    vitesse: Object.hasOwn(VITESSES, r.vitesse) ? r.vitesse : PAR_DEFAUT.vitesse,
    logo: LOGOS.includes(r.logo) ? r.logo : PAR_DEFAUT.logo,
  };
}
let choix = lireReglages();
function appliquerReglages() {
  const racine = document.documentElement;
  const poser = (nom, valeur) => valeur === null ? racine.style.removeProperty(nom) : racine.style.setProperty(nom, valeur);
  if (choix.theme === "violet") racine.removeAttribute("data-gl-theme"); else racine.setAttribute("data-gl-theme", choix.theme);
  racine.setAttribute("data-gl-logo", choix.logo);
  poser("--gl-accent-choisi", choix.accent);
  poser("--gl-flou", choix.flou === null ? null : choix.flou + "px");
  poser("--gl-opacite", choix.opacite === null ? null : String(choix.opacite / 100));
  poser("--gl-courbe", choix.arrondis === null ? null : String(choix.arrondis / 100));
  poser("--gl-duree", choix.vitesse === "normale" ? null : String(VITESSES[choix.vitesse]));
}
function changerReglages(changements) {
  choix = { ...choix, ...changements };
  try { localStorage.setItem(CLE_REGLAGES, JSON.stringify(choix)); } catch (e) { console.warn("[Glassify] Réglages non enregistrés.", e); }
  appliquerReglages();
}
appliquerReglages();
