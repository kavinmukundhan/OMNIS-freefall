const test = require("node:test");
const assert = require("node:assert");
const { passwordStore } = require("../app/keystore");

test("asks for Secret Service on desktops Chromium doesn't recognize", () => {
  for (const env of [{}, { XDG_CURRENT_DESKTOP: "IceWM" }])
    assert.equal(passwordStore(env, ["freefall"], "linux"), "gnome-libsecret");
});

test("leaves recognized desktops, explicit choices and other systems alone", () => {
  const icewm = { XDG_CURRENT_DESKTOP: "IceWM" };
  assert.equal(
    passwordStore({ XDG_CURRENT_DESKTOP: "KDE" }, [], "linux"),
    null,
  );
  assert.equal(
    passwordStore(icewm, ["--password-store=kwallet6"], "linux"),
    null,
  );
  assert.equal(passwordStore(icewm, [], "win32"), null);
});
