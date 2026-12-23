// update.ps1 est essayé avec un faux Spicetify : rien n'est touché sur la machine.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const script = path.join(__dirname, "../update.ps1");
const options = { skip: process.platform !== "win32" && "Windows uniquement" };

function run({ saved, current, spa = false, args = [] }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "glassify-"));
  const at = (name) => path.join(dir, name);
  try {
    fs.mkdirSync(at("Spotify/Apps"), { recursive: true });
    if (spa) fs.writeFileSync(at("Spotify/Apps/xpui.spa"), "");
    fs.writeFileSync(at("prefs"), `app.last-launched-version="${current}"\n`);
    fs.writeFileSync(at("config.ini"), `[Setting]\nspotify_path = ${at("Spotify")}\nprefs_path = ${at("prefs")}\n[Backup]\nversion = ${saved}\nwith = 2.0.0\n`);
    fs.writeFileSync(at("spicetify.cmd"), [
      "@echo off",
      'if "%1"=="-c" (echo %~dp0config.ini& exit /b 0)',
      'if "%1"=="path" (echo %~dp0userdata& exit /b 0)',
      'echo %*>>"%~dp0calls.txt"',
    ].join("\r\n"));
    const result = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script, "-NoPull", ...args], {
      encoding: "utf8",
      env: { ...process.env, PATH: `${dir}${path.delimiter}${process.env.PATH}` },
    });
    const calls = fs.existsSync(at("calls.txt")) ? fs.readFileSync(at("calls.txt"), "utf8").trim().split(/\r?\n/) : [];
    return { ...result, calls: calls.filter((call) => !call.startsWith("config ")), copied: fs.existsSync(at("userdata/Themes/Glassify/user.css")) };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("Spotify inchangé : le thème est copié puis appliqué", options, () => {
  const { status, stderr, calls, copied } = run({ saved: "1.0", current: "1.0" });
  assert.equal(status, 0, stderr);
  assert.ok(copied);
  assert.deepEqual(calls, ["apply"]);
});

test("Spotify mis à jour : nouvelle sauvegarde, sans restaurer l'ancienne", options, () => {
  for (const change of [{ saved: "1.0", current: "2.0" }, { saved: "1.0", current: "1.0", spa: true }]) {
    const { status, stderr, calls } = run(change);
    assert.equal(status, 0, stderr);
    assert.deepEqual(calls, ["update", "clear", "backup apply"]);
  }
});

test("première installation : pas de sauvegarde à effacer", options, () => {
  assert.deepEqual(run({ saved: "", current: "1.0", spa: true }).calls, ["update", "backup apply"]);
});

test("-Check ne change rien", options, () => {
  const { status, calls, copied } = run({ saved: "1.0", current: "2.0", args: ["-Check"] });
  assert.equal(status, 0);
  assert.deepEqual(calls, []);
  assert.equal(copied, false);
});
