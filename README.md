<div align="center">

<img src="public/favicon.svg" width="72" alt="">

# MethodLab

**See what a JavaScript method really does.**

Write a value, pick a method, and look at the code, the result and what happened to the original.

**English** · [Español](README.es.md)

![React 19](https://img.shields.io/badge/React_19-181B1A?style=flat-square&logo=react&logoColor=E8C547)
![TypeScript](https://img.shields.io/badge/TypeScript-181B1A?style=flat-square&logo=typescript&logoColor=E8C547)
![Vite](https://img.shields.io/badge/Vite-181B1A?style=flat-square&logo=vite&logoColor=E8C547)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-181B1A?style=flat-square&logo=tailwindcss&logoColor=E8C547)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/images/home-light-en.webp">
  <img src="docs/images/home-dark-en.webp" width="900" alt="MethodLab home page: sort() reorders the array 12, 20, 5, 8, with a line from each value to its new place">
</picture>

<br>

</div>

Does `sort()` change my array? What does `forEach()` give back? When is `find()` better than `filter()`? MethodLab answers by running the method on a value you write, and showing you everything that happened.

- **87 methods** for arrays, strings, objects, numbers and booleans, each with its use, its traps and its alternatives
- **Step-by-step playback** of what a callback does with each element
- **22 comparisons** of methods that people often confuse
- **25 challenges** to practice picking the right method
- **English and Spanish**, dark and light theme, from phones to large screens

## The playground

Write a value and MethodLab detects its type and lists its methods. Change the arguments, run it, and see the code, the returned value and whether the original changed.

<div align="center"><img src="docs/images/playground-en.webp" width="900" alt="The playground with reduce(): arguments, generated code, the result 100 and the unchanged original"></div>

### Step by step

`map`, `filter`, `find`, `some`, `every` and `reduce` can be played one element at a time.

<div align="center"><img src="docs/images/steps-en.gif" width="620" alt="filter() checks 10, 20, 30 and 40 one by one, and keeps 30 and 40"></div>

## Compare

Run two methods on the same value and see exactly where they differ.

<div align="center"><img src="docs/images/compare-en.webp" width="900" alt="map() and forEach() side by side: one returns a new array, the other returns undefined"></div>

## Challenges

Read a small problem and pick the method that solves it best. Every option runs for real, so a wrong answer shows what it would have done.

<div align="center"><img src="docs/images/challenges-en.webp" width="900" alt="A solved challenge: reduce() is the right method for the total of a cart"></div>

## On any screen

<div align="center"><img src="docs/images/phones-en.webp" width="760" alt="MethodLab on a phone: home page, playground and comparison"></div>

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.22.2+, 24.15+ or 26+.

```bash
git clone https://github.com/X3rez/method-lab.git
cd method-lab
npm install
npm run dev
```

Then open the address shown in the terminal.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm test` | Runs all the tests |
| `npm run build` | Checks the types and builds for production |

## Safe and private

What you write is read as a plain value and is **never executed as code**. The code on screen always matches what ran, and the tests check it by running the generated programs separately.

There is no account and no server. Favorites, progress and settings stay in your browser.

## Built with

React, TypeScript, Vite, Tailwind CSS, GSAP, CodeMirror, Radix UI and Vitest.

To learn how it works inside or add a method, read [Working on MethodLab](docs/development.md).

## License

[MIT](LICENSE)
