// Assemble src/scripts/index.js : Spicetify ne charge qu'un seul fichier theme.js.
// Chaque « // @include x.js » est remplacé par le fichier, dans la même portée et avec la même indentation.
const fs = require("node:fs");
const path = require("node:path");
const { buildStyles } = require("./styles.js");

const inlineIncludes = (entry) =>
  fs.readFileSync(entry, "utf8").replace(/^( *)\/\/ @include (.+)$/gm, (_, indent, target) =>
    fs.readFileSync(path.resolve(path.dirname(entry), target), "utf8").trimEnd().replace(/^(?=.)/gm, indent));

// "@css x.css" devient le contenu de cette feuille, pour les fenêtres où user.css n'est pas chargé.
const buildScript = (entry) =>
  inlineIncludes(entry).replace(/"@css (.+?)"/g, (_, target) => {
    const css = buildStyles(path.resolve(path.dirname(entry), target)).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").trim();
    return JSON.stringify(css);
  });

module.exports = { buildScript };
