// ---- Mini-lecteur : une fenêtre à part, à laquelle on donne les mêmes couleurs et le même fond
const STYLE_MINI = "@css ../styles/mini-player.css";
const miniLecteur = window.documentPictureInPicture;
let habillage = null;

const copierReglages = () => {
  const d = habillage?.document; if (!d) return;
  d.documentElement.style.cssText = racine.style.cssText;
  const theme = racine.getAttribute("data-gl-theme");
  theme ? d.documentElement.setAttribute("data-gl-theme", theme) : d.documentElement.removeAttribute("data-gl-theme");
};
// L'image est recopiée : l'adresse d'origine est libérée dès que la fenêtre principale change de fond
const copierFond = async () => {
  const h = habillage, source = fond.lastElementChild?.dataset.image;
  if (!h || !source || source === h.source) return;
  h.source = source;
  try {
    const image = URL.createObjectURL(await (await fetch(source)).blob());
    if (h !== habillage || h.source !== source) return URL.revokeObjectURL(image);
    const couche = h.document.createElement("div"); couche.style.backgroundImage = `url(${image})`;
    const anciennes = [...h.fond.children].map(e => [e, e.dataset.image]);
    couche.dataset.image = image; h.fond.append(couche); couche.getBoundingClientRect(); couche.classList.add("gl-visible");
    setTimeout(() => anciennes.forEach(([e, adresseImage]) => { URL.revokeObjectURL(adresseImage); e.remove(); }), 1200 * Math.max(1, VITESSES[choix.vitesse]));
  } catch { h.source = ""; }
};
function habiller(fenetreMini) {
  if (!fenetreMini || habillage?.document === fenetreMini.document) return;
  const d = fenetreMini.document;
  const style = d.createElement("style"), decor = d.createElement("div");
  style.id = "gl-style-mini"; style.textContent = STYLE_MINI; decor.id = "gl-fond-mini";
  d.head.append(style); d.body.prepend(decor);
  habillage = { document: d, fond: decor, style, source: "" };
  copierReglages(); copierFond();
  fenetreMini.addEventListener("pagehide", () => { if (habillage?.document === d) deshabiller(); }, { once: true });
}
function deshabiller() {
  if (!habillage) return;
  [...habillage.fond.children].forEach(e => URL.revokeObjectURL(e.dataset.image));
  habillage.style.remove(); habillage.fond.remove(); habillage = null;
}
if (miniLecteur) {
  const ouverture = e => habiller(e.window);
  const guetteurFond = new MutationObserver(copierFond), guetteurReglages = new MutationObserver(copierReglages);
  miniLecteur.addEventListener("enter", ouverture);
  guetteurFond.observe(fond, { childList: true });
  guetteurReglages.observe(racine, { attributes: true, attributeFilter: ["style", "data-gl-theme"] });
  habiller(miniLecteur.window);
  menage.push(() => { miniLecteur.removeEventListener("enter", ouverture); guetteurFond.disconnect(); guetteurReglages.disconnect(); deshabiller(); });
}
