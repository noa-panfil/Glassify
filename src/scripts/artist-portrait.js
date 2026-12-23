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
