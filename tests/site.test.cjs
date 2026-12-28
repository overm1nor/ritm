const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = (path) => fs.readFileSync(path, "utf8");
const html = read("demo/index.html");
const run = (code, context = {}) => vm.runInNewContext(code, context);
const demo = run(read("demo/data/sample-data.js") + "\nRitmDemo", {
  window: {},
  document: { documentElement: { dataset: {} } },
});

test("Calendar uses Moscow Mondays and crosses New Year", () => {
  const { weeks } = demo.schedule(new Date("2026-12-27T21:01:00Z"));
  assert.equal(weeks.length, 9);
  assert.equal(weeks[4].days[0], "2026-12-28");
  assert.equal(weeks[4].days[6], "2027-01-03");
  for (const week of weeks) {
    assert.equal(Object.keys(week.groups).length, 3);
    for (const rows of Object.values(week.groups)) {
      assert.equal(rows.length, 15);
      assert.ok(rows.every((row) => week.days.slice(0, 5).includes(row.date)));
    }
  }
});
test("Grades preserve the displayed average", () => {
  assert.equal(demo.marks(null).marks.length, 0);
  for (const value of ["4,3", "5", "3,9"]) {
    const { marks } = demo.marks(value);
    assert.equal(marks.length, 10);
    assert.equal(
      marks.reduce((sum, m) => sum + Number(m.value), 0) / 10,
      Number(value.replace(",", ".")),
    );
  }
});
test("All scenarios work without access to localStorage", () => {
  assert.equal(demo.scenarios.length, 8);
  for (const label of demo.scenarios) {
    demo.choose(label);
    assert.equal(demo.statuses().length, 3);
    assert.ok(demo.statuses().every((row) => row.status === label));
  }
});
test("Scripts parse and offline cache covers every CSS and JS dependency", () => {
  const sw = read("demo/sw.js");
  new vm.Script(sw);
  const assets = JSON.parse(
    sw.match(/const ASSETS = (\[[\s\S]*?\]);/)[1].replace(/,\s*\]/, "]"),
  );
  for (const url of assets)
    assert.ok(fs.existsSync("demo/" + url.split("?")[0]), url);
  for (const [, url] of html.matchAll(
    /(?:src|href)="([^"]+\.(?:css|js)(?:\?[^"]*)?)"/g,
  )) {
    assert.ok(assets.includes("./" + url), url);
    const file = url.split("?")[0];
    if (file.endsWith(".js"))
      new vm.Script(read("demo/" + file), { filename: file });
  }
});
test("README links and project version match the site", () => {
  const md = read("README.md"),
    site = read("index.html");
  for (const [, anchor] of md.matchAll(/github\.io\/ritm\/#([\w-]+)/g))
    assert.ok(site.includes('id="' + anchor + '"'), anchor);
  for (const [, path] of md.matchAll(/(?:src="|\]\()((?!https?:|#)[\w./-]+)/g))
    assert.ok(fs.existsSync(path), path);
  const version = md.match(/\b\d+\.\d+\.\d+\b/)[0];
  for (const text of [site, read("ROADMAP.md")])
    assert.ok(text.includes(version), version);
});

// The public site is a showcase, not an Android distribution channel.
test("Public tree contains no Android builds, SQLite files or signing keys", () => {
  const path = require("node:path");
  const forbidden = /\.(?:apk|aab|apks|xapk|jks|keystore|sqlite3?|db3?)(?:-(?:wal|shm|journal))?$/i;
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const name = path.join(dir, entry.name);
      assert.ok(!forbidden.test(entry.name), "Private artifact: " + name);
      if (entry.isDirectory()) scan(name);
    }
  }
  scan(".");
});
