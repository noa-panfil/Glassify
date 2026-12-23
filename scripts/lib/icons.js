// Transforme src/icons en CSS : une variable par icône, puis les règles qui remplacent celles de Spotify.
const icons = require("../../src/icons/icons.json");
const mapping = require("../../src/icons/mapping.js");

const STROKE = { line: 1.9, bold: 2.5 };

const shape = ({ type, d }) =>
  type === "fill"
    ? `<path fill='black' d='${d}'/>`
    : `<path fill='none' stroke='black' stroke-width='${STROKE[type]}' stroke-linecap='round' stroke-linejoin='round' d='${d}'/>`;

function dataUri(shapes) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>${shapes.map(shape).join("")}</svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/#/g, "%23")}")`;
}

function buildIcons() {
  const selectors = mapping.icons.map(([selector]) => selector);
  const unknown = [...mapping.icons, ...mapping.profileIcons].filter(([, name]) => !icons[name]);
  if (unknown.length) throw new Error(`Icônes inconnues : ${unknown.map(([, name]) => name).join(", ")}`);

  const [playerLike, rowLike] = mapping.likeButtons;
  return [
    "/* ---------- Icônes de rust-glass (MIT) ---------- */",
    ":root {",
    ...Object.entries(icons).map(([name, shapes]) => `  --gl-i-${name}: ${dataUri(shapes)};`),
    "}",
    `${selectors.map((s) => `${s} > *`).join(",\n")} { display: none; }`,
    `${selectors.join(",\n")} { background: currentColor; fill: none; mask: var(--gl-i) center / contain no-repeat; }`,
    ...mapping.icons.map(([selector, name]) => `${selector} { --gl-i: var(--gl-i-${name}); }`),
    // Emplacement vide : l'icône y est posée. Emplacement rempli par une ligne connue : elle remplace le dessin.
    `${mapping.profileIcons[0][0]}:empty::before { content: ""; display: block; width: 18px; height: 18px; background: currentColor; mask: var(--gl-i) center / contain no-repeat; }`,
    ...mapping.profileIcons.map(([selector, name]) => `${selector} { --gl-i: var(--gl-i-${name}); }`),
    `${playerLike} { color: var(--gl-texte-2) !important; }`,
    `${playerLike} svg${mapping.liked} { color: var(--gl-rose) !important; }`,
    `${rowLike} svg${mapping.liked} { color: var(--gl-rose) !important; }`,
  ].join("\n");
}

module.exports = { buildIcons };
