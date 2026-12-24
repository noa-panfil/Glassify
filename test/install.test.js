// Les installateurs sont essayés avec un faux Spicetify, un faux Spotify et un faux site : rien n'est touché sur la machine.
// Windows essaie install.ps1, les autres systèmes install.sh.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const windows = process.platform === "win32";
const root = path.join(__dirname, "..");
const script = path.join(root, windows ? "install.ps1" : "install.sh");
const expected = fs.readdirSync(path.join(root, "dist/Glassify")).sort();

async function run({ saved = "1.0", current = "1.0", online = false, spa = false, missing = "", spicetify = true, spotify = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "glassify-"));
  const at = (name) => path.join(dir, name);
  const server = http.createServer((request, response) => {
    const name = path.basename(request.url);
    // Fausse version de Spicetify dont l'empreinte ne correspond pas au fichier
    if (name === "latest") {
      const names = ["windows-x64.zip", "windows-arm64.zip", "linux-amd64.tar.gz", "linux-arm64.tar.gz", "darwin-amd64.tar.gz", "darwin-arm64.tar.gz"].map((end) => `spicetify-9.9.9-${end}`);
      return response.end(JSON.stringify({ tag_name: "v9.9.9", assets: names.map((asset) => ({ name: asset, digest: "sha256:0", browser_download_url: `http://127.0.0.1:${server.address().port}/${asset}` })) }));
    }
    if (name.startsWith("spicetify-")) return response.end("abîmé");
    if (name === missing) { response.writeHead(404); return response.end(); }
    response.end(fs.readFileSync(path.join(root, "dist/Glassify", name)));
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  const url = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const folder of ["temp", "bin", "home", "Spotify/Apps"]) fs.mkdirSync(at(folder), { recursive: true });
    if (!spotify) fs.rmSync(at("Spotify"), { recursive: true });
    else fs.writeFileSync(at("Spotify/Spotify.exe"), "");
    if (spotify && spa) fs.writeFileSync(at("Spotify/Apps/xpui.spa"), "");
    fs.writeFileSync(at("prefs"), `app.last-launched-version="${current}"\n`);
    fs.writeFileSync(at("config.ini"), `[Setting]\nspotify_path = ${spotify ? at("Spotify") : ""}\nprefs_path = ${at("prefs")}\n[Backup]\nversion = ${saved}\nwith = 2.0.0\n`);
    if (spicetify && windows) {
      fs.writeFileSync(at("bin/spicetify.cmd"), [
        "@echo off",
        `if "%1"=="-c" (echo ${at("config.ini")}& exit /b 0)`,
        `if "%1"=="path" (echo ${at("userdata")}& exit /b 0)`,
        `echo %*>>"${at("calls.txt")}"`,
      ].join("\r\n"));
    } else if (spicetify) {
      fs.writeFileSync(at("bin/spicetify"), `#!/bin/sh\ncase $1 in -c) echo "${at("config.ini")}" ;; path) echo "${at("userdata")}" ;; *) echo "$*" >> "${at("calls.txt")}" ;; esac\n`, { mode: 0o755 });
    }
    let command, env;
    if (windows) {
      const text = fs.readFileSync(script, "utf8").replace(/\$url = '[^']+'/, `$url = '${url}'`).replace(/\$api = '[^']+'/, `$api = '${url}/latest'`);
      fs.writeFileSync(at("online.txt"), text);
      const how = online || !spicetify ? ["-Command", `Get-Content -Raw -LiteralPath '${at("online.txt")}' | iex`] : ["-File", script];
      command = ["powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", ...how]];
      const system = process.env.SystemRoot;
      env = { TEMP: at("temp"), TMP: at("temp"), APPDATA: dir, LOCALAPPDATA: at("home"), PATH: [at("bin"), `${system}\\System32`, `${system}\\System32\\WindowsPowerShell\\v1.0`].join(";") };
    } else {
      command = online ? ["sh", ["-c", `cat "${script}" | sh`]] : ["sh", [script]];
      env = { TMPDIR: at("temp"), HOME: at("home"), GLASSIFY_URL: url, GLASSIFY_API: `${url}/latest`, PATH: `${at("bin")}:/usr/bin:/bin:/usr/sbin:/sbin` };
    }
    const child = spawn(...command, { env: { ...process.env, ...env }, cwd: dir });
    let output = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (data) => { output += data; });
    const status = await new Promise((done) => child.on("close", done));
    const theme = at("userdata/Themes/Glassify");
    const calls = fs.existsSync(at("calls.txt")) ? fs.readFileSync(at("calls.txt"), "utf8").trim().split(/\r?\n/) : [];
    return {
      status, output,
      calls: calls.filter((call) => !call.startsWith("config")),
      files: fs.existsSync(theme) ? fs.readdirSync(theme).sort() : [],
      left: fs.readdirSync(at("temp")).filter((name) => /^(glassify-|tmp\.)/.test(name)),
      installed: ["home/spicetify", "home/.spicetify"].some((folder) => fs.existsSync(at(folder))),
    };
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("installation depuis le dossier du projet", async () => {
  const { status, output, calls, files } = await run();
  assert.equal(status, 0, output);
  assert.deepEqual(files, expected);
  assert.deepEqual(calls, ["apply"]);
});

test("installation en une ligne : les fichiers sont téléchargés", async () => {
  const { status, output, calls, files, left } = await run({ online: true });
  assert.equal(status, 0, output);
  assert.deepEqual(files, expected);
  assert.deepEqual(calls, ["apply"]);
  assert.deepEqual(left, []);
});

test("Spicetify jamais utilisé : la sauvegarde est faite", async () => {
  assert.deepEqual((await run({ saved: "", spa: true })).calls, ["update", "backup apply"]);
  // Déjà modifié, version inconnue : refaire la sauvegarde échouerait
  assert.deepEqual((await run({ saved: "" })).calls, ["apply"]);
});

test("Spotify mis à jour : la même commande répare le thème", async () => {
  assert.deepEqual((await run({ current: "2.0" })).calls, ["update", "clear", "backup apply"]);
});

test("téléchargement incomplet : rien n'est installé", async () => {
  const { status, calls, files, left } = await run({ online: true, missing: "color.ini" });
  assert.notEqual(status, 0);
  assert.deepEqual([files, calls, left], [[], [], []]);
});

test("Spotify absent : un message l'explique", async () => {
  const { status, output, calls } = await run({ spotify: false });
  assert.notEqual(status, 0);
  assert.match(output, /Spotify was not found/);
  assert.deepEqual(calls, []);
});

test("Spicetify abîmé pendant le téléchargement : il n'est pas installé", async () => {
  // Le faux Spotify doit être là où Windows le cherche : APPDATA pointe sur le dossier d'essai
  const { status, output, left, installed } = await run({ spicetify: false });
  assert.notEqual(status, 0);
  assert.match(output.replace(/\s+/g, " "), /download is damaged/);
  assert.deepEqual([installed, left], [false, []]);
});
