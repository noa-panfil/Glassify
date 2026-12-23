// Glassify : complète user.css avec ce que le CSS seul ne sait pas faire.
// Interface d'origine : https://github.com/Davidonchik/rustify (MIT, Copyright (c) 2026 Rustify contributors)
// Aucune fonction ajoutée à Spotify : chaque bouton appelle une page ou une commande déjà présente.
(function glassify() {
  "use strict";
  const DEBUT = Date.now();

  // Si on relance le script sans recharger Spotify, on retire d'abord l'ancienne version.
  window.__glassify?.arreter();

  const TEXTES = {
    fr: { matin: "Bonjour", jour: "Bonjour", soir: "Bonsoir", biblio: "Bibliothèque", accueil: "Accueil", recherche: "Rechercher", votre: "Votre bibliothèque", likes: "Titres likés", recents: "Récents", locaux: "Fichiers locaux", epingles: "Enregistrés", reglages: "Préférences", plier: "Réduire la barre", deplier: "Ouvrir la barre", details: "En cours de lecture", artiste: "Artiste", album: "Album", playlist: "Playlist", podcast: "Podcast", reduire: "Réduire la fenêtre", agrandir: "Agrandir la fenêtre", fermer: "Fermer la fenêtre", pret: "Thème chargé", apparence: "Apparence de Glassify", theme: "Thème", themes: { violet: "Violet", nuit: "Bleu nuit", noir: "Noir pur", clair: "Clair" }, couleur: "Couleur", couleurTheme: "Couleur du thème", autreCouleur: "Autre couleur", verre: "Verre", flou: "Flou", opacite: "Opacité", arrondis: "Arrondis", logo: "Taille du logo", logos: { petit: "Petit", normal: "Normal", moyen: "Moyen", grand: "Grand" }, animations: "Animations", vitesses: { aucune: "Aucune", lente: "Lentes", normale: "Normales", rapide: "Rapides" }, origine: "Rétablir les réglages d'origine", fermerPanneau: "Fermer" },
    en: { matin: "Good morning", jour: "Good afternoon", soir: "Good evening", biblio: "Library", accueil: "Home", recherche: "Search", votre: "Your Library", likes: "Liked Songs", recents: "Recents", locaux: "Local Files", epingles: "Saved", reglages: "Settings", plier: "Collapse sidebar", deplier: "Expand sidebar", details: "Now Playing", artiste: "Artist", album: "Album", playlist: "Playlist", podcast: "Podcast", reduire: "Minimize window", agrandir: "Maximize window", fermer: "Close window", pret: "Theme loaded", apparence: "Glassify appearance", theme: "Theme", themes: { violet: "Violet", nuit: "Midnight", noir: "Black", clair: "Light" }, couleur: "Color", couleurTheme: "Theme color", autreCouleur: "Custom color", verre: "Glass", flou: "Blur", opacite: "Opacity", arrondis: "Corner radius", logo: "Logo size", logos: { petit: "Small", normal: "Normal", moyen: "Medium", grand: "Large" }, animations: "Animations", vitesses: { aucune: "Off", lente: "Slow", normale: "Normal", rapide: "Fast" }, origine: "Restore defaults", fermerPanneau: "Close" },
  };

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

  const pret = () => window.Spicetify?.Platform?.History && Spicetify.Player && Spicetify.showNotification &&
    document.querySelector("#global-nav-bar") && document.querySelector("#main-view") && document.querySelector("#Desktop_LeftSidebar_Id");

  const attente = setInterval(() => {
    if (pret()) { clearInterval(attente); demarrer(); }
    else if (Date.now() - DEBUT > 30000) { clearInterval(attente); console.warn("[Glassify] Spicetify ou l'interface ne sont pas prêts après 30 s."); }
  }, 200);

  function demarrer() {
    const t = TEXTES[(Spicetify.Locale?.getLocale?.() || "en").slice(0, 2)] || TEXTES.en;
    const { History, NativeAPI, FocusMainWindowAPI, ControlMessageAPI } = Spicetify.Platform;
    const racine = document.documentElement;
    const $ = s => document.querySelector(s);
    const menage = [];
    const creer = (balise, props = {}, ...enfants) => { const e = Object.assign(document.createElement(balise), props); e.append(...enfants); return e; };
    const icone = (nom, classe = "") => { const e = creer("span", { className: "gl-icone " + classe }); e.style.setProperty("--i", `var(--gl-i-${nom})`); return e; };
    const ajouter = (parent, e) => { parent.append(e); menage.push(() => e.remove()); return e; };
    const aller = chemin => { if (History.location.pathname !== chemin) History.push(chemin); fermerBiblio(); };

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

    // ---- Mini-lecteur : une fenêtre à part, à laquelle on donne les mêmes couleurs et le même fond
    const STYLE_MINI = ":root {\n--gl-rose: #ff83ac;                 \n--gl-flou: 32px;\n--gl-saturation: 1.6;\n--gl-largeur: clamp(216px, 18.4vw, 284px);  \n--gl-tiroir: clamp(314px, 28vw, 460px);     \n--gl-lecteur-max: 100%;                      \n--gl-arrondi: 30px;                          \n--gl-arrondi-lecteur: 33px;\n--gl-arrondi-tiroir: 28px;\n--gl-survol: calc(80ms * var(--gl-duree));                           \n--gl-courbe: 1;                              \n--gl-duree: 1;                               \n--gl-voir-mini-lecteur: grid;\n--gl-voir-apercu-artiste: none;\n--gl-police: \"Inter\", \"Segoe UI Variable Text\", \"Segoe UI Variable\", \"Segoe UI\", system-ui, sans-serif;\n}\n:root {\n--gl-texte: #faf9ff;\n--gl-texte-2: #b9b7cb;              \n--gl-texte-3: #9896af;              \n--gl-accent-choisi: #c0adff;\n--gl-accent: oklch(from var(--gl-accent-choisi) max(l, 0.7) c h);\n--gl-lecture-debut: var(--gl-texte);           \n--gl-lecture-fin: color-mix(in oklab, var(--gl-accent) 60%, white);\n--gl-encre: oklch(from var(--gl-accent) 0.21 min(c, 0.07) h);\n--gl-lumiere: 255 255 255;          \n--gl-logo: 255 255 255;             \n--gl-badge: #c5f0c9;                \n--gl-opacite: 0.57;                 \n--gl-teinte: rgb(37 37 38 / var(--gl-opacite));\n--gl-menu: rgb(32 31 37 / 0.72);\n--gl-menu-plein: rgb(30 29 38 / 0.97);\n--gl-pouce: #fff;                   \n--gl-vide: linear-gradient(147deg, #50496d, #211e32);    \n--gl-uni: #090911;\n--gl-base: linear-gradient(166deg, #211c38, #090911);\n--gl-halo: 154 96 172;\n--gl-voile: 8 7 20;\n--gl-voile-haut: 0.48;\n--gl-voile-bas: 0.75;\n}\nhtml[data-gl-theme=\"nuit\"] {\n--gl-texte: #f5f9ff;\n--gl-texte-2: #aebbd2;\n--gl-texte-3: #8795b0;\n--gl-accent-choisi: #86b6ff;\n--gl-teinte: rgb(20 32 58 / var(--gl-opacite));\n--gl-menu: rgb(18 27 48 / 0.78);\n--gl-menu-plein: rgb(17 25 44 / 0.97);\n--gl-vide: linear-gradient(147deg, #3b5179, #16213a);\n--gl-uni: #050b18;\n--gl-base: linear-gradient(166deg, #12284f, #050b18);\n--gl-halo: 62 112 196;\n--gl-voile: 5 16 42;\n--gl-voile-haut: 0.62;\n--gl-voile-bas: 0.84;\n}\nhtml[data-gl-theme=\"noir\"] {\n--gl-texte: #f7f7f8;\n--gl-texte-2: #b0b0b6;\n--gl-texte-3: #8b8b92;\n--gl-accent-choisi: #dcdce4;\n--gl-opacite: 0.66;\n--gl-teinte: rgb(17 17 18 / var(--gl-opacite));\n--gl-menu: rgb(18 18 19 / 0.82);\n--gl-menu-plein: rgb(16 16 17 / 0.98);\n--gl-vide: linear-gradient(147deg, #3a3a3e, #161618);\n--gl-uni: #000;\n--gl-base: #000;\n--gl-halo: 0 0 0;\n--gl-voile: 0 0 0;\n--gl-voile-haut: 0.9;\n--gl-voile-bas: 0.97;\n}\nhtml[data-gl-theme=\"clair\"] {\ncolor-scheme: light;\n--gl-texte: #1c1730;\n--gl-texte-2: #544e6b;\n--gl-texte-3: #6d6785;\n--gl-accent-choisi: #6a45d8;\n--gl-accent: oklch(from var(--gl-accent-choisi) min(l, 0.52) c h);\n--gl-lecture-debut: oklch(from var(--gl-accent) calc(l + 0.1) c h);\n--gl-lecture-fin: var(--gl-accent);\n--gl-encre: #fff;\n--gl-rose: #e5366f;\n--gl-lumiere: 38 26 84;\n--gl-logo: 84 58 176;\n--gl-badge: #2f9e58;\n--gl-opacite: 0.58;\n--gl-teinte: rgb(255 255 255 / var(--gl-opacite));\n--gl-menu: rgb(252 251 255 / 0.84);\n--gl-menu-plein: rgb(252 251 255 / 0.98);\n--gl-pouce: var(--gl-accent);\n--gl-vide: linear-gradient(147deg, #d9d3ee, #b9b0d8);\n--gl-uni: #efecf7;\n--gl-base: linear-gradient(166deg, #f6f3ff, #dcd6ee);\n--gl-halo: 190 165 255;\n--gl-voile: 246 244 252;\n--gl-voile-haut: 0.66;\n--gl-voile-bas: 0.8;\n}\nhtml[data-gl-theme=\"clair\"] {\n--spice-text: #1c1730 !important; --spice-rgb-text: 28, 23, 48 !important;\n--spice-subtext: #544e6b !important; --spice-rgb-subtext: 84, 78, 107 !important;\n--spice-main: #f4f1fb !important; --spice-rgb-main: 244, 241, 251 !important;\n--spice-sidebar: #f4f1fb !important; --spice-player: #f4f1fb !important;\n--spice-highlight: #e4dff2 !important; --spice-main-elevated: #fbfaff !important; --spice-card: #ebe7f6 !important;\n--spice-highlight-elevated: #e4dff2 !important; --spice-tab-active: #e4dff2 !important;\n--spice-selected-row: #544e6b !important; --spice-rgb-selected-row: 84, 78, 107 !important;\n--spice-button-disabled: #a49dbb !important; --spice-misc: #6d6785 !important;\n}\nhtml[data-gl-theme=\"clair\"] :is(.encore-dark-theme, .encore-dark-theme .encore-base-set) {\n--essential-base: var(--gl-texte); --essential-subdued: var(--gl-texte-3);\n--background-elevated-base: #fbfaff; --background-elevated-highlight: #efebf9;\n--background-tinted-base: rgb(38 26 84 / 0.07); --background-tinted-highlight: rgb(38 26 84 / 0.11);\n}\n:root { --gl-ressort: cubic-bezier(0.22, 1, 0.36, 1); --gl-coins: superellipse(1.5); --encore-body-font-stack: var(--gl-police); --encore-title-font-stack: var(--gl-police); }\nhtml, body { background: var(--gl-uni) !important; }\nbody { font-family: var(--gl-police); }\n.encore-small-devices-theme { position: relative; z-index: 1; background: none !important; --background-base: transparent; --text-base: var(--gl-texte); --text-subdued: var(--gl-texte-2); --essential-base: var(--gl-texte); --essential-subdued: var(--gl-texte-2); }\n.encore-small-devices-theme > div, .encore-small-devices-theme > div > div:not([data-testid]), [data-testid=\"pip-hover-element\"], [data-testid=\"pip-hover-element\"]::before, [data-testid=\"pip-hover-element\"] div { background: none !important; }\n#gl-fond-mini { position: fixed; inset: 0; z-index: 0; background: var(--gl-base); }\n#gl-fond-mini > div { position: absolute; inset: 0; background: center / cover; opacity: 0; transition: opacity calc(900ms * var(--gl-duree)) ease-in-out; }\n#gl-fond-mini > div.gl-visible { opacity: 1; }\n#gl-fond-mini::after { content: \"\"; position: absolute; inset: 0; background: linear-gradient(188deg, rgb(var(--gl-voile) / var(--gl-voile-haut)), rgb(var(--gl-voile) / var(--gl-voile-bas))); }\n[data-testid=\"pip-hover-element\"] img { border-radius: calc(calc(22px * 1.35) * var(--gl-courbe)) !important; corner-shape: var(--gl-coins); box-shadow: 0 10px 30px rgb(0 0 0 / 0.4); }\n.encore-small-devices-theme a { color: inherit !important; }\n.encore-small-devices-theme .encore-internal-color-text-subdued { color: var(--gl-texte-2) !important; }\n[data-testid=\"context-item-info-title\"] { color: var(--gl-texte) !important; font-weight: 700; }\n[data-testid=\"context-item-info-subtitles\"] { color: var(--gl-texte-2) !important; }\n.encore-small-devices-theme > div > div:first-child svg { color: var(--gl-texte-2) !important; fill: currentColor; }\n[data-testid=\"document-pip-hover-element\"] { border-radius: calc(calc(20px * 1.35) * var(--gl-courbe)) !important; corner-shape: var(--gl-coins); overflow: hidden; background: var(--gl-teinte) !important; backdrop-filter: blur(18px) saturate(var(--gl-saturation)); box-shadow: inset 0 -1px 0 rgb(255 255 255 / 0.3), inset 0 0 1.5px rgb(255 255 255 / 0.2); --text-base: var(--gl-texte); --text-subdued: var(--gl-texte-2); --essential-base: var(--gl-texte); --essential-subdued: var(--gl-texte-2); }\n[data-testid=\"document-pip-hover-element\"] div:not([class*=\"progress\"]) { background: none !important; }\n[data-testid=\"document-pip-player-controls\"] button { border-radius: 50%; color: var(--gl-texte-2) !important; transition: background-color var(--gl-survol), color var(--gl-survol); }\n[data-testid=\"document-pip-player-controls\"] button:hover { color: var(--gl-texte) !important; }\n[data-testid=\"document-pip-player-controls\"] button[class*=\"bright-accent\"] { color: var(--gl-accent) !important; }\n[data-testid=\"control-button-playpause\"] > span { background: linear-gradient(166deg, var(--gl-lecture-debut), var(--gl-lecture-fin)) !important; color: var(--gl-encre) !important; border-radius: 50%; }\n[data-testid=\"control-button-playpause\"] svg { color: var(--gl-encre) !important; fill: currentColor; }\n.progress-bar { --bg-color: rgb(var(--gl-lumiere) / 0.2) !important; --fg-color: var(--gl-texte) !important; --is-active-fg-color: var(--gl-texte) !important; }\n[data-testid=\"playback-progressbar\"] [data-testid=\"progress-bar-background\"] { transition: scale calc(180ms * var(--gl-duree)) var(--gl-ressort); }\n[data-testid=\"playback-progressbar\"]:hover [data-testid=\"progress-bar-background\"] { scale: 1 1.7; }";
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

    // ---- Barre latérale
    const barre = $("#Desktop_LeftSidebar_Id");
    const boutonsBiblio = () => [...document.querySelectorAll(".main-yourLibraryX-headerContent > div:last-child > button")];
    const agrandie = () => racine.classList.contains("gl-agrandie");
    const boutonPlier = () => $(".main-yourLibraryX-collapseButton button");
    // Barre repliée, Spotify n'a pas de bouton pour agrandir la bibliothèque : le dernier serait "Créer"
    const basculerBiblio = () => { const b = boutonsBiblio(); if (b.length > 1) b.at(-1).click(); };
    const quand = (pret, action, echec, essais = 60) => { if (pret()) action(); else if (essais) requestAnimationFrame(() => quand(pret, action, echec, essais - 1)); else echec(); };
    // Spotify doit déplier la barre pour ouvrir la bibliothèque : Glassify la garde petite à l'écran, et la replie vraiment à la sortie
    let garderPetite = false;
    const lacherPetite = () => { garderPetite = false; planifier(); };
    function ouvrirBiblio() {
      if (agrandie()) return;
      const ouvrir = () => { copierListe(); basculerBiblio(); };
      garderPetite = racine.classList.contains("gl-repliee");
      if (!garderPetite) return ouvrir();
      boutonPlier()?.click();
      quand(() => boutonsBiblio().length > 1, ouvrir, lacherPetite);
    }
    const fermerBiblio = () => { if (agrandie()) basculerBiblio(); };
    const barrePetite = () => parseFloat(barre.style.getPropertyValue("--left-sidebar-width")) <= 80;
    // Appelé dès que la bibliothèque se ferme, par un bouton de Glassify ou de Spotify
    function replierApresBiblio() {
      if (garderPetite) quand(boutonPlier, () => { if (!barrePetite()) boutonPlier().click(); quand(barrePetite, lacherPetite, lacherPetite); }, lacherPetite);
    }
    function plierBarre() {
      if (!agrandie()) return boutonPlier()?.click();
      garderPetite = !garderPetite; planifier();
    }
    const LIENS = [
      ["Home", t.accueil, () => aller("/"), c => c === "/"],
      ["Search", t.recherche, () => aller("/search"), c => c.startsWith("/search")],
      ["Library", t.votre, ouvrirBiblio, () => false],
      ["Heart", t.likes, () => aller("/collection/tracks"), c => c === "/collection/tracks"],
      ["Clock", t.recents, () => aller("/recents"), c => c === "/recents"],
      ["Folder", t.locaux, () => aller("/collection/local-files"), c => c === "/collection/local-files"],
    ];
    const lien = ([nom, texte, action], i) => {
      const b = creer("button", { className: "gl-lien", title: texte, onclick: () => partirVers(b, action) }, icone(nom, nom === "Heart" ? "gl-coeur" : ""), creer("span", { textContent: texte }));
      if (i !== undefined) b.style.top = `calc(75px + var(--gl-pas) * ${i})`;
      return b;
    };
    const boutons = LIENS.map(lien);
    const reglages = Object.assign(lien(["Gear", t.reglages, () => aller("/preferences")]), { id: "gl-reglages" });
    const copie = creer("div", { id: "gl-copie" });
    const plier = creer("button", { id: "gl-plier", title: t.plier, onclick: plierBarre }, icone("ChevronLeft"));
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
        const page = PAGE_DE_LISTE.test(uri);
        const b = creer("button", { className: "gl-ligne" + (uri.includes(":artist:") ? " gl-rond" : ""), title: nom, onclick: () => page ? partirVers(b, () => aller(chemin)) : aller(chemin) }, image ? creer("img", { src: image, alt: "" }) : icone(uri.includes(":playlist:") ? "Disc" : "Folder"), creer("span", { textContent: nom }));
        if (page) b.dataset.glPage = "";
        return b;
      }));
    }

    // ---- Bulle de la barre latérale : une seule case, qui glisse jusqu'au bouton ou à la ligne de la page ouverte
    const bulle = creer("div", { id: "gl-bulle" });
    panneau.prepend(bulle);
    const LIGNE = '[data-encore-id="listRow"]';
    const DUREE_BULLE = 420;
    const ATTENTE_MAX = 1500;
    const PAGE_DE_LISTE = /:(playlist|album|artist|show):/;   // un dossier s'ouvre sur place, les titres likés ont leur bouton
    let cible = null, hauteurBulle = null, effacement = 0;
    let attendue = null, finAttente = 0;

    // Le bouton ou la ligne de la page réellement affichée
    function pageOuverte() {
      if (agrandie()) return boutons[2];
      const chemin = History.location.pathname, i = LIENS.findIndex(l => l[3](chemin));
      if (i >= 0) return boutons[i];
      return chemin === "/preferences" ? reglages : $(`.main-yourLibraryX-listItem[aria-selected="true"] ${LIGNE}`);
    }
    function mesurerCible(e) {
      if (panneau.contains(e) && !copie.contains(e)) return { x: e.offsetLeft, y: e.offsetTop, l: e.offsetWidth, h: e.offsetHeight, visible: true };
      // Ligne de la liste : elle défile, la bulle se cache quand la ligne sort de la zone visible
      const p = panneau.getBoundingClientRect(), r = e.getBoundingClientRect(), zone = (copie.contains(e) ? copie : $(".main-navBar-mainNav")).getBoundingClientRect();
      const milieu = r.top + r.height / 2;
      return { x: r.left - p.left, y: r.top - p.top, l: r.width, h: r.height, visible: milieu > zone.top && milieu < zone.bottom };
    }
    function placerBulle(suivre = false) {
      const ouverte = pageOuverte();
      if (attendue && (attendue === ouverte || !attendue.isConnected || !attendue.offsetParent)) { attendue = null; clearTimeout(finAttente); }
      const e = attendue || ouverte;
      [...boutons, reglages].forEach(b => poser(b, "gl-actif", b === e));
      if (!e) {
        // La ligne de la nouvelle page peut être marquée un peu après : on attend avant d'effacer la bulle
        if (cible && !effacement) effacement = setTimeout(() => { cible = hauteurBulle = null; effacement = 0; poser(bulle, "gl-visible", false); }, 300);
        return;
      }
      clearTimeout(effacement); effacement = 0;
      const nouvelle = e !== cible;
      if (!nouvelle && !suivre && panneau.contains(e)) return;
      const m = mesurerCible(e), y = Math.round(m.y * 10) / 10;
      if (!nouvelle && !suivre && y === hauteurBulle) return;
      const immobile = calme.matches || choix.vitesse === "aucune";
      const glisse = nouvelle && !suivre && !immobile && hauteurBulle !== null && bulle.classList.contains("gl-visible") && m.visible;
      const distance = Math.abs(y - (hauteurBulle ?? y));
      cible = e; hauteurBulle = y;
      poser(bulle, "gl-suit", !glisse);
      // "Rapides" reste assez long pour qu'on voie le mouvement
      const duree = DUREE_BULLE * Math.max(0.8, VITESSES[choix.vitesse]);
      if (glisse) { bulle.style.setProperty("--gl-temps-bulle", `${duree}ms`); bulle.getBoundingClientRect(); }   // part de la position affichée, même en plein mouvement
      const avant = { l: bulle.offsetWidth, h: bulle.offsetHeight };
      Object.assign(bulle.style, { translate: `${m.x}px ${y}px`, width: `${m.l}px`, height: `${m.h}px` });
      poser(bulle, "gl-visible", m.visible);
      if (!glisse) return;
      // Changement de taille joué en transform : contrairement à width, il continue pendant qu'une page se charge
      if (avant.l !== bulle.offsetWidth || avant.h !== bulle.offsetHeight) bulle.animate(
        { transform: [`translate(${(avant.l - m.l) / 2}px, ${(avant.h - m.h) / 2}px) scale(${avant.l / m.l}, ${avant.h / m.h})`, "none"] },
        { duration: duree * 0.6, easing: "ease-out" });
      if (!distance) return;
      // Comme une goutte : elle s'étire au départ, se tasse un peu à l'arrivée, puis reprend sa forme
      const f = Math.min(1, 0.35 + distance / 300);
      bulle.getAnimations().filter(a => a.id === "gl-goutte").forEach(a => a.cancel());
      bulle.animate([
        { scale: "1 1", easing: "ease-out" },
        { scale: `${1 - 0.09 * f} ${1 + 0.38 * f}`, offset: 0.15, easing: "ease-in-out" },
        { scale: `${1 + 0.025 * f} ${1 - 0.07 * f}`, offset: 0.46, easing: "ease-in-out" },
        { scale: "1 1", offset: 0.8 },
        { scale: "1 1" },
      ], { id: "gl-goutte", duration: duree });
    }

    // La bulle part dès l'appui, sans attendre la page. Elle garde sa cible tant que la page n'est pas ouverte.
    function viser(e) {
      attendue = e; clearTimeout(finAttente); finAttente = setTimeout(oublier, ATTENTE_MAX);
      placerBulle();
    }
    function oublier() { clearTimeout(finAttente); if (attendue) { attendue = null; placerBulle(); } }
    // La page change une image plus tard : la charger bloque l'affichage un instant, alors qu'un mouvement déjà lancé continue sans à-coup
    function partirVers(bouton, action) {
      viser(bouton);
      requestAnimationFrame(() => setTimeout(action));
    }
    const appui = e => {
      if (e.button !== 0) return;
      let vise = e.target.closest(".gl-lien, .gl-ligne[data-gl-page]");
      if (!vise && !agrandie() && e.target.closest('[class*="list-row__on-click"]')) {
        const ligne = e.target.closest(LIGNE);
        if (PAGE_DE_LISTE.test(ligne?.querySelector('[id^="onClickHint"]')?.id)) vise = ligne;
      }
      if (!vise) return;
      viser(vise);
      // Relâché ailleurs, ou ligne qu'on déplace : la bulle revient
      let clique = false;
      const clic = c => { clique = vise.contains(c.target); };   // relâché ailleurs, le clic arrive sur un parent
      const fin = () => { removeEventListener("pointerup", fin, true); removeEventListener("pointercancel", fin, true); setTimeout(() => { removeEventListener("click", clic, true); if (!clique && attendue === vise) oublier(); }, 60); };
      addEventListener("click", clic, true); addEventListener("pointerup", fin, true); addEventListener("pointercancel", fin, true);
    };
    barre.addEventListener("pointerdown", appui, true);
    const suivreListe = () => { if (cible && !panneau.contains(cible)) placerBulle(true); };
    barre.addEventListener("scroll", suivreListe, { capture: true, passive: true });
    const tailleBarre = new ResizeObserver(() => placerBulle(true));
    tailleBarre.observe(panneau);
    menage.push(() => { barre.removeEventListener("pointerdown", appui, true); barre.removeEventListener("scroll", suivreListe, { capture: true }); tailleBarre.disconnect(); clearTimeout(effacement); clearTimeout(finAttente); });

    // Bibliothèque : Spotify fond toute la fenêtre, barre comprise, ce qui la dédouble et fige la bulle.
    // On passe directement à la page ; sidebar.css la fait apparaître.
    // Plein écran et paroles : même fondu, qui fige l'image pendant que Windows agrandit la fenêtre. lyrics.css a sa propre arrivée.
    // Les autres fondus de Spotify ne changent pas.
    const FONDUS_PASSES = ["cinema-library", "cinema-npv"];
    if (document.startViewTransition) {
      const origine = document.startViewTransition;
      document.startViewTransition = function (action) {
        if (!FONDUS_PASSES.includes(racine.getAttribute("data-transition"))) return origine.apply(document, arguments);
        const fait = Promise.resolve(action());
        return { ready: fait, finished: fait, updateCallbackDone: fait, skipTransition() {} };
      };
      menage.push(() => { delete document.startViewTransition; });
    }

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

    // ---- Menu du profil : le menu est marqué dès sa création, avant son affichage, et le reste jusqu'à sa fermeture.
    // Le CSS masque alors le fil d'actualités sans dépendre des clics.
    // Les lignes sans lien sont reconnues par leur texte, dans la langue de Spotify
    const entrees = { essais: "Experimental features", accueil: "Home config", compte: Spicetify.Locale.get("user.account"), deconnexion: Spicetify.Locale.get("user.log-out") };
    const nommerEntrees = menu => menu.querySelectorAll('[role="menuitem"]:not([href], [data-gl-entree])').forEach(ligne => {
      const nom = Object.keys(entrees).find(cle => entrees[cle] === ligne.textContent.trim());
      if (nom) ligne.setAttribute("data-gl-entree", nom);
    });
    const reconnaitreProfil = calque => {
      const bouton = $(".main-userWidget-box");
      const menu = calque.querySelector('[role="menu"]');
      if (!bouton || !menu) return false;
      const nom = menu.getAttribute("aria-label");
      if (nom ? nom === bouton.getAttribute("aria-label") : bouton.getAttribute("aria-expanded") === "true") {
        calque.setAttribute("data-gl-menu", "profil"); nommerEntrees(menu);
        new MutationObserver(() => nommerEntrees(menu)).observe(menu, { childList: true, subtree: true });
      }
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

    // ---- Menus du clic droit : une icône sur les lignes que Spotify laisse vides.
    // Les lignes sont reconnues par leur clé de traduction, donc dans toutes les langues.
    const ICONES_MENU = {
      Plus: ["contextmenu.add-to-playlist", "contextmenu.add-to-another-playlist", "contextmenu.add-playlist-to-other-playlist", "contextmenu.save-to-your-episodes", "contextmenu.add-to-library"],
      Folder: ["contextmenu.add-playlist-to-folder", "contextmenu.move-playlist-to-folder", "contextmenu.remove-from-folders"],
      Trash: ["contextmenu.delete", "contextmenu.remove-from-playlist", "contextmenu.remove-from-queue", "contextmenu.remove-from-library", "contextmenu.remove-from-your-episodes", "contextmenu.remove-recommendation"],
      Pencil: ["contextmenu.rename", "contextmenu.edit-details", "contextmenu.edit-profile"],
      Radio: ["contextmenu.go-to-song-radio", "contextmenu.go-to-artist-radio", "contextmenu.go-to-radio-dsa"],
      User: ["contextmenu.go-to-artist"],
      Disc: ["contextmenu.go-to-album"],
      Book: ["contextmenu.go-to-audiobook"],
      Credits: ["contextmenu.show-credits"],
      CircleX: ["contextmenu.exclude-from-recommendations"],
      CircleCheck: ["contextmenu.include-in-recommendations", "contextmenu.mark-as-finished", "contextmenu.unblock"],
      CircleMinus: ["web-player.feedback.hide-in-album"],
      Ban: ["contextmenu.block", "artist.ban-label.ban", "promotions.context-menu.not-interested"],
      History: ["contextmenu.mark-as-not-started"],
      Lock: ["contextmenu.make-playlist-private"],
      Globe: ["contextmenu.make-playlist-public"],
      Eye: ["contextmenu.make-public", "contextmenu.looping-visuals-show"],
      EyeOff: ["contextmenu.make-secret", "contextmenu.looping-visuals-hide"],
      UserPlus: ["contextmenu.invite-collaborators", "contextmenu.make-collaborator", "contextmenu.follow"],
      UserMinus: ["contextmenu.make-listener", "contextmenu.remove-user-from-playlist", "contextmenu.unfollow"],
      Logout: ["contextmenu.leave-playlist"],
      Flag: ["contextmenu.report"],
      Devices: ["contextmenu.open_desktop_app"],
    };
    const iconeParTexte = new Map(Object.entries(ICONES_MENU).flatMap(([nom, cles]) => cles.map(cle => [Spicetify.Locale.get(cle), nom])));

    const poserIcones = calque => {
      const menu = calque.querySelector('[data-encore-id="menu"]');
      if (!menu || calque.hasAttribute("data-gl-menu")) return;
      // Dans les menus sans aucune icône (tri, minuteur, liste de playlists), on n'en ajoute pas
      if (!menu.querySelector('[data-encore-id="menuRow"] > :first-child > :is(svg, img)')) return;
      menu.querySelectorAll('[data-encore-id="menuRow"]:not([data-gl-icone], [role="menuitemradio"], [role="menuitemcheckbox"])').forEach(ligne => {
        const [place, texte] = ligne.children;
        if (!texte || place.childNodes.length) return;
        const nom = iconeParTexte.get(texte.textContent.trim()) || "Info";
        ligne.setAttribute("data-gl-icone", nom); place.style.setProperty("--gl-i", `var(--gl-i-${nom})`);
      });
    };
    const suivreIcones = calque => {
      if (!calque.matches?.("[data-tippy-root]") || calque.querySelector('[role="tooltip"]')) return;
      poserIcones(calque);
      // Certaines lignes arrivent après l'ouverture ; l'observateur disparaît avec le menu
      new MutationObserver(() => poserIcones(calque)).observe(calque, { childList: true, subtree: true });
    };
    const guetteurIcones = new MutationObserver(liste => liste.forEach(m => m.addedNodes.forEach(suivreIcones)));
    guetteurIcones.observe(document.body, { childList: true });
    menage.push(() => guetteurIcones.disconnect());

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
      const image = creer("img", { src: url, alt: "" });
      const montrer = () => {
        if (url !== imageCine) return;
        const anciennes = [...cadreCine.children];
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

    // La pochette est prête avant l'ouverture : rien à télécharger au moment du clic
    Spicetify.Player.addEventListener("songchange", remplirCine);
    menage.push(() => Spicetify.Player.removeEventListener("songchange", remplirCine));
    remplirCine();

    // Vue affichée par Spotify. Ses boutons du haut la donnent ; ils manquent pour les podcasts et les clips.
    // Chercher la pochette ne suffit pas : sans mouvement de souris, Spotify en ajoute une petite sur la photo de l'artiste.
    function vueSpotify(zone) {
      const bouton = zone.querySelector('[role="radiogroup"] [role="radio"][aria-checked="true"]')?.value;
      if (bouton) return bouton === "artwork" ? "pochette" : "autre";
      const cle = imageCine.slice(-24);
      const grande = cle && [...zone.querySelectorAll(".main-actionBar-ActionBarContainer > div > div:first-child img")].some(i => i.src.endsWith(cle) && i.clientWidth > 120);
      return grande ? "pochette" : "autre";
    }

    // Au changement de titre, Spotify montre la pochette le temps de charger la photo ou les paroles : on patiente avant de la suivre
    const PATIENCE = 1500;
    let titreVu = "", vueAvant = "", finPatience = 0, rappelCine = 0;
    function actualiserCinema() {
      const zone = $(".Root__cinema-view");
      let vue = "";
      if (zone) {
        remplirCine();
        const uri = Spicetify.Player.data?.item?.uri || "";
        if (uri !== titreVu) {
          if (titreVu && /autre|paroles|attente/.test(vueAvant)) { finPatience = performance.now() + PATIENCE; clearTimeout(rappelCine); rappelCine = setTimeout(planifier, PATIENCE + 20); }
          titreVu = uri;
        }
        const lignes = [...zone.querySelectorAll(".lyrics-lyricsContent-text")].map(e => e.parentElement);
        if (lignes.length) { vue = "paroles"; marquerLignes(lignes); }
        else vue = vueSpotify(zone);
        if (vue === "pochette" && performance.now() < finPatience) vue = "attente";
      } else { titreVu = ""; finPatience = 0; }
      vueAvant = vue;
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
      guetteurEcran.disconnect(); clearTimeout(rappelCine); clearTimeout(finLecture); clearTimeout(finActivite);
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
      ["nouveautes", "#main-view section.contentSpacing > div .search-searchCategory-contentArea", e => History.location.pathname === "/content-feed" ? e.closest("section") : null],
      ["jam", '#Desktop_PanelContainer_Id div > div > [data-encore-id="buttonPrimary"]', e => /\bJam\b/.test(e.textContent) ? parent(parent(e)) : null],
      // Vignettes carrées des résultats : le premier lien de la ligne écarte les artistes et les profils, qui restent ronds
      ["vignette", '#searchPage [data-encore-id="listRow"] .x-entityImage-xsmall', e => /\/(artist|user)\//.test(e.closest('[data-encore-id="listRow"]').querySelector("a")?.getAttribute("href")) ? null : e],
      ["aplat", "#main-view .main-actionBarBackground-background", parent],
      ["entete-nu", "#main-view .main-entityHeader-contentWrapper", e => e.querySelector(".main-entityHeader-imageContainer, #gl-portrait") || e.closest('[data-testid="artist-page"]') ? null : e],
      ["episode", '#main-view [data-encore-id="listRow"] > :is([id^="onClickHintepisode-"], [id^="onClickHint"][id*="spotify:episode:"])', e => e.closest('[data-gl~="nouveautes"]') || !e.parentElement.querySelector('[class*="list-row__bottom"]') ? null : parent(e)],
      ["vos-episodes", '.main-yourLibraryX-listItem [id$="spotify:collection:your-episodes"]', e => e.closest(".main-yourLibraryX-listItem").querySelector(".x-entityImage-imageContainer")],
      ["date-concert", "#main-view .main-entityHeader-detailsText time", e => e.closest(".main-entityHeader-detailsText")],
      ["billet", '#main-view a > div > [data-encore-id="buttonPrimary"]', e => e.closest("a")],
      ["affiche", '#main-view :is([data-testid="component-shelf"], [data-testid="concert-recommendations"]) a > div > h3[class*="title"]', e => e.closest("a")],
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

    // ---- Nouveautés : Spotify charge 10 sorties de plus quand un repère en bas de liste ENTRE à l'écran.
    // Avec nos cartes compactes il y est parfois encore après un chargement : on le cache un instant, sinon la suite ne viendrait jamais.
    let listeVue = null, sortiesVues = 0;
    function completerNouveautes() {
      const liste = $('[data-gl~="nouveautes"] > ul > div'), nombre = liste?.childElementCount || 0;
      if (liste === listeVue && nombre === sortiesVues) return;
      listeVue = liste; sortiesVues = nombre;
      const repere = liste?.lastElementChild;
      if (nombre < 2) return;
      repere.style.display = "none";
      setTimeout(() => { repere.style.display = ""; }, 120);
    }

    // ---- Recherche rapide (Ctrl+K) : elle s'ouvre hors de la page, son champ prend le focus aussitôt
    const noterRechercheRapide = e => { if (e.target.dataset?.testid === "search-modal-input") e.target.closest('[role="dialog"]')?.setAttribute("data-gl", "recherche-rapide"); };
    document.addEventListener("focusin", noterRechercheRapide); menage.push(() => document.removeEventListener("focusin", noterRechercheRapide));

    // ---- Suivi léger de l'interface : une mise à jour par image affichée, au plus
    const poser = (e, classe, etat) => { if (e && e.classList.contains(classe) !== etat) e.classList.toggle(classe, etat); };
    function actualiser() {
      const chemin = History.location.pathname;
      const ouverte = !$(".main-yourLibraryX-collapseButton button") && boutonsBiblio().length > 1;
      const fermee = agrandie() && !ouverte;
      poser(racine, "gl-agrandie", ouverte);
      if (fermee) replierApresBiblio();
      poser(racine, "gl-repliee", garderPetite || (!ouverte && barrePetite()));
      poser(racine, "gl-paroles", !!$(".Root__top-container > .Root__cinema-view"));
      placerBulle();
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
      surveillerPanneau(); portrait(); actualiserCinema(); marquer(); completerNouveautes(); mesurer();
      peindre();   // au démarrage, le titre en cours arrive après l'interface ; sans effet si la pochette n'a pas changé
    }
    let prevu = false, arrete = false;
    menage.push(() => { arrete = true; });
    const planifier = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; if (!arrete) actualiser(); }); } };
    const guetteur = new MutationObserver(planifier);
    // "style" n'est suivi que sur la barre latérale : la barre de progression le change en permanence
    guetteur.observe(grille, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "d", "id", "href", "aria-selected"] });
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
