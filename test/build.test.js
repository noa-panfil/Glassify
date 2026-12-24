const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { build } = require("../scripts/build.js");
const icons = require("../src/icons/icons.json");

const files = build();
const css = files["user.css"].replace(/\/\*[\s\S]*?\*\//g, "");

test("theme.js est un script valide et complet", () => {
  assert.doesNotThrow(() => new vm.Script(files["theme.js"]));
  assert.doesNotMatch(files["theme.js"], /@include|"@css/);
});

test("user.css est complet et ses accolades sont équilibrées", () => {
  assert.doesNotMatch(css, /@import/);
  let depth = 0;
  for (const char of css.replace(/"[^"]*"/g, "")) {
    if (char === "{") depth++;
    if (char === "}") depth--;
    assert.ok(depth >= 0, "accolade fermante en trop");
  }
  assert.equal(depth, 0);
});

test("chaque variable --gl- utilisée sans valeur de repli est définie", () => {
  const code = css + files["theme.js"];
  const used = new Set([...css.matchAll(/var\((--gl-[\w-]+)\)/g)].map((m) => m[1]));
  const missing = [...used].filter((name) => !new RegExp(`${name}(:|")`).test(code));
  assert.deepEqual(missing, []);
});

test("aucune variable ne se définit par elle-même", () => {
  const css = fs.readFileSync(path.join(__dirname, "../src/styles/themes.css"), "utf8");
  assert.deepEqual([...css.matchAll(/(--gl-[\w-]+):\s*var\(\1\)/g)].map((m) => m[1]), []);
});

test("rien de ce qui relance le calcul de toute la page", () => {
  assert.doesNotMatch(css, /:has\(/, "utilise un marqueur data-gl (src/scripts/markers.js)");
  assert.doesNotMatch(css, /container-type|\dcqw/, "utilise var(--gl-page)");
});

test("dist/ correspond aux sources", () => {
  for (const [name, content] of Object.entries(files)) {
    const built = fs.readFileSync(path.join(__dirname, "../dist/Glassify", name), "utf8");
    assert.equal(built, content, `${name} est périmé : lance « npm run build »`);
  }
});

test("chaque icône des menus du clic droit existe", () => {
  const source = fs.readFileSync(path.join(__dirname, "../src/scripts/menu-icons.js"), "utf8");
  const names = [...source.matchAll(/^  ([A-Z]\w+): \[/gm)].map(([, name]) => name);
  assert.ok(names.length > 10);
  for (const name of [...names, "Info"]) assert.ok(icons[name], name);
});

test("le logo de Spotify n'est pas copié dans le thème", () => {
  // Débuts des tracés du logo dans Spicetify et dans Spotify (16 et 24 px)
  for (const trace of ["M8 0a8 8 0 100 16A8 8 0 008 0zm3.669", "M8.319.006A8.003", "M12.438 1.009C6.368"]) {
    for (const [name, content] of Object.entries(files)) assert.ok(!String(content).includes(trace), `logo trouvé dans ${name}`);
  }
});

test("les fichiers cités par manifest.json et la documentation existent", () => {
  const root = path.join(__dirname, "..");
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
  const cited = [manifest.preview, manifest.readme, manifest.usercss, manifest.schemes, ...manifest.include.map((url) => url.split("/Glassify/").slice(1).join("/Glassify/"))];
  const guides = fs.readdirSync(path.join(root, "docs/install")).map((name) => `docs/install/${name}`);
  for (const name of ["README.md", "README.fr.md", ...guides]) {
    const text = fs.readFileSync(path.join(root, name), "utf8");
    const links = [...text.matchAll(/\]\((?!https?:|#)([^)]+)\)|(?:src|href)="(?!https?:)([^"]+)"/g)].map((m) => m[1] || m[2]);
    cited.push(...links.map((link) => path.join(path.dirname(name), link)));
  }
  for (const file of cited) assert.ok(fs.existsSync(path.join(root, file)), file);
});
