const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("node entrypoint is syntactically valid without starting the bot", () => {
  const result = spawnSync(process.execPath, ["--check", path.join(root, "index.js")], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
});

test("dice parser keeps the documented bounds", () => {
  const source = read("index.js");
  const match = source.match(/function parseDice\(text\) \{[\s\S]*?\n\}/);
  assert.ok(match, "parseDice function not found");
  const parseDice = new Function(`${match[0]}\nreturn parseDice;`)();
  assert.deepEqual(parseDice("2d20"), { count: 2, sides: 20 });
  assert.deepEqual(parseDice("d6"), { count: 1, sides: 6 });
  assert.equal(parseDice("11d6"), null);
  assert.equal(parseDice("2d1001"), null);
  assert.equal(parseDice("not-dice"), null);
});

test("socket mode bot keeps the command and token safety contract", () => {
  const source = read("index.js");
  assert.equal((source.match(/app\.command\(/g) || []).length, 5);
  assert.equal((source.match(/await ack\(\);/g) || []).length, 5);
  for (const command of ["ping", "hello", "roll", "fact", "help"]) {
    assert.ok(source.includes("/${PREFIX}-" + command), command);
  }
  assert.ok(source.includes("socketMode: true"));
  assert.ok(source.includes("process.env.SLACK_BOT_TOKEN"));
  assert.ok(source.includes("process.env.SLACK_APP_TOKEN"));
  assert.ok(source.includes('app.event("app_mention"'));
  assert.ok(source.indexOf("await ack();") < source.indexOf("axios.get"));
});

test("browser sandbox covers every slash command", () => {
  const html = read("index.html");
  for (const command of ["/aariv-ping", "/aariv-hello", "/aariv-roll", "/aariv-fact", "/aariv-help"]) {
    assert.ok(html.includes(command), command);
  }
  assert.ok(html.includes("uselessfacts.jsph.pl"));
  assert.ok(html.includes("catfact.ninja"));
});

test("package dependencies are exact and environment sample uses placeholders", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.private, true);
  for (const [name, version] of Object.entries(pkg.dependencies)) {
    assert.ok(/^\d+\.\d+\.\d+$/.test(version), `${name} is not exact`);
  }
  assert.ok(fs.existsSync(path.join(root, "package-lock.json")));
  const env = read(".env.example");
  const assignments = env.split("\n").filter((line) => /^[A-Z_]+=/.test(line));
  assert.deepEqual(assignments.map((line) => line.split("=", 1)[0]), [
    "SLACK_BOT_TOKEN",
    "SLACK_SIGNING_SECRET",
    "SLACK_APP_TOKEN"
  ]);
  for (const line of assignments) {
    const value = line.slice(line.indexOf("=") + 1);
    assert.ok(value.startsWith("paste-your-") || value.startsWith("your-"), line);
    assert.ok(!/^x(?:oxb|app)-[A-Za-z0-9-]+/.test(value), line);
  }
});
