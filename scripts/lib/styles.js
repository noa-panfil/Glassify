// Assemble src/styles/index.css et compense les coins « superellipse ».
const fs = require("node:fs");
const path = require("node:path");

// Un coin superellipse paraît plus petit qu'un arc de même rayon : on agrandit le rayon d'autant.
const CORNER_SCALE = 1.35;
// Ces panneaux reçoivent leur forme de la règle commune « verre » de layout.css.
const GLASS_PANELS = /#gl-panneau \{|now-playing-bar"\] \{|#Desktop_PanelContainer_Id \{/;

const inlineImports = (file) =>
  fs.readFileSync(file, "utf8").replace(/^@import "(.+)";$/gm, (_, target) =>
    fs.readFileSync(path.resolve(path.dirname(file), target), "utf8"));

function scaleCorners(css) {
  return css.replace(/([^{}]*)\{([^{}]*)\}/g, (rule, selector, body) => {
    if (!body.includes("corner-shape: var(--gl-coins)") && !GLASS_PANELS.test(`${selector}{`)) return rule;
    return rule.replace(/border-radius: ([^;]+?)( !important)?;/g, (declaration, value, important = "") =>
      /^(0|50%|inherit)$/.test(value) ? declaration : `border-radius: calc(${value} * ${CORNER_SCALE})${important};`);
  });
}

// Panneau de réglages : tous les arrondis suivent --gl-courbe et toutes les durées --gl-duree.
const FIXED_RADIUS = /^(0|50%|99px|inherit)$/;
const adjustable = (css) =>
  css
    .replace(/border-radius: ([^;]+?)( !important)?;/g, (declaration, value, important = "") =>
      FIXED_RADIUS.test(value) ? declaration : `border-radius: calc(${value} * var(--gl-courbe))${important};`)
    .replace(/(transition|animation|--gl-survol): [^;]+;/g, (declaration) =>
      declaration.replace(/\b(\d+)ms\b/g, "calc($1ms * var(--gl-duree))"));

const buildStyles = (entry) => adjustable(scaleCorners(inlineImports(entry)));

module.exports = { buildStyles };
