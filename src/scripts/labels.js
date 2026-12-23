// ---- Libellés utilisés par le CSS
const heure = new Date().getHours();
const libelles = { bonjour: heure >= 5 && heure < 12 ? t.matin : heure >= 12 && heure < 18 ? t.jour : t.soir, "l-artiste": t.artiste, "l-album": t.album, "l-playlist": t.playlist, "l-podcast": t.podcast };
for (const [nom, texte] of Object.entries(libelles)) { racine.style.setProperty("--gl-" + nom, JSON.stringify(texte)); menage.push(() => racine.style.removeProperty("--gl-" + nom)); }
