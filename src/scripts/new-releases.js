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
