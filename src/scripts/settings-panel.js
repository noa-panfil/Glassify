// ---- Panneau de réglages Glassify : ouvert depuis la barre latérale ou le logo en haut à gauche
const ACCENTS = ["#c0adff", "#86b6ff", "#6fe0c8", "#8fe388", "#ffd166", "#ff9f6e", "#ff83ac", "#f08bff"];
const parametres = ajouter(document.body, creer("dialog", { id: "gl-parametres" }));
parametres.setAttribute("aria-labelledby", "gl-parametres-titre");
const mesureTheme = nom => parseFloat(getComputedStyle(racine).getPropertyValue(nom));
const rafraichir = [];
const actualiserParametres = () => rafraichir.forEach(f => f());
const regler = changements => { changerReglages(changements); actualiserParametres(); };
const groupe = (texte, ...contenu) => { const g = creer("div", { className: "gl-groupe" }, creer("h3", { textContent: texte }), ...contenu); g.setAttribute("role", "group"); g.setAttribute("aria-label", texte); return g; };
const option = (classe, texte, action, active) => {
  const b = creer("button", { type: "button", className: classe, title: texte, onclick: action });
  b.setAttribute("aria-label", texte);
  rafraichir.push(() => b.setAttribute("aria-pressed", String(active())));
  return b;
};

const cartes = THEMES.map(nom => {
  const b = option("gl-theme", t.themes[nom], () => regler({ theme: nom, accent: null, opacite: null }), () => choix.theme === nom);
  b.dataset.apercu = nom; b.append(creer("i"), creer("span", { textContent: t.themes[nom] }));
  return b;
});
const palette = [
  option("gl-couleur gl-auto", t.couleurTheme, () => regler({ accent: null }), () => !choix.accent),
  ...ACCENTS.map(c => { const b = option("gl-couleur", c, () => regler({ accent: c }), () => choix.accent === c); b.style.setProperty("--c", c); return b; }),
];
const libre = creer("input", { type: "color", title: t.autreCouleur, oninput: () => regler({ accent: libre.value }) });
libre.setAttribute("aria-label", t.autreCouleur);
rafraichir.push(() => { libre.value = choix.accent || "#c0adff"; libre.classList.toggle("gl-choisie", !!choix.accent && !ACCENTS.includes(choix.accent)); });

const curseur = (texte, cle, max, unite, defaut) => {
  const champ = creer("input", { type: "range", min: 0, max, step: 1 });
  const valeur = creer("output");
  // Une seule mise à jour par image affichée : le curseur reste fluide
  let attente = 0;
  champ.oninput = () => { cancelAnimationFrame(attente); attente = requestAnimationFrame(() => regler({ [cle]: +champ.value })); };
  champ.setAttribute("aria-label", texte);
  rafraichir.push(() => { const v = Math.round(choix[cle] ?? defaut()); champ.value = v; champ.style.setProperty("--p", v / max); valeur.textContent = v + unite; });
  return creer("label", { className: "gl-curseur" }, creer("span", { textContent: texte }), valeur, champ);
};
const segments = (cle, valeurs, noms) => creer("div", { className: "gl-segments" }, ...valeurs.map(v => { const b = option("gl-segment", noms[v], () => regler({ [cle]: v }), () => choix[cle] === v); b.textContent = noms[v]; return b; }));

const fermerParametres = () => parametres.close();
const croix = creer("button", { type: "button", className: "gl-croix", title: t.fermerPanneau, onclick: fermerParametres }, icone("Close"));
croix.setAttribute("aria-label", t.fermerPanneau);
parametres.append(creer("div", { className: "gl-feuille" },
  creer("header", {}, creer("h2", { id: "gl-parametres-titre", textContent: t.apparence }), croix),
  groupe(t.theme, creer("div", { className: "gl-themes" }, ...cartes)),
  groupe(t.couleur, creer("div", { className: "gl-palette" }, ...palette, libre)),
  groupe(t.verre,
    curseur(t.flou, "flou", 60, " px", () => mesureTheme("--gl-flou")),
    curseur(t.opacite, "opacite", 100, " %", () => mesureTheme("--gl-opacite") * 100),
    curseur(t.arrondis, "arrondis", 130, " %", () => 100)),
  ...(logo && !surMac ? [groupe(t.logo, segments("logo", LOGOS, t.logos))] : []),
  groupe(t.animations, segments("vitesse", Object.keys(VITESSES), t.vitesses)),
  creer("button", { type: "button", className: "gl-origine", textContent: t.origine, onclick: () => regler(PAR_DEFAUT) })));
parametres.addEventListener("click", e => { if (e.target === parametres) fermerParametres(); });
const ouvrirParametres = () => { actualiserParametres(); if (!parametres.open) parametres.showModal(); };

const raccourciParametres = creer("button", { id: "gl-apparence", title: t.apparence, onclick: ouvrirParametres }, icone("Sliders"));
raccourciParametres.setAttribute("aria-label", t.apparence);
panneau.append(raccourciParametres);
const nomTheme = $("#gl-titre > button");
nomTheme.onclick = ouvrirParametres; nomTheme.title = t.apparence; nomTheme.setAttribute("aria-label", t.apparence);
