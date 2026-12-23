// Assemble src/scripts/index.js : Spicetify ne charge qu'un seul fichier theme.js.
// Chaque « // @include x.js » est remplacé par le fichier, dans la même portée et avec la même indentation.
const fs = require("node:fs");
const path = require("node:path");

const buildScript = (entry) =>
  fs.readFileSync(entry, "utf8").replace(/^( *)\/\/ @include (.+)$/gm, (_, indent, target) =>
    fs.readFileSync(path.resolve(path.dirname(entry), target), "utf8").trimEnd().replace(/^(?=.)/gm, indent));

module.exports = { buildScript };
