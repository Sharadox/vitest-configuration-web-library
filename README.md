# @sharadox/vitest-configuration-web-library

Shared [Vitest](https://vitest.dev) configurations for Sharadox libraries and Next.js applications. One line per project gives:

- **Self-imports:** imports of the package by its own name (`@scope/name/thing`) resolve to the TypeScript source in tests.
- **Test files:** `?(*-)unit-test.ts(x)` are tests and `?(*-)benchmark-test.ts(x)` are benchmarks; `test-fixture/` folders are skipped.
- **React (optional):** JSX through `@vitejs/plugin-react`, readable CSS-module class names, and Sass imports from the code folder.
- **Coverage:** V8 coverage with **100%** statements, branches, functions and lines required for logic; presentational pieces you list (`presentationalPaths`) are held to 80% instead.

## Install

```sh
pnpm add -D vitest @vitest/coverage-v8 @sharadox/vitest-configuration-web-library
# browser-like tests:
pnpm add -D happy-dom
```

## Use

```ts
// vitest.config.ts (a library, code in source/)
import { defineLibraryTest } from "@sharadox/vitest-configuration-web-library/library-test";

export default defineLibraryTest({ root: new URL("./", import.meta.url) });
```

```ts
// vitest.config.ts (a React library)
export default defineLibraryTest({ root: new URL("./", import.meta.url), environment: "happy-dom", react: true });
```

```ts
// vitest.config.ts (a Next.js application, code in src/)
import { defineApplicationTest } from "@sharadox/vitest-configuration-web-library/application-test";

export default defineApplicationTest({ root: new URL("./", import.meta.url) });
```

Run with `vitest run --coverage` so the thresholds are enforced.

## API

| Import                | Export                                                     | Description                                                                                                        |
| --------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `…/library-test`      | `defineLibraryTest(options)`                               | Library configuration, code in `source/`                                                                           |
| `…/library-test`      | `defineProjectTest(folder, options)`                       | The same for any code folder                                                                                       |
| `…/application-test`  | `defineApplicationTest(options)`                           | Next.js application: code in `src/`, `happy-dom` and React by default, `src/app/**` left to end-to-end tests       |
| `…/package-name`      | `readPackageName(root)`                                    | The `name` in `<root>/package.json`                                                                                |
| `…/coverage`          | `FULL_COVERAGE`, `PRESENTATIONAL_COVERAGE`, `NOT_MEASURED` | The thresholds (logic, presentational pieces), and the files never measured (tests, `type.ts`, fixtures, `entry/`) |
| `…/browser-animation` | (a setup file)                                             | A cancelled animation's `finished` rejection is handled, as in browsers (motion cancels animations all the time)   |
| `…/worker-count`      | `testWorkers()`, `countWorkers()`, `readAvailableMemory()` | Test workers sized to the memory available when the run starts (below)                                             |

`options`:

- `root`: the project folder URL (required).
- `environment`: `"node"` or `"happy-dom"` (which also gets the `browser-animation` setup file).
- `react`: boolean.
- `coverage`: per-measure thresholds that override 100.
- `presentationalPaths`: globs, from the project folder, of presentational pieces (components that only draw what they are given; their looks are checked by screenshot tests and review). They are held to `presentationalCoverage` (80 on every measure by default) and every other measured file, the logic, to `coverage`. Never list logic here.

```ts
// vitest.config.ts
export default defineLibraryTest({
  root: new URL("./", import.meta.url),
  environment: "happy-dom",
  react: true,
  presentationalPaths: ["source/icon/**", "source/badge/index.tsx"],
});
```

Vitest's global threshold counts every file, so with presentational paths the configuration sets two glob thresholds instead: `!{…}` (the logic) and `{…}` (the presentational pieces).

Only the package's own name resolves to its source; dependencies keep their published builds. Other `@sharadox` packages are processed by Vitest (not loaded by Node directly), because they use bundler-style imports such as `next/link`.

## Workers follow the machine

Many test runs share one machine (agents in parallel beside continuous integration runners), so every configuration
sizes its workers to the memory available when the run starts, instead of one per core:

- workers = floor((available GB − 4) / 1.5), at least 1 and at most half the cores;
- the memory available is `MemAvailable` from `/proc/meminfo` on Linux (what can be used without swapping), else
  `os.freemem()`;
- `VITEST_MAX_WORKERS=<n>` in the environment, or `--maxWorkers=<n>` on the command line, still decides when given.

On 8 cores with 10 GB available, a run takes 4 workers; with 7 GB, 2; under 5.5 GB, 1.

```ts
import {
  countWorkers,
  readAvailableMemory,
  testWorkers,
} from "@sharadox/vitest-configuration-web-library/worker-count";

countWorkers({ availableBytes: 10 * 1024 ** 3, cores: 8 }); // 4 (both default to this machine, now)
readAvailableMemory(); // bytes, from /proc/meminfo or os.freemem()
testWorkers(); // { maxWorkers: n }, or {} when VITEST_MAX_WORKERS is set (Vitest reads it itself)
```

## Develop

`pnpm verify` runs formatting, lint, type-check, tests with 100% coverage and the build. Branches follow `<feature>.development` → `development` → `index`, and releases are `v<version>` tags on `index`.

## License

Licença de Código Aberto Sharadox (Sharadox Open Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience.
