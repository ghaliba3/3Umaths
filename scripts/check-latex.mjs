#!/usr/bin/env node
// Validate LaTeX integrity of a topic file AFTER JSON.parse.
// Correct: LaTeX commands have a SINGLE backslash in the parsed string (e.g. \frac).
// FAILs if backslashes are missing (stripped/bare) or doubled (over-escaped).
import { readFileSync } from "node:fs";

const slug = process.argv[2];
const q = JSON.parse(readFileSync(`data/${slug}.json`, "utf8"));
const t = q.map((x) => `${x.question}\n${x.solution}`).join("\n");

let single = 0, dbl = 0;
for (let i = 0; i < t.length; i++) {
  if (t[i] === "\\") { single++; if (t[i + 1] === "\\") { dbl++; i++; } }
}

// Distinctive LaTeX commands: a bare (unbackslashed, whole-word) occurrence = broken.
const CMDS = ["frac", "dfrac", "tfrac", "sqrt", "cdot", "overline", "overrightarrow",
  "binom", "pmatrix", "bmatrix", "infty", "theta", "alpha", "beta", "gamma",
  "lambda", "omega", "Delta", "Omega", "partial", "vec", "begin"];
const isAlpha = (c) => /[A-Za-z]/.test(c || "");
let bare = 0; const bareEx = new Set();
for (const c of CMDS) {
  let idx = 0;
  while ((idx = t.indexOf(c, idx)) !== -1) {
    const prev = t[idx - 1] || "";
    const next = t[idx + c.length] || "";
    // whole word, not preceded by a backslash, not embedded in a longer word
    if (prev !== "\\" && !isAlpha(prev) && !isAlpha(next)) { bare++; bareEx.add(c); }
    idx += c.length;
  }
}

const overEscaped = dbl > 20 || dbl > single * 0.25;
const pass = single >= 40 && !overEscaped && bare === 0;
console.log(`${slug}: backslashes=${single} doubleBackslash=${dbl} bareCommands=${bare}` +
  (bareEx.size ? ` (${[...bareEx].slice(0, 8).join(",")})` : "") +
  ` => ${pass ? "PASS" : "FAIL" + (overEscaped ? " [over-escaped: halve backslashes]" : "") + (bare ? " [bare command: add backslash]" : "") + (single < 40 ? " [too few backslashes]" : "")}`);
process.exit(pass ? 0 : 1);
