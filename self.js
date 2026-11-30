// Running as a compiled exe (bun build --compile) or as plain `node app.js`.
// Subprocesses (index workers, review, render) are started by running this same program again
// with a subcommand, so they work in both modes.
const path = require("path");
const { spawn, spawnSync } = require("child_process");

const COMPILED = !/^(node|bun)(\.exe)?$/i.test(path.basename(process.execPath));
const APP = path.join(__dirname, "app.js");
const EXE_DIR = path.dirname(process.execPath);
// The exe keeps its data in one fixed folder, so a new version downloaded anywhere finds it.
const DATA_DIR = path.join(process.env.LOCALAPPDATA || path.join(require("os").homedir(), "AppData", "Local"), "melee-combos");

// [command, args] that run `app <sub> ...args`.
function selfCommand(sub, args = []) {
  return COMPILED ? [process.execPath, [sub, ...args]] : [process.execPath, [APP, sub, ...args]];
}

function runSelf(sub, args = [], opts = {}) {
  const [cmd, a] = selfCommand(sub, args);
  const r = spawnSync(cmd, a, { stdio: "inherit", ...opts });
  if (r.status) throw new Error(`${sub} exited with code ${r.status}`);
}

function spawnSelf(sub, args = [], opts = {}) {
  const [cmd, a] = selfCommand(sub, args);
  return spawn(cmd, a, opts);
}

// fs.mkdirSync(dir, { recursive: true }), except that an existing folder is never an error. Bun's
// version throws EEXIST when the folder has the Windows ReadOnly attribute.
function ensureDir(dir) {
  const fs = require("fs");
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (e) {
    if (e.code !== "EEXIST" || !fs.statSync(dir).isDirectory()) throw e;
  }
}

module.exports = { COMPILED, EXE_DIR, DATA_DIR, runSelf, spawnSelf, ensureDir };
