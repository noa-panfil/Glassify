// Glassify : complète user.css avec ce que le CSS seul ne sait pas faire.
// Interface d'origine : https://github.com/Davidonchik/rustify (MIT, Copyright (c) 2026 Rustify contributors)
// Aucune fonction ajoutée à Spotify : chaque bouton appelle une page ou une commande déjà présente.
(function glassify() {
  "use strict";
  const DEBUT = Date.now();

  // Si on relance le script sans recharger Spotify, on retire d'abord l'ancienne version.
  window.__glassify?.arreter();

  // @include translations.js

  // @include settings-store.js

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

    // @include labels.js

    // @include background.js

    // @include cover-transition.js

    // @include mini-player.js

    // @include titlebar.js

    // @include sidebar.js

    // @include bubble.js

    // @include settings-panel.js

    // @include now-playing-panel.js

    // @include profile-menu.js

    // @include menu-icons.js

    // @include menu-placement.js

    // @include artist-portrait.js

    // @include cinema.js

    // @include measures.js

    // @include markers.js

    // @include new-releases.js

    // @include dialogs.js

    // @include observer.js

    window.__glassify = { arreter() { menage.splice(0).forEach(f => { try { f?.(); } catch {} }); racine.classList.remove("gl-agrandie", "gl-repliee", "gl-paroles", "gl-inactif", "gl-lecture-libre"); delete window.__glassify; } };
    Spicetify.showNotification(t.pret);
  }
})();
