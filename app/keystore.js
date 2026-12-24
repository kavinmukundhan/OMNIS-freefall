// Chromium only picks a system key store on desktops it recognizes. Elsewhere,
// such as IceWM, it falls back to plain text, which we refuse to save keys to.
const recognized =
  /gnome|kde|unity|xfce|cinnamon|deepin|pantheon|ukui|lxqt|cosmic/i;

function passwordStore(env, argv, platform) {
  if (platform !== "linux") return null;
  if (argv.some((arg) => arg.startsWith("--password-store"))) return null;
  const desktop = `${env.XDG_CURRENT_DESKTOP || ""} ${env.DESKTOP_SESSION || ""}`;
  return recognized.test(desktop) ? null : "gnome-libsecret";
}

module.exports = { passwordStore };
