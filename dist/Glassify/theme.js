// Glassify : complète user.css avec ce que le CSS seul ne sait pas faire.
// Interface d'origine : https://github.com/Davidonchik/rustify (MIT, Copyright (c) 2026 Rustify contributors)
// Aucune fonction ajoutée à Spotify : chaque bouton appelle une page ou une commande déjà présente.
(function glassify() {
  "use strict";
  const DEBUT = Date.now();

  // Si on relance le script sans recharger Spotify, on retire d'abord l'ancienne version.
  window.__glassify?.arreter();

  const TEXTES = {
    fr: { matin: "Bonjour", jour: "Bonjour", soir: "Bonsoir", biblio: "Bibliothèque", accueil: "Accueil", recherche: "Rechercher", votre: "Votre bibliothèque", likes: "Titres likés", recents: "Récents", locaux: "Fichiers locaux", epingles: "Enregistrés", reglages: "Préférences", plier: "Réduire la barre", deplier: "Ouvrir la barre", details: "En cours de lecture", artiste: "Artiste", album: "Album", playlist: "Playlist", podcast: "Podcast", reduire: "Réduire la fenêtre", agrandir: "Agrandir la fenêtre", fermer: "Fermer la fenêtre", pret: "Thème chargé", apparence: "Apparence de Glassify", theme: "Thème", themes: { violet: "Violet", nuit: "Bleu nuit", noir: "Noir pur", clair: "Clair" }, couleur: "Couleur", couleurTheme: "Couleur du thème", autreCouleur: "Autre couleur", verre: "Verre", flou: "Flou", opacite: "Opacité", arrondis: "Arrondis", animations: "Animations", vitesses: { aucune: "Aucune", lente: "Lentes", normale: "Normales", rapide: "Rapides" }, origine: "Rétablir les réglages d'origine", fermerPanneau: "Fermer" },
    en: { matin: "Good morning", jour: "Good afternoon", soir: "Good evening", biblio: "Library", accueil: "Home", recherche: "Search", votre: "Your Library", likes: "Liked Songs", recents: "Recents", locaux: "Local Files", epingles: "Saved", reglages: "Settings", plier: "Collapse sidebar", deplier: "Expand sidebar", details: "Now Playing", artiste: "Artist", album: "Album", playlist: "Playlist", podcast: "Podcast", reduire: "Minimize window", agrandir: "Maximize window", fermer: "Close window", pret: "Theme loaded", apparence: "Glassify appearance", theme: "Theme", themes: { violet: "Violet", nuit: "Midnight", noir: "Black", clair: "Light" }, couleur: "Color", couleurTheme: "Theme color", autreCouleur: "Custom color", verre: "Glass", flou: "Blur", opacite: "Opacity", arrondis: "Corner radius", animations: "Animations", vitesses: { aucune: "Off", lente: "Slow", normale: "Normal", rapide: "Fast" }, origine: "Restore defaults", fermerPanneau: "Close" },
  };

  // ---- Réglages choisis dans le panneau, gardés par Spotify et appliqués avant même que l'interface soit prête
  const CLE_REGLAGES = "glassify:reglages";
  const THEMES = ["violet", "nuit", "noir", "clair"];
  const VITESSES = { aucune: 0, lente: 1.6, normale: 1, rapide: 0.5 };
  // null = valeur du thème
  const PAR_DEFAUT = { theme: "violet", accent: null, flou: null, opacite: null, arrondis: null, vitesse: "normale" };
  const borne = (v, min, max) => typeof v === "number" && v >= min && v <= max ? v : null;
  function lireReglages() {
    let r = {};
    try { r = JSON.parse(localStorage.getItem(CLE_REGLAGES)) || {}; } catch {}
    return {
      theme: THEMES.includes(r.theme) ? r.theme : PAR_DEFAUT.theme,
      accent: /^#[0-9a-f]{6}$/i.test(r.accent) ? r.accent : null,
      flou: borne(r.flou, 0, 60), opacite: borne(r.opacite, 0, 100), arrondis: borne(r.arrondis, 0, 130),
      vitesse: Object.hasOwn(VITESSES, r.vitesse) ? r.vitesse : PAR_DEFAUT.vitesse,
    };
  }
  let choix = lireReglages();
  function appliquerReglages() {
    const racine = document.documentElement;
    const poser = (nom, valeur) => valeur === null ? racine.style.removeProperty(nom) : racine.style.setProperty(nom, valeur);
    if (choix.theme === "violet") racine.removeAttribute("data-gl-theme"); else racine.setAttribute("data-gl-theme", choix.theme);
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

  const pret = () => window.Spicetify?.Platform?.History && Spicetify.Player && Spicetify.showNotification &&
    document.querySelector("#global-nav-bar") && document.querySelector("#main-view") && document.querySelector("#Desktop_LeftSidebar_Id");

  const attente = setInterval(() => {
    if (pret()) { clearInterval(attente); demarrer(); }
    else if (Date.now() - DEBUT > 30000) { clearInterval(attente); console.warn("[Glassify] Spicetify ou l'interface ne sont pas prêts après 30 s."); }
  }, 200);

  function demarrer() {
    const t = TEXTES[(Spicetify.Locale?.getLocale?.() || "en").slice(0, 2)] || TEXTES.en;
    const { History, NativeAPI, FocusMainWindowAPI } = Spicetify.Platform;
    const racine = document.documentElement;
    const $ = s => document.querySelector(s);
    const menage = [];
    const creer = (balise, props = {}, ...enfants) => { const e = Object.assign(document.createElement(balise), props); e.append(...enfants); return e; };
    const icone = (nom, classe = "") => { const e = creer("span", { className: "gl-icone " + classe }); e.style.setProperty("--i", `var(--gl-i-${nom})`); return e; };
    const ajouter = (parent, e) => { parent.append(e); menage.push(() => e.remove()); return e; };
    const aller = chemin => { fermerBiblio(); if (History.location.pathname !== chemin) History.push(chemin); };

    // ---- Libellés utilisés par le CSS
    const heure = new Date().getHours();
    const libelles = { bonjour: heure >= 5 && heure < 12 ? t.matin : heure >= 12 && heure < 18 ? t.jour : t.soir, "l-artiste": t.artiste, "l-album": t.album, "l-playlist": t.playlist, "l-podcast": t.podcast };
    for (const [nom, texte] of Object.entries(libelles)) { racine.style.setProperty("--gl-" + nom, JSON.stringify(texte)); menage.push(() => racine.style.removeProperty("--gl-" + nom)); }

    // ---- Fond : pochette réduite à 80 px, floutée, couleurs renforcées (mêmes calculs que rustify)
    const fond = ajouter(document.body, creer("div", { id: "gl-fond" }));
    let pochette = "";
    const adresse = uri => uri?.replace("spotify:image:", "https://i.scdn.co/image/");
    async function peindre() {
      const meta = Spicetify.Player.data?.item?.metadata || {};
      const url = adresse(meta.image_url || meta.image_large_url || meta.image_xlarge_url);
      if (!url || url === pochette) return;
      pochette = url;
      try {
        const img = await createImageBitmap(await (await fetch(url)).blob());
        if (url !== pochette) return;
        const M = 12, N = 80, T = N + 2 * M;
        const petit = new OffscreenCanvas(N, N), p = petit.getContext("2d");
        p.imageSmoothingQuality = "high"; p.drawImage(img, 0, 0, N, N);
        const large = new OffscreenCanvas(T, T), l = large.getContext("2d");
        l.drawImage(petit, 0, 0, N, N, 0, 0, T, T);   // bords prolongés pour que le flou ne les assombrisse pas
        l.drawImage(petit, M, M);
        const fin = new OffscreenCanvas(N, N), f = fin.getContext("2d");
        f.filter = "blur(3.2px)"; f.drawImage(large, -M, -M);
        const pixels = f.getImageData(0, 0, N, N), d = pixels.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
          for (let c = 0; c < 3; c++) d[i + c] = lum * 1.12 + (d[i + c] - lum) * 1.62;
          d[i + 3] = 255;
        }
        f.filter = "none"; f.putImageData(pixels, 0, 0);
        // Agrandissement adouci une fois pour toutes : un filtre CSS plein écran coûterait à chaque image affichée
        const G = 320, grand = new OffscreenCanvas(G, G), g = grand.getContext("2d");
        g.imageSmoothingQuality = "high"; g.filter = "blur(3px)"; g.drawImage(fin, -8, -8, G + 16, G + 16);
        const image = URL.createObjectURL(await grand.convertToBlob());
        const couche = creer("div"); couche.style.backgroundImage = `url(${image})`; couche.dataset.image = image;
        const anciennes = [...fond.children];
        fond.append(couche); couche.getBoundingClientRect(); couche.classList.add("gl-visible"); anciennes.forEach(e => e.classList.add("gl-partie")); fond.classList.add("gl-image");
        setTimeout(() => anciennes.forEach(e => { URL.revokeObjectURL(e.dataset.image); e.remove(); }), 1400 * Math.max(1, VITESSES[choix.vitesse]));
      } catch (e) { console.warn("[Glassify] Pochette illisible, nouvel essai dans 5 s.", e); setTimeout(() => { if (url === pochette) pochette = ""; }, 5000); }
    }
    Spicetify.Player.addEventListener("songchange", peindre);
    menage.push(() => Spicetify.Player.removeEventListener("songchange", peindre));
    peindre();

    // ---- Pochette du lecteur : l'ancienne glisse vers la gauche pendant que la nouvelle arrive
    const calme = matchMedia("(prefers-reduced-motion: reduce)");
    const animer = (e, etapes, ms) => e.animate(etapes, { duration: ms * VITESSES[choix.vitesse], easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
    function glisser(image, ancienne) {
      const cadre = image.closest(".main-nowPlayingWidget-coverArt");
      if (!cadre || calme.matches || choix.vitesse === "aucune") return;
      cadre.querySelectorAll(".gl-ancienne").forEach(e => e.remove());
      const trace = creer("div", { className: "gl-ancienne" }); trace.style.backgroundImage = `url("${ancienne}")`; cadre.append(trace);
      animer(trace, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-45%) scale(0.86)" }], 620).onfinish = () => trace.remove();
      animer(image, [{ opacity: 0, transform: "translateX(45%) scale(0.86)" }, { opacity: 1, transform: "none" }], 620);
      const texte = $(".main-nowPlayingWidget-trackInfo");
      if (texte) animer(texte, [{ opacity: 0, transform: "translateX(12px)" }, { opacity: 1, transform: "none" }], 480);
    }
    const SELECTEUR_POCHETTE = ".main-nowPlayingWidget-coverArt img";
    const zoneLecteur = $(".Root__now-playing-bar");
    let affichee = $(SELECTEUR_POCHETTE)?.src || "";
    const guetteurPochette = new MutationObserver(() => {
      const image = $(SELECTEUR_POCHETTE), suivante = image?.src;
      if (!suivante || suivante === affichee) return;
      const ancienne = affichee; affichee = suivante;
      if (ancienne) glisser(image, ancienne);
    });
    if (zoneLecteur) guetteurPochette.observe(zoneLecteur, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
    menage.push(() => guetteurPochette.disconnect());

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
    }

    // ---- Barre latérale
    const barre = $("#Desktop_LeftSidebar_Id");
    const boutonsBiblio = () => [...document.querySelectorAll(".main-yourLibraryX-headerContent > div:last-child > button")];
    const agrandie = () => racine.classList.contains("gl-agrandie");
    const basculerBiblio = () => boutonsBiblio().at(-1)?.click();
    const fermerBiblio = () => { if (agrandie()) basculerBiblio(); };
    const LIENS = [
      ["Home", t.accueil, () => aller("/"), c => c === "/"],
      ["Search", t.recherche, () => { aller("/search"); $(".main-globalNav-searchInputContainer input")?.focus(); }, c => c.startsWith("/search")],
      ["Library", t.votre, () => { if (!agrandie()) { copierListe(); basculerBiblio(); } }, () => false],
      ["Heart", t.likes, () => aller("/collection/tracks"), c => c === "/collection/tracks"],
      ["Clock", t.recents, () => aller("/history"), c => c === "/history"],
      ["Folder", t.locaux, () => aller("/collection/local-files"), c => c === "/collection/local-files"],
    ];
    const lien = ([nom, texte, action], i) => {
      const b = creer("button", { className: "gl-lien", title: texte, onclick: action }, icone(nom, nom === "Heart" ? "gl-coeur" : ""), creer("span", { textContent: texte }));
      if (i !== undefined) b.style.top = `calc(75px + var(--gl-pas) * ${i})`;
      return b;
    };
    const boutons = LIENS.map(lien);
    const reglages = Object.assign(lien(["Gear", t.reglages, () => aller("/preferences")]), { id: "gl-reglages" });
    const copie = creer("div", { id: "gl-copie" });
    const plier = creer("button", { id: "gl-plier", title: t.plier, onclick: () => $(".main-yourLibraryX-collapseButton button")?.click() }, icone("ChevronLeft"));
    const panneau = creer("div", { id: "gl-panneau" }, creer("h1", { textContent: t.biblio }), plier, ...boutons, creer("div", { id: "gl-trait" }), creer("div", { id: "gl-epingles", textContent: t.epingles }), copie, reglages);
    barre.prepend(panneau); menage.push(() => panneau.remove());

    // Quand la bibliothèque s'agrandit, sa liste quitte le panneau : on en garde une copie cliquable
    function copierListe() {
      copie.replaceChildren(...[...document.querySelectorAll(".main-yourLibraryX-listItem")].map(ligne => {
        const uri = ligne.querySelector('[id^="onClickHint"]')?.id.replace("onClickHint", "") || "";
        const nom = ligne.querySelector('[data-encore-id="listRowTitle"]')?.textContent;
        const image = ligne.querySelector("img")?.src;
        const chemin = Spicetify.URI.isValid?.(uri) === false ? null : Spicetify.URI.fromString?.(uri)?.toURLPath?.(true);
        if (!nom || !chemin) return "";
        return creer("button", { className: "gl-ligne" + (uri.includes(":artist:") ? " gl-rond" : ""), title: nom, onclick: () => aller(chemin) }, image ? creer("img", { src: image, alt: "" }) : icone("Folder"), creer("span", { textContent: nom }));
      }));
    }

    // ---- Panneau de réglages Glassify : ouvert depuis la barre latérale ou le nom « Glassify » en haut à gauche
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
    const segments = Object.keys(VITESSES).map(v => { const b = option("gl-segment", t.vitesses[v], () => regler({ vitesse: v }), () => choix.vitesse === v); b.textContent = t.vitesses[v]; return b; });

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
      groupe(t.animations, creer("div", { className: "gl-segments" }, ...segments)),
      creer("button", { type: "button", className: "gl-origine", textContent: t.origine, onclick: () => regler(PAR_DEFAUT) })));
    parametres.addEventListener("click", e => { if (e.target === parametres) fermerParametres(); });
    const ouvrirParametres = () => { actualiserParametres(); if (!parametres.open) parametres.showModal(); };

    const raccourciParametres = creer("button", { id: "gl-apparence", title: t.apparence, onclick: ouvrirParametres }, icone("Sliders"));
    raccourciParametres.setAttribute("aria-label", t.apparence);
    panneau.append(raccourciParametres);
    const nomTheme = $("#gl-titre > button");
    nomTheme.onclick = ouvrirParametres; nomTheme.title = t.apparence;

    // ---- Bouton "En cours de lecture" du lecteur (ouvre le panneau officiel, comme un clic sur la pochette)
    const details = creer("button", { id: "gl-details", title: t.details, onclick: () => $('[data-testid="cover-art-button"]')?.click() }, icone("Info"));
    details.setAttribute("aria-label", t.details); menage.push(() => details.remove());

    // Spotify ouvre ce panneau tout seul au lancement d'un titre ; dans rustify il ne s'ouvre qu'à la demande.
    // On ne le referme que s'il s'est ouvert sans clic sur un de ses boutons, et jamais pendant une publicité.
    const OUVREURS = '.main-nowPlayingBar-extraControls, .main-nowPlayingBar-left, .Root__right-sidebar, [data-testid="cover-art-button"]';
    let demande = 0, etaitOuvert = false;
    const noter = e => { if (e.isTrusted && e.target.closest?.(OUVREURS)) demande = Date.now(); };
    document.addEventListener("click", noter, true); menage.push(() => document.removeEventListener("click", noter, true));
    function surveillerPanneau() {
      const ouvert = !!$(".Root__right-sidebar-expanded .main-nowPlayingView-panel");
      const pub = Spicetify.Player.data?.item?.type === "ad" || Spicetify.Player.data?.item?.uri?.startsWith("spotify:ad:");
      if (ouvert && !etaitOuvert && !pub && Date.now() - demande > 2000) { $('[data-testid="cover-art-button"]')?.click(); return; }
      etaitOuvert = ouvert;
    }

    // ---- Menu du profil : le menu est marqué dès sa création, avant son affichage, et le reste jusqu'à sa fermeture.
    // Le CSS masque alors le fil d'actualités sans dépendre des clics.
    const reconnaitreProfil = calque => {
      const bouton = $(".main-userWidget-box");
      const menu = calque.querySelector('[role="menu"]');
      if (!bouton || !menu) return false;
      const nom = menu.getAttribute("aria-label");
      if (nom ? nom === bouton.getAttribute("aria-label") : bouton.getAttribute("aria-expanded") === "true") calque.setAttribute("data-gl-menu", "profil");
      return true;
    };
    const suivreCalque = calque => {
      if (!calque.matches?.("[data-tippy-root]") || reconnaitreProfil(calque)) return;
      if (calque.querySelector('[role="tooltip"]')) return;
      // Contenu pas encore là : on attend le menu, puis on s'arrête
      const attenteMenu = new MutationObserver(() => { if (!calque.isConnected || reconnaitreProfil(calque)) attenteMenu.disconnect(); });
      attenteMenu.observe(calque, { childList: true, subtree: true });
    };
    const guetteurMenus = new MutationObserver(liste => liste.forEach(m => m.addedNodes.forEach(suivreCalque)));
    guetteurMenus.observe(document.body, { childList: true });
    menage.push(() => guetteurMenus.disconnect());
    document.querySelectorAll("body > [data-tippy-root]").forEach(suivreCalque);

    // ---- Portrait de l'artiste : rustify montre sa photo ronde au lieu du grand bandeau
    const portraits = new Map();
    async function photo(id) {
      if (portraits.has(id)) return portraits.get(id);
      let url = null;
      try {
        const def = Spicetify.GraphQL.Definitions.queryArtistOverview;
        const r = await Spicetify.GraphQL.Request(def, { uri: "spotify:artist:" + id, locale: "", includePrerelease: false, preReleaseV2: false });
        const s = r?.data?.artistUnion?.visuals?.avatarImage?.sources || [];
        url = s.sort((a, b) => (b.width || 0) - (a.width || 0))[0]?.url || null;
      } catch (e) { console.warn("[Glassify] Photo de l'artiste indisponible.", e); }
      portraits.set(id, url); return url;
    }
    async function portrait() {
      const id = History.location.pathname.match(/^\/artist\/([A-Za-z0-9]+)/)?.[1];
      const zone = $('[data-testid="artist-page"] .main-entityHeader-contentWrapper');
      if (!id || !zone) return;
      let e = $("#gl-portrait");
      if (e?.dataset.id === id && e.parentElement === zone) return;
      e?.remove();
      e = creer("div", { id: "gl-portrait" }); e.dataset.id = id; zone.prepend(e);
      const url = await photo(id) || $('[data-testid="background-image"]')?.style.backgroundImage.slice(5, -2);
      if (url) e.style.backgroundImage = `url("${url}")`;
    }
    menage.push(() => $("#gl-portrait")?.remove());

    // ---- Paroles en grand et plein écran : pochette, titre et état de chaque ligne de paroles
    const cadreCine = creer("div", { className: "gl-cadre" });
    const titreCine = creer("strong"), artisteCine = creer("span");
    const cine = ajouter(grille, creer("div", { id: "gl-cine" }, cadreCine, creer("div", { className: "gl-legende" }, titreCine, artisteCine)));
    cine.setAttribute("aria-hidden", "true");   // le lecteur annonce déjà le titre
    let imageCine = "";

    function remplirCine() {
      const meta = Spicetify.Player.data?.item?.metadata || {};
      const url = adresse(meta.image_xlarge_url || meta.image_large_url || meta.image_url) || "";
      const artistes = Object.keys(meta).filter(c => /^artist_name(:\d+)?$/.test(c)).map(c => meta[c]).join(", ") || meta.show_name || "";
      if (titreCine.textContent !== (meta.title || "")) titreCine.textContent = meta.title || "";
      if (artisteCine.textContent !== artistes) artisteCine.textContent = artistes;
      if (url === imageCine) return;
      imageCine = url;
      const anciennes = [...cadreCine.children];
      const image = creer("img", { src: url, alt: "" });
      const montrer = () => {
        if (url !== imageCine) return;
        cadreCine.append(image);
        const retirer = () => anciennes.forEach(e => e.remove());
        if (!anciennes.length || calme.matches || choix.vitesse === "aucune") return retirer();
        anciennes.forEach(e => animer(e, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-18%) scale(0.94)" }], 700));
        animer(image, [{ opacity: 0, transform: "translateX(18%) scale(0.94)" }, { opacity: 1, transform: "none" }], 700).onfinish = retirer;
      };
      image.decode().then(montrer, () => { if (url === imageCine) imageCine = ""; });
    }

    // Spotify change la classe d'une ligne selon son état, avec des noms illisibles qui varient d'une version à l'autre.
    // On lit donc une fois la couleur que donne chaque classe : seule la ligne chantée prend « --lyrics-color-active ».
    const etatsLignes = new Map();
    function estChantee(ligne) {
      if (!etatsLignes.has(ligne.className)) {
        const essai = ligne.cloneNode(false);
        essai.style.cssText = "transition: none !important; position: absolute; visibility: hidden; --lyrics-color-active: rgb(1, 2, 3) !important; --lyrics-color-inactive: red !important; --lyrics-color-passed: red !important;";
        ligne.after(essai);
        etatsLignes.set(ligne.className, getComputedStyle(essai).color === "rgb(1, 2, 3)");
        essai.remove();
      }
      return etatsLignes.get(ligne.className);
    }
    function marquerLignes(lignes) {
      // Paroles non synchronisées : toutes les lignes ont le même état, on les laisse nettes
      const chantee = new Set(lignes.map(l => l.className)).size > 1 ? lignes.findIndex(estChantee) : -1;
      lignes.forEach((l, i) => {
        const v = chantee < 0 ? "nette" : String(Math.min(4, Math.abs(i - chantee)));
        if (l.getAttribute("data-gl-ligne") !== v) l.setAttribute("data-gl-ligne", v);
      });
    }

    function actualiserCinema() {
      const zone = $(".Root__cinema-view");
      let vue = "";
      if (zone) {
        remplirCine();
        const lignes = [...zone.querySelectorAll(".lyrics-lyricsContent-text")].map(e => e.parentElement);
        const cle = imageCine.slice(-24);
        if (lignes.length) { vue = "paroles"; marquerLignes(lignes); }
        else if (cle && [...zone.querySelectorAll(".main-actionBar-ActionBarContainer > div > div:first-child img")].some(i => i.src.endsWith(cle))) vue = "pochette";
        else vue = "autre";
      }
      if ((racine.getAttribute("data-gl-vue") || "") !== vue) vue ? racine.setAttribute("data-gl-vue", vue) : racine.removeAttribute("data-gl-vue");
    }
    menage.push(() => racine.removeAttribute("data-gl-vue"));

    // Molette dans les paroles : tout redevient net le temps de lire
    let finLecture = 0;
    const lireParoles = e => {
      if (!e.target.closest?.(".Root__cinema-view")) return;
      poser(racine, "gl-lecture-libre", true);
      clearTimeout(finLecture); finLecture = setTimeout(() => poser(racine, "gl-lecture-libre", false), 3500);
    };
    document.addEventListener("wheel", lireParoles, { passive: true });

    // Plein écran : les commandes s'effacent quand la souris ne bouge plus
    const DELAI_INACTIF = 2600;
    let finActivite = 0, derniereSouris = "";
    const bouger = e => {
      if (!racine.classList.contains("fullscreen")) { if (finActivite) { clearTimeout(finActivite); finActivite = 0; poser(racine, "gl-inactif", false); } return; }
      // Chromium renvoie un mouvement immobile quand la page change sous la souris
      if (e?.type === "mousemove") { const ici = e.screenX + "," + e.screenY; if (ici === derniereSouris) return; derniereSouris = ici; }
      poser(racine, "gl-inactif", false);
      clearTimeout(finActivite);
      finActivite = setTimeout(() => { if (!document.querySelector('[role="menu"], dialog[open], .playback-progressbar:active')) poser(racine, "gl-inactif", true); else bouger(); }, DELAI_INACTIF);
    };
    const GESTES = ["mousemove", "mousedown", "keydown", "wheel"];
    GESTES.forEach(g => document.addEventListener(g, bouger, { passive: true, capture: true }));
    const guetteurEcran = new MutationObserver(() => { if (racine.classList.contains("fullscreen") !== !!finActivite) bouger(); });
    guetteurEcran.observe(racine, { attributes: true, attributeFilter: ["class"] });
    menage.push(() => {
      document.removeEventListener("wheel", lireParoles); GESTES.forEach(g => document.removeEventListener(g, bouger, { capture: true }));
      guetteurEcran.disconnect(); clearTimeout(finLecture); clearTimeout(finActivite);
    });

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

    // ---- Marqueurs « data-gl » : remplacent les sélecteurs :has(), qui font recalculer toute la page au moindre survol
    // Un attribut plutôt qu'une classe : React réécrit les classes, pas les attributs qu'il ne connaît pas.
    const CARTE = ".main-card-cardContainer";
    const parent = e => e.parentElement;
    const lie = (type, zone) => [zone + ` [id*="spotify:${type}:"]`, e => e.closest(zone)];
    const raccourci = type => [`.view-homeShortcutsGrid-shortcut a[href*="/${type}/"]`, e => e.closest(".view-homeShortcutsGrid-shortcut")];
    const enfantDe = zone => e => { while (e && !e.parentElement?.matches(zone)) e = e.parentElement; return e; };
    const MARQUES = [
      ["raccourcis", ".view-homeShortcutsGrid-grid", enfantDe(".main-gridContainer-homepageContent")],
      ["artiste", ...raccourci("artist")], ["album", ...raccourci("album")], ["podcast", ...raccourci("show")], ["podcast", ...raccourci("episode")],
      ["artiste", ...lie("artist", CARTE)], ["artiste", ...lie("user", CARTE)], ["artiste", ...lie("artist", ".main-yourLibraryX-listItem")],
      ["porte-carte", `[data-testid="component-shelf"] div > ${CARTE}`, parent],
      ["prefixe", '[data-testid="component-shelf"] > div:first-child p.gl-prefixe', parent],
      ["fleches", ".search-searchCategory-carouselButton", e => e.closest('[data-testid="component-shelf"]')],
      ["grille-cartes", `.main-shelf-shelfGrid > ${CARTE}, .main-shelf-shelfGrid > * ${CARTE}`, e => e.closest(".main-shelf-shelfGrid")],
      ["liste", '[data-testid="artist-page"] .main-trackList-trackList', enfantDe(".main-gridContainer-gridContainer")],
      ["filtres", '#main-view .contentSpacing > .search-searchCategory-contentArea [data-encore-id="chip"]', e => e.closest(".search-searchCategory-contentArea").parentElement.parentElement],
      ["date", '.main-entityHeader-metaData [data-testid="release-date"]', e => e.closest(".main-entityHeader-metaData")],
      ["badge", '.main-entityHeader-headerText span > [data-encore-id="verifiedBadge"]', parent],
      ["actions", "div > .main-actionBar-ActionBarContainer", parent],
      ["colonne", ".Root__cinema-view .lyrics-lyricsContent-text", e => parent(parent(parent(e)))],
      ["ouvert", ".Root__right-sidebar > .Root__right-sidebar-expanded", parent],
    ];

    // Icônes qui changent dans un même bouton : on les reconnaît au début de leur tracé.
    const DESSINS = [["play", "M3 1.713"], ["play", "m7.05 3.606"], ["pause", "M2.7 1a"], ["pause", "M5.7 3a"], ["volume", "M11.5 13.614"], ["muted", "M13.86 5.47"], ["added", "M0 8a8"], ["added", "M1 12C1"]];
    const BOUTONS_ICONES = '[data-testid="control-button-playpause"] svg, .main-playButton-PlayButton > [data-encore-id="buttonPrimary"] svg, .main-trackList-rowImagePlayButton svg, #volume-icon, ' +
      '.main-nowPlayingBar-left [data-testid="now-playing-widget-v2"] > div:last-child button svg, .main-trackList-rowSectionEnd > button:first-child svg';

    let marques = new Map();
    function marquer() {
      const suivantes = new Map();
      for (const [nom, selecteur, cible] of MARQUES) for (const e of document.querySelectorAll(selecteur)) {
        const c = cible(e);
        if (c) suivantes.set(c, (suivantes.get(c) || new Set()).add(nom));
      }
      for (const svg of document.querySelectorAll(BOUTONS_ICONES)) {
        const traces = [...svg.querySelectorAll("path")].map(p => p.getAttribute("d") || "");
        const nom = DESSINS.find(([, debut]) => traces.some(d => d.startsWith(debut)))?.[0];
        if (nom) suivantes.set(svg, new Set([nom]));
      }
      for (const e of marques.keys()) if (!suivantes.has(e)) e.removeAttribute("data-gl");
      for (const [e, noms] of suivantes) { const v = [...noms].join(" "); if (e.getAttribute("data-gl") !== v) e.setAttribute("data-gl", v); }
      marques = suivantes;
    }
    menage.push(() => marques.forEach((_, e) => e.removeAttribute("data-gl")));

    // ---- Suivi léger de l'interface : une mise à jour par image affichée, au plus
    const poser = (e, classe, etat) => { if (e && e.classList.contains(classe) !== etat) e.classList.toggle(classe, etat); };
    function actualiser() {
      const chemin = History.location.pathname;
      const ouverte = !$(".main-yourLibraryX-collapseButton button") && boutonsBiblio().length > 1;
      poser(racine, "gl-agrandie", ouverte);
      poser(racine, "gl-repliee", !ouverte && parseFloat(barre.style.getPropertyValue("--left-sidebar-width")) <= 80);
      boutons.forEach((b, i) => poser(b, "gl-actif", ouverte ? i === 2 : LIENS[i][3](chemin)));
      poser(racine, "gl-paroles", !!$(".Root__top-container > .Root__cinema-view"));
      poser(reglages, "gl-actif", !ouverte && chemin === "/preferences");
      const controles = $(".main-nowPlayingBar-extraControls");
      if (controles && details.parentElement !== controles) controles.append(details);
      poser(details, "gl-ouvert", !!$(".Root__right-sidebar-expanded .main-nowPlayingView-panel"));
      // "Conçu pour " + "Prénom" : Spotify coupe ces titres en deux, rustify les affiche d'un seul tenant
      document.querySelectorAll('[data-testid="component-shelf"] > div:first-child p[data-encore-id="listRowTitle"]').forEach(p => poser(p, "gl-prefixe", /\s$/.test(p.textContent)));
      const uri = Spicetify.Player.data?.item?.uri;
      const nomEnCours = Spicetify.Player.data?.item?.metadata?.title;
      if (uri) document.querySelectorAll(".main-trackList-trackListRow").forEach(l => {
        const a = l.querySelector('a[href*="/track/"]');
        const meme = a ? a.getAttribute("href").includes(uri.split(":").pop()) : l.querySelector(".main-trackList-rowMainContentTitle")?.textContent === nomEnCours;
        poser(l, "gl-en-cours", !!meme);
      });
      surveillerPanneau(); portrait(); actualiserCinema(); marquer(); mesurer();
      peindre();   // au démarrage, le titre en cours arrive après l'interface ; sans effet si la pochette n'a pas changé
    }
    let prevu = false, arrete = false;
    menage.push(() => { arrete = true; });
    const planifier = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; if (!arrete) actualiser(); }); } };
    const guetteur = new MutationObserver(planifier);
    // "style" n'est suivi que sur la barre latérale : la barre de progression le change en permanence
    guetteur.observe(grille, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "d", "id", "href"] });
    guetteur.observe(barre, { attributes: true, attributeFilter: ["style"] });
    menage.push(() => guetteur.disconnect(), History.listen(planifier));
    Spicetify.Player.addEventListener("songchange", planifier);
    menage.push(() => Spicetify.Player.removeEventListener("songchange", planifier));
    addEventListener("resize", planifier); menage.push(() => removeEventListener("resize", planifier));
    actualiser();

    window.__glassify = { arreter() { menage.splice(0).forEach(f => { try { f?.(); } catch {} }); racine.classList.remove("gl-agrandie", "gl-repliee", "gl-paroles", "gl-inactif", "gl-lecture-libre"); delete window.__glassify; } };
    Spicetify.showNotification(t.pret);
  }
})();
