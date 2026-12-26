<div align="center">

<img src="public/favicon.svg" width="88" alt="project logo" />

# Data Structures & Algorithms, Step by Step

**An interactive Persian (right-to-left) visualizer where every algorithm can be paused, rewound and watched line by line.**

[![Deploy to GitHub Pages](https://github.com/OmidBehzadpoor/data-structures-visualizer/actions/workflows/deploy.yml/badge.svg)](https://github.com/OmidBehzadpoor/data-structures-visualizer/actions/workflows/deploy.yml)
![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)

[**Open the live site →**](https://omidbehzadpoor.github.io/data-structures-visualizer/)

</div>

---

<div align="center">

<img src="docs/screenshots/josephus.gif" width="640" alt="The Josephus problem running: people in a circle are removed one by one until one is left" />

<sub>A GIF exported by the site itself: the Josephus problem with 8 people and k = 2</sub>

</div>

## Why this project

Reading pseudocode tells you *what* an algorithm does. Watching a pointer move, a subtree rotate or an array split in half shows you *how*.

This site follows the **Data Structures course at Amirkabir University of Technology (Tehran Polytechnic)**, lecture sessions 2–15, and turns its topics into simulators you can drive with your own input.

> The website is written in Persian. This README is in English for developers.

## What you can do

- ▶️ **Play, pause, step back and forth**, and change the speed
- 🔦 **Follow the code**: where a chapter has code, the running line is highlighted
- 💬 **Read what just happened**, explained in Persian at every step
- ✏️ **Try your own input** in the simulators, or start from a ready-made example
- 🎞️ **Export a run as a GIF** to drop into notes or slides
- 🔊 **Hear the algorithm**, with sound effects you can switch off
- 🌗 **Light and dark themes**, site-wide search and a skip-to-content link
- 📐 **Readable math**, rendered with KaTeX
- ⌨️ **Keyboard friendly**: ← → step through a run; with the simulator focused, Space plays and pauses, Home and End jump to the ends
- 📱 **Made for phones too**: swipe to step, zoom into large figures, controls that stay within reach, and it can be added to the home screen

## Screenshots

| Home | Merge sort, with its code |
| --- | --- |
| <img src="docs/screenshots/home.png" alt="Home page with the list of chapters" /> | <img src="docs/screenshots/merge-sort.png" alt="Merge sort split tree next to the highlighted Python code" /> |
| **Red-black tree (dark theme)** | **Binary search tree (dark theme)** |
| <img src="docs/screenshots/red-black-dark.png" alt="Red-black tree insert fix-up in the dark theme" /> | <img src="docs/screenshots/bst-dark.png" alt="Binary search tree insertion in the dark theme" /> |

**Strassen’s matrix multiplication**

<img src="docs/screenshots/strassen.png" alt="Strassen's seven products and the resulting matrix" />

**On a phone**

<div align="center">
<img src="docs/screenshots/mobile.png" width="720" alt="Three phone screens: home page, merge sort with the player controls, and the chapter menu" />
</div>

## Chapters

| Topic | Chapters | Sessions |
| --- | --- | --- |
| **Sorting** | Bubble · Counting · Insertion · Selection · Side-by-side comparison | 2 |
| **Algorithm analysis** | Insertion sort analysis · Growth of functions · Sequential algorithms · Recursion and the master theorem | 3–6 |
| **Linear structures** | Arrays and linked lists · Josephus problem · Stack · Queue · Bracket matching | 7–8 |
| **Hashing** | Chaining and open addressing | 12 |
| **Trees and graphs** | Tree · Binary search tree · Heap and priority queue · Graph · Red-black tree | 9–11, 13–14 |
| **Divide and conquer** | Introduction · Merge sort · Power problem · Matrix multiplication and Strassen | 15 |

## For the curious (outside the course)

the L-tromino tiling problem (pick the empty cell by tapping the board), Quick Sort (last or random pivot, with a measured worst-versus-average comparison), AVL tree, B-tree (order 3, 4 or 5), B+ tree, Bucket Sort and Radix Sort, each with a step-by-step simulator, a full lesson and a complexity analysis. Radix Sort distributes numbers into ten queues digit by digit, shows the array after every pass, and its analysis tab has a live calculator that compares bases for your own n and maximum value. An unknown address shows a small snake game whose body is a FIFO queue.

## Quick start

You need [Node.js](https://nodejs.org/) 22 (the version used in CI).

```bash
git clone https://github.com/OmidBehzadpoor/data-structures-visualizer.git
cd data-structures-visualizer
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the unit tests (Vitest) |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run test:e2e` | Build, then run the browser tests (Playwright) |

Before the first browser test run: `npx playwright install chromium`

## How it works

The algorithm and the picture are completely separate. An algorithm never draws anything: it runs once and records a list of **steps**. The player then moves through that list, which is why stepping backwards is free.

```mermaid
flowchart LR
    I[Your input] --> A[Algorithm<br/>src/algorithms]
    A -->|"Step[]: state, code line, message, highlight"| P[Player<br/>src/player]
    P --> V[View<br/>src/visualizers]
    P --> C[Code and explanation]
    P --> X[GIF and sound]
```

Because the algorithms are plain functions with no UI code, they are easy to test on their own.

```
src/
  algorithms/    algorithm logic, one step list per run
  content/       lesson texts, code samples, examples and input limits
  pages/         one page per chapter
  components/    shared interface pieces
  visualizers/   graphic views of the data structures
  player/        the step player
  gif/           GIF export
  audio/         sound effects
tests/           unit tests
e2e/             browser tests
```

## Quality checks

- **Unit tests** check the algorithms, several of them against independent brute-force versions (for example Strassen against ordinary matrix multiplication) and against examples from the lectures.
- **Preset tests** make sure the ready-made examples of the merge sort, power, Josephus and matrix pages are accepted by those pages' own input rules.
- **Browser tests** open every chapter on desktop and mobile sizes and cover GIF export, accessibility basics and sound.

Every push to `master` runs the unit tests, the build and the browser tests. The site is published to GitHub Pages **only if all of them pass** ([workflow](.github/workflows/deploy.yml)).

## Add a chapter

1. Write the algorithm in `src/algorithms/` and let it return its steps.
2. Draw a step in `src/visualizers/`.
3. Combine them in a page under `src/pages/` (`StepLab` provides the player).
4. Register the page in `src/content/chapters.ts`, `src/App.tsx` and `src/content/siteSearch.ts`.
5. Add tests in `tests/`.

## Built with

React · TypeScript · Vite · Tailwind CSS · React Router · KaTeX · Motion · Tone.js · gifenc · Vitest · Playwright

The [Vazirmatn](https://github.com/rastikerdar/vazirmatn) font is bundled with the project, so the site does not need Google Fonts.
