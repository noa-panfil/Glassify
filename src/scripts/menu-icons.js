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
