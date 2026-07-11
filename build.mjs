#!/usr/bin/env node
// Build the 3U Maths static site (GitHub Pages) from data/*.json.
// Each topic file is an array of { id, topic, question, solution, marks, difficulty }.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const TOPICS = [
  { slug: "functions", title: "Functions & Polynomials" },
  { slug: "trigonometry", title: "Trigonometry" },
  { slug: "calculus", title: "Calculus" },
  { slug: "induction", title: "Mathematical Induction" },
  { slug: "vectors", title: "Vectors" },
  { slug: "combinatorics", title: "Combinatorics & Binomial" },
];

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const MATHJAX = `<script>
MathJax = {
  tex: { inlineMath: [['$','$'],['\\\\(','\\\\)']], displayMath: [['$$','$$'],['\\\\[','\\\\]']] },
  svg: { fontCache: 'global' }
};
</script>
<script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js" async></script>`;

const CSS = `
:root{--bg:#0f1420;--card:#161d2e;--ink:#e8eef7;--mut:#95a3ba;--accent:#31c48d;--line:#26314a}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,"SF Pro Text","Segoe UI",Roboto,Arial,sans-serif}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:900px;margin:0 auto;padding:32px 20px 80px}
header.site{border-bottom:1px solid var(--line)}
.hero{max-width:900px;margin:0 auto;padding:40px 20px 28px}
.hero h1{font-size:40px;margin:0 0 6px;letter-spacing:-.5px}
.hero p{color:var(--mut);margin:6px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin-top:24px}
.tcard{display:block;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px;transition:.15s}
.tcard:hover{border-color:var(--accent);transform:translateY(-2px);text-decoration:none}
.tcard h3{margin:0 0 6px;font-size:22px;color:var(--ink)}
.tcard .n{color:var(--mut);font-size:14px}
.back{display:inline-block;margin-bottom:18px;color:var(--mut)}
.q{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px;margin:16px 0}
.q .head{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}
.q .num{font-weight:700;font-size:18px}
.badge{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;text-transform:uppercase;letter-spacing:.5px}
.badge.marks{background:rgba(49,196,141,.15);color:#7fe3bb;border:1px solid rgba(49,196,141,.35)}
.badge.easy{background:rgba(46,204,113,.14);color:#7ee6a8;border:1px solid rgba(46,204,113,.4)}
.badge.medium{background:rgba(224,167,46,.14);color:#f0cd84;border:1px solid rgba(224,167,46,.4)}
.badge.hard{background:rgba(229,83,60,.14);color:#f0937f;border:1px solid rgba(229,83,60,.4)}
.qbody{white-space:pre-wrap}
details{margin-top:14px;border-top:1px dashed var(--line);padding-top:12px}
summary{cursor:pointer;color:var(--accent);font-weight:600;list-style:none}
summary::-webkit-details-marker{display:none}
summary::before{content:"\\25B8  ";color:var(--accent)}
details[open] summary::before{content:"\\25BE  "}
.solution{white-space:pre-wrap;margin-top:12px;color:#dbe4f2}
footer{border-top:1px solid var(--line);color:var(--mut);font-size:14px;padding:24px 20px;text-align:center}
.note{color:var(--mut);font-size:13px;margin-top:26px;border-top:1px solid var(--line);padding-top:16px}
`;

function page(title, bodyInner, withMath) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>${CSS}</style>
${withMath ? MATHJAX : ""}
</head><body>${bodyInner}
<footer>3U Maths &middot; Original NSW HSC Mathematics Extension 1 practice questions by Ghalib Ahmad. Not affiliated with or endorsed by NESA. Questions are original and exam-style, not reproductions of past papers.</footer>
</body></html>`;
}

function loadTopic(slug) {
  const p = `data/${slug}.json`;
  if (!existsSync(p)) return [];
  try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { console.error(`skip ${slug}: ${e.message}`); return []; }
}

const counts = {};
let total = 0;

for (const t of TOPICS) {
  const qs = loadTopic(t.slug);
  counts[t.slug] = qs.length;
  total += qs.length;
  if (!qs.length) continue;
  const items = qs.map((q) => {
    const diff = (q.difficulty || "").toLowerCase();
    const marks = q.marks ? `<span class="badge marks">${esc(q.marks)} mark${q.marks == 1 ? "" : "s"}</span>` : "";
    const dbadge = diff ? `<span class="badge ${diff}">${esc(diff)}</span>` : "";
    return `<div class="q"><div class="head"><span class="num">Question ${esc(q.id)}</span>${marks}${dbadge}</div>
<div class="qbody">${esc(q.question)}</div>
<details><summary>Show solution</summary><div class="solution">${esc(q.solution)}</div></details></div>`;
  }).join("\n");
  const body = `<div class="wrap"><a class="back" href="index.html">&larr; All topics</a>
<h1>${esc(t.title)}</h1><p style="color:var(--mut)">${qs.length} questions with worked solutions</p>
${items}</div>`;
  writeFileSync(`${t.slug}.html`, page(`${t.title} — 3U Maths`, body, true));
  console.log(`wrote ${t.slug}.html (${qs.length})`);
}

const cards = TOPICS.map((t) =>
  `<a class="tcard" href="${t.slug}.html"><h3>${esc(t.title)}</h3><div class="n">${counts[t.slug] || 0} questions</div></a>`
).join("\n");

const index = `<header class="site"><div class="hero">
<h1>3U Maths</h1>
<p>NSW HSC <strong>Mathematics Extension 1</strong> &mdash; ${total} original, exam-level practice questions with full worked solutions.</p>
<p style="font-size:14px">By Ghalib Ahmad &middot; original exam-style questions across every Extension 1 topic.</p>
<p style="font-size:14px">Also available: <a href="https://ghaliba3.github.io/4Umaths/">4U Maths &mdash; Mathematics Extension 2 &rarr;</a></p>
</div></header>
<div class="wrap"><div class="grid">${cards}</div>
<p class="note">These are <strong>original</strong> practice questions written in the style and at the difficulty of the HSC Mathematics Extension 1 examination. They are not reproductions of NESA past papers. Tap a topic, then &ldquo;Show solution&rdquo; under any question.</p></div>`;
writeFileSync("index.html", page("3U Maths — HSC Mathematics Extension 1 Practice", index, false));
console.log(`wrote index.html (total ${total} questions)`);
