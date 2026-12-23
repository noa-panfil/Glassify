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
