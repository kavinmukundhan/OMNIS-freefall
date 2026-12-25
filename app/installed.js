const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

// Apps the desktop's own menu lists, by menu name. Terminals and anything that
// needs one are left out, so a model can't open a shell and type into it.
function installedApps(env = process.env) {
  const found = new Map();
  const roots = [
    env.XDG_DATA_HOME || path.join(env.HOME || os.homedir(), ".local/share"),
    ...(env.XDG_DATA_DIRS || "/usr/local/share:/usr/share").split(":"),
  ];
  const seen = new Set();
  for (const root of roots) {
    if (!path.isAbsolute(root)) continue;
    const dir = path.join(root, "applications");
    let files;
    try {
      files = fs.readdirSync(dir).sort();
    } catch {
      continue;
    }
    for (const file of files) {
      // The first folder wins, so a user's own entry can hide a system one.
      if (!file.endsWith(".desktop") || seen.has(file)) continue;
      seen.add(file);
      let text;
      try {
        text = fs.readFileSync(path.join(dir, file), "utf8");
      } catch {
        continue;
      }
      const entry = text.split(/^\[Desktop Entry\]\s*$/m)[1];
      if (entry === undefined) continue;
      const main = entry.split(/^\[/m)[0];
      const value = (key) =>
        new RegExp(`^${key}\\s*=\\s*(.*)$`, "m").exec(main)?.[1].trim() ?? "";
      const name = value("Name").toLowerCase().replace(/\s+/g, " ");
      if (
        !name ||
        value("Type") !== "Application" ||
        [value("NoDisplay"), value("Hidden"), value("Terminal")].includes(
          "true",
        ) ||
        /TerminalEmulator/.test(value("Categories")) ||
        /terminal|console|xterm|konsole/i.test(`${name} ${file}`)
      )
        continue;
      if (!found.has(name)) found.set(name, path.join(dir, file));
    }
  }
  return found;
}

module.exports = { installedApps };
