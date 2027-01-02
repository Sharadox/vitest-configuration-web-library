# Changelog

What changed in each version of `@sharadox/vitest-configuration-web-library`, newest first.

## 0.4.0

presentationalPaths: presentational pieces held to a lower coverage threshold (80% by default, presentationalCoverage) while the logic stays at 100%; PRESENTATIONAL_COVERAGE. A shorter agent guide.

## 0.3.0

Test workers follow the machine: every configuration sets `maxWorkers` from the memory available when the run starts (floor((GB - 4) / 1.5), at least 1, at most half the cores; `/proc/meminfo` on Linux, else `os.freemem()`), so parallel runs no longer exhaust memory. `VITEST_MAX_WORKERS` or `--maxWorkers` still decides when given. New `worker-count` module: `testWorkers`, `countWorkers`, `readAvailableMemory`.

## 0.2.2

License hub layout (LICENSE.md, texts in source/license), AGENTS.md, flat workspace paths, verb-named scripts and changelog entries for every version; no change to the code.

## 0.2.1

happy-dom projects get a setup file (browser-animation): a cancelled animation's finished promise rejects as handled, as in browsers, so motion 14 (which animates natively) doesn't fail tests with unhandled rejections.

## 0.2.0

style-web-library's Sass helpers (`style-helper`) are on the Sass load path, so `@use "style-helper"` works in every library, test and site.

## 0.1.4

- American English; engines follows the Node.js LTS (#7)

## 0.1.3

- Process @sharadox packages with Vitest (0.1.3) (#5)

## 0.1.2

- Only the package's own imports resolve to source (0.1.2) (#3)

## 0.1.1

- Self-imports resolve to the source in Vite and Node (#1)

## 0.1.0

- Start vitest-configuration-web-library (0.1.0)
