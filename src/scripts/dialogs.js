// ---- Recherche rapide (Ctrl+K) : elle s'ouvre hors de la page, son champ prend le focus aussitôt
const noterRechercheRapide = e => { if (e.target.dataset?.testid === "search-modal-input") e.target.closest('[role="dialog"]')?.setAttribute("data-gl", "recherche-rapide"); };
document.addEventListener("focusin", noterRechercheRapide); menage.push(() => document.removeEventListener("focusin", noterRechercheRapide));
