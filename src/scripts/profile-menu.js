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
