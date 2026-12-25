const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { installedApps } = require("../app/installed");

test("lists menu apps but no terminals or hidden entries", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "apps-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, "applications");
  fs.mkdirSync(dir);
  const add = (file, extra) =>
    fs.writeFileSync(
      path.join(dir, file),
      `[Desktop Entry]\nType=Application\n${extra}\n[Desktop Action x]\nName=Other\n`,
    );
  add("writer.desktop", "Name=LibreOffice  Writer");
  add(
    "alacritty.desktop",
    "Name=Alacritty\nCategories=System;TerminalEmulator;",
  );
  add("uxterm.desktop", "Name=UXTerm");
  add("top.desktop", "Name=Top\nTerminal=true");
  add("secret.desktop", "Name=Secret\nNoDisplay=true");
  const env = { XDG_DATA_HOME: root, XDG_DATA_DIRS: "relative" };
  assert.deepEqual([...installedApps(env).keys()], ["libreoffice writer"]);
});
