/* ============================================================
   ZawahrahMC · Build script
   يقرأ المصدر النظيف من _src ويعمّيه في js/ (النسخة المنشورة)
   ============================================================ */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const files = [
  ["_src/app.src.js", "js/app.js"],
  ["_src/guard.src.js", "js/guard.js"]
];

const OBF = [
  "--compact true",
  "--control-flow-flattening true",
  "--control-flow-flattening-threshold 0.75",
  "--dead-code-injection true",
  "--dead-code-injection-threshold 0.3",
  "--identifier-names-generator hexadecimal",
  "--numbers-to-expressions true",
  "--self-defending true",
  "--simplify true",
  "--split-strings true",
  "--split-strings-chunk-length 8",
  "--string-array true",
  "--string-array-encoding base64",
  "--string-array-rotate true",
  "--string-array-shuffle true",
  "--string-array-threshold 1",
  "--string-array-wrappers-count 3",
  "--rename-globals false",
  "--transform-object-keys false"
].join(" ");

const shell = process.platform === "win32" ? "cmd.exe" : "/bin/sh";

files.forEach(function (pair) {
  const src = path.join(root, pair[0]);
  const out = path.join(root, pair[1]);
  console.log("==>", pair[0], "->", pair[1]);
  execSync('npx -y javascript-obfuscator "' + src + '" --output "' + out + '" ' + OBF, { stdio: "inherit", cwd: root, shell: shell, timeout: 300000 });
  execSync('node --check "' + out + '"', { stdio: "inherit", cwd: root, shell: shell, timeout: 60000 });
  const size = fs.statSync(out).size;
  console.log("OK:", out, (size / 1024).toFixed(1) + " KB");
});

console.log("Build done.");