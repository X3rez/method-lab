# MethodLab

An interactive playground for learning programming methods. Write a value, pick a method, and see what JavaScript really does with it.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run all tests |
| `npm run build` | Type-check and build for production |

## How it works

- `src/core` holds the shared contracts and the execution engine. It knows nothing about React or JavaScript specifics.
- `src/languages/javascript` holds the literal parser, method catalog, explanations and code generator.
- `src/features` holds the interface. It only talks to a `LanguageDefinition`.

User input is parsed as literal values and never executed. Callbacks are small expression trees that are both printed as code and evaluated, so the code on screen always matches the run. The conformance tests check this by running the generated programs in an isolated Node context.

The step-by-step visualizers in `src/features/visualizers` replay the callback calls the engine recorded. To give a method one, set `visualizer` in its definition.

Favorites, recent methods, the last value of each type and the open method are saved in the browser's localStorage. The interface language and the theme are saved there too. Nothing leaves the device. The address (`#array.map`) links to a method. Without one, the home page opens.

## Languages of the interface

The interface is in English and Spanish. It follows the browser until the user picks one. Code, method names and example values stay the same in both.

- Interface texts go through `t('English text')`. Its Spanish version is in `src/i18n/es.ts`, with the English text as the key. Pass `t()` a literal, because a test looks for them in the source.
- Explanations, comparisons, challenges and search words in Spanish are in `src/languages/javascript/es`, which is only loaded when needed.
- `npm test` fails if any text is missing, left over, or mentions different code than the English one.

## Themes

Dark is the default. The light theme only overrides variables in `src/design/index.css`. Use `accent` for filled surfaces, and `mark` for yellow text, icons and lines, which needs a darker tone on light backgrounds.

## Comparisons and challenges

Both live in `src/languages/javascript/content` as `comparisons.ts` and `challenges.ts`. Each entry names real methods, a value and the arguments to use. `npm test` runs all of them: a challenge fails if its answer does not produce the goal, and any other option that also reaches it has to be listed in `practice.test.ts`.

The six runs on the home page are in `demo.ts`, next to them. Every line in that drawing comes from the recorded run.

## Adding a method

Every method also needs search words in `content/keywords.ts`, and its explanation and search words in Spanish in `es`. A test fails if they are missing. A new category needs an icon in `src/features/explorer/categoryIcons.ts`, also covered by a test.

1. Add its explanation to `src/languages/javascript/content`.
2. Add its definition to `src/languages/javascript/methods/index.ts`.
3. Run `npm test`. Explanations, examples and generated code are checked automatically.
