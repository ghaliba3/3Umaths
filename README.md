# 3U Maths — HSC Mathematics Extension 1 Practice

300 **original**, exam-level practice questions with full worked solutions for the
NSW HSC **Mathematics Extension 1** course, published as a static site at
**https://ghaliba3.github.io/3Umaths/**.

The questions are written in the style and at the difficulty of the HSC
Extension 1 examination across every syllabus topic. They are **original,
exam-style questions — not reproductions of NESA past papers.** This project is
not affiliated with or endorsed by NESA.

## Topics (50 questions each)

- Functions & Polynomials
- Trigonometry (inverse trig, identities, equations)
- Calculus (rates of change, integration, growth & decay, differential equations)
- Mathematical Induction
- Vectors (2D vectors and projectile motion)
- Combinatorics & Binomial (counting, binomial theorem, binomial distribution)

## Layout

- `data/<topic>.json` — source questions: `{ id, topic, question, solution, marks, difficulty }`.
  Question and solution text use LaTeX (`$...$` inline, `$$...$$` display), rendered with MathJax.
- `build.mjs` — generates the static site (`index.html` + one page per topic).
- `scripts/check-latex.mjs` — validates LaTeX/JSON escaping integrity per topic file.

## Build

```sh
node build.mjs
```

The site is plain static HTML + the MathJax CDN — no build dependencies.

## Author

Ghalib Ahmad.
