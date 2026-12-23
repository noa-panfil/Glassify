// Construit le thème prêt à installer dans dist/Glassify.
const fs = require("node:fs");
const path = require("node:path");
const { buildStyles } = require("./lib/styles.js");
const { buildIcons } = require("./lib/icons.js");
const { buildScript } = require("./lib/scripts.js");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

function build() {
  return {
    "user.css": `${buildStyles(path.join(root, "src/styles/index.css"))}\n${buildIcons()}\n`,
    "theme.js": buildScript(path.join(root, "src/scripts/index.js")),
    "color.ini": read("src/color.ini"),
    "THIRD_PARTY_LICENSES.txt": [
      `rustify (design) - https://github.com/Davidonchik/rustify\n\n${read("licenses/rustify-MIT.txt")}`,
      `rust-glass (icônes) - https://github.com/MasterKPG/rust-glass\n\n${read("licenses/rust-glass-MIT.txt")}`,
    ].join(`\n${"-".repeat(72)}\n\n`),
  };
}

if (require.main === module) {
  const output = path.join(root, "dist/Glassify");
  fs.mkdirSync(output, { recursive: true });
  for (const [name, content] of Object.entries(build())) {
    fs.writeFileSync(path.join(output, name), content);
    console.log(`dist/Glassify/${name}  ${Buffer.byteLength(content)} octets`);
  }
}

module.exports = { build };
