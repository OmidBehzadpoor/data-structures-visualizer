# Data Structures & Algorithms — Interactive Visualizer

An interactive website (Persian, right-to-left) that shows algorithms and data structures step by step.
It was built for the Data Structures course at Amirkabir University of Technology (Tehran Polytechnic).
All course content on the site comes from the course slides (sessions 2–14).

> The website itself is in Persian. This README is in English for developers.

## Chapters

| Section | Pages |
| --- | --- |
| Sorting | Bubble sort, counting sort, insertion sort, selection sort, sorting comparison |
| Algorithm analysis | Insertion sort analysis, growth of functions, analysis of sequential algorithms, recursion and the master theorem |
| Data structures | Array and linked list, Josephus problem, stack, queue, bracket matching, hashing |
| Trees and graphs | Tree, binary search tree (BST), heap and priority queue, graph, red-black tree |
| Divide and conquer | Introduction, merge sort, the power problem, matrix multiplication and Strassen's algorithm |

## Features

- Step-by-step player (previous/next, autoplay, speed) with the running line of code highlighted and a Persian explanation for each step
- Custom input for most simulators
- GIF export of the run, with a cancel button
- Math formulas with KaTeX
- Light and dark themes, site search, "skip to content" link
- Sound effects with an on/off switch

## Getting started

You need Node.js (CI uses version 22).

```bash
npm ci            # install dependencies
npm run dev       # run locally
npm test          # unit tests (Vitest)
npm run build     # type-check and build into dist/
npm run preview   # preview the production build
npm run test:e2e  # Playwright tests (runs a build first)
```

Before the first e2e run, install the browser: `npx playwright install chromium`

## Project structure

```
src/
  algorithms/   algorithm logic; each algorithm produces a list of steps (Step)
  content/      lesson texts, code samples and quizzes
  pages/        one page per chapter
  components/   shared UI components
  visualizers/  graphic views of the data structures
  player/       the step player
  gif/          GIF export
  audio/        sound effects
tests/          unit tests
e2e/            Playwright tests
```

## Deployment

Every push to the `master` branch runs a GitHub Actions workflow (`.github/workflows/deploy.yml`).
It runs the unit tests, the build and the e2e tests, and if all pass, it publishes the site to GitHub Pages.

## Font

The Vazirmatn font is bundled with the project through the `@fontsource/vazirmatn` package, so the site does not need Google Fonts.
