import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import type { ViteUserConfig } from "vitest/config";
import {
  FULL_COVERAGE,
  NOT_MEASURED,
  PRESENTATIONAL_COVERAGE,
} from "@sharadox/vitest-configuration-web-library/coverage";
import { readPackageName } from "@sharadox/vitest-configuration-web-library/package-name";
import type { TestOptions } from "@sharadox/vitest-configuration-web-library/library-test/type";
import { testWorkers } from "@sharadox/vitest-configuration-web-library/worker-count";

/** Where style-web-library's Sass helpers are, from the project's root. */
const STYLE_HELPER_PATH = "node_modules/@sharadox/style-web-library/distribution/";

/** The setup file browser-like tests get, beside this file (TypeScript in source, JavaScript once built). */
const BROWSER_ANIMATION = fileURLToPath(
  import.meta.url.replace(/library-test\/index\.(\w+)$/, "browser-animation/index.$1"),
);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** One glob matching any of the given ones. */
const anyOf = (globs: readonly string[]) => (globs.length === 1 ? globs[0]! : `{${globs.join(",")}}`);

/**
 * The coverage thresholds: 100% by default (or `coverage`) for every file; with presentational paths, those are held
 * to `presentationalCoverage` and every other file to `coverage`, each by its own glob (Vitest's global threshold
 * would count the presentational files too).
 */
function thresholdsOf({ coverage, presentationalPaths = [], presentationalCoverage }: TestOptions) {
  const logic = { ...FULL_COVERAGE, ...coverage };
  if (presentationalPaths.length === 0) return logic;
  const presentational = anyOf(presentationalPaths);
  return {
    [`!${presentational}`]: logic,
    [presentational]: { ...PRESENTATIONAL_COVERAGE, ...presentationalCoverage },
  };
}

/**
 * Builds the Vitest configuration of a project whose code lives in `folder` (`source` for libraries, `src` for
 * Next.js applications): imports of the package by its own name resolve to that folder, `?(*-)unit-test.ts(x)` and
 * `?(*-)benchmark-test.ts(x)` files are tests, fixtures are skipped, coverage must reach the thresholds (100% for logic;
 * `presentationalPaths` held to less), and the workers are sized to the memory available when the run starts
 * (`testWorkers`).
 */
export function defineProjectTest(folder: string, options: TestOptions): ViteUserConfig {
  const { root, environment = "node", react: withReact = false } = options;
  const name = readPackageName(root);
  const code = fileURLToPath(new URL(`${folder}/`, root));
  return {
    plugins: withReact ? [react()] : [],
    // Only the package's own imports resolve to its source; dependencies keep their published builds.
    resolve: { alias: [{ find: new RegExp(`^${escape(name)}/(.*)$`), replacement: `${code}$1` }] },
    // The project's own code, then style-web-library's shared Sass helpers (`@use "style-helper"`).
    css: { preprocessorOptions: { scss: { loadPaths: [code, fileURLToPath(new URL(STYLE_HELPER_PATH, root))] } } },
    test: {
      environment,
      // Several agents' runs share one machine: each takes only the workers the memory left allows.
      ...testWorkers(),
      ...(environment === "happy-dom" ? { setupFiles: [BROWSER_ANIMATION] } : {}),
      ...(withReact ? { css: { modules: { classNameStrategy: "non-scoped" as const } } } : {}),
      include: [`${folder}/**/?(*-)unit-test.{ts,tsx}`],
      exclude: ["**/node_modules/**", "**/test-fixture/**"],
      // Sharadox packages ship bundler-style ESM (for example `import Link from "next/link"`), so Vitest processes
      // them like source instead of handing them to Node.
      server: { deps: { inline: [/@sharadox\//] } },
      benchmark: { include: [`${folder}/**/?(*-)benchmark-test.{ts,tsx}`] },
      coverage: {
        provider: "v8",
        include: [`${folder}/**/*.{ts,tsx}`],
        exclude: [...NOT_MEASURED],
        thresholds: thresholdsOf(options),
      },
    },
  };
}

/**
 * The Vitest configuration of a library (code in `source/`).
 *
 * @example
 * // vitest.config.ts
 * import { defineLibraryTest } from "@sharadox/vitest-configuration-web-library/library-test";
 * export default defineLibraryTest({ root: new URL("./", import.meta.url), environment: "happy-dom", react: true });
 */
export function defineLibraryTest(options: TestOptions): ViteUserConfig {
  return defineProjectTest("source", options);
}
