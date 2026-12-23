// install.ps1 est essayé avec un faux Spicetify et un faux site : rien n'est touché sur la machine.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.join(__dirname, "..");
const script = path.join(root, "install.ps1");
const options = { skip: process.platform !== "win32" && "Windows uniquement" };

async function run({ saved = "1.0", online = false, missing = "" } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "glassify-"));
  const at = (name) => path.join(dir, name);
  const server = http.createServer((request, response) => {
    const name = path.basename(request.url);
    if (name === missing) { response.writeHead(404); return response.end(); }
    response.end(fs.readFileSync(path.join(root, "dist/Glassify", name)));
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  try {
    fs.mkdirSync(at("temp"));
    fs.writeFileSync(at("config.ini"), `[Backup]\nversion = ${saved}\nwith = 2.0.0\n`);
    fs.writeFileSync(at("spicetify.cmd"), [
      "@echo off",
      'if "%1"=="-c" (echo %~dp0config.ini& exit /b 0)',
      'if "%1"=="path" (echo %~dp0userdata& exit /b 0)',
      'echo %*>>"%~dp0calls.txt"',
    ].join("\r\n"));
    const text = fs.readFileSync(script, "utf8").replace(/\$url = '[^']+'/, `$url = 'http://127.0.0.1:${server.address().port}'`);
    fs.writeFileSync(at("online.txt"), text);
    const how = online ? ["-Command", `Get-Content -Raw -LiteralPath '${at("online.txt")}' | iex`] : ["-File", script];
    const child = spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", ...how], {
      env: { ...process.env, TEMP: at("temp"), TMP: at("temp"), PATH: `${dir}${path.delimiter}${process.env.PATH}` },
    });
    let stderr = "";
    child.stderr.on("data", (data) => { stderr += data; });
    child.stdout.resume();
    const status = await new Promise((done) => child.on("close", done));
    const theme = at("userdata/Themes/Glassify");
    const calls = fs.existsSync(at("calls.txt")) ? fs.readFileSync(at("calls.txt"), "utf8").trim().split(/\r?\n/) : [];
    return { status, stderr, calls: calls.filter((call) => !call.startsWith("config ")), files: fs.existsSync(theme) ? fs.readdirSync(theme).sort() : [], left: fs.readdirSync(at("temp")).filter((name) => name.startsWith("glassify-")) };
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
const expected = fs.readdirSync(path.join(root, "dist/Glassify")).sort();

test("installation depuis le dossier du projet", options, async () => {
  const { status, stderr, calls, files } = await run();
  assert.equal(status, 0, stderr);
  assert.deepEqual(files, expected);
  assert.deepEqual(calls, ["apply"]);
});

test("installation en une ligne : les fichiers sont téléchargés", options, async () => {
  const { status, stderr, calls, files, left } = await run({ online: true });
  assert.equal(status, 0, stderr);
  assert.deepEqual(files, expected);
  assert.deepEqual(calls, ["apply"]);
  assert.deepEqual(left, []);
});

test("Spicetify jamais utilisé : la sauvegarde est faite", options, async () => {
  assert.deepEqual((await run({ saved: "" })).calls, ["backup apply"]);
});

test("téléchargement incomplet : rien n'est installé", options, async () => {
  const { status, calls, files, left } = await run({ online: true, missing: "color.ini" });
  assert.notEqual(status, 0);
  assert.deepEqual(files, []);
  assert.deepEqual(calls, []);
  assert.deepEqual(left, []);
});
