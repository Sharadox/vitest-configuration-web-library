import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test, vi } from "vitest";
import { defineLibraryTest } from "@sharadox/vitest-configuration-web-library/library-test";

const root = new URL("./test-fixture/project/", import.meta.url);
const source = fileURLToPath(new URL("source/", root));

describe("defineLibraryTest", () => {
  test("resolves the package's own name to source/ and finds the tests", () => {
    const configuration = defineLibraryTest({ root });
    const [alias] = configuration.resolve!.alias as { find: RegExp; replacement: string }[];
    expect("@example/project/style/token".replace(alias!.find, alias!.replacement)).toBe(`${source}style/token`);
    expect(alias!.find.test("@example/project-other/x")).toBe(false);
    expect(configuration.test).toMatchObject({
      environment: "node",
      include: ["source/**/?(*-)unit-test.{ts,tsx}"],
      exclude: ["**/node_modules/**", "**/test-fixture/**"],
      benchmark: { include: ["source/**/?(*-)benchmark-test.{ts,tsx}"] },
    });
    expect(configuration.plugins).toEqual([]);
    expect(configuration.resolve).not.toHaveProperty("conditions");
    expect(configuration.test!.server).toEqual({ deps: { inline: [/@sharadox\//] } });
  });

  test("measures every source file and requires full coverage", () => {
    expect(defineLibraryTest({ root }).test!.coverage).toMatchObject({
      provider: "v8",
      include: ["source/**/*.{ts,tsx}"],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    });
    expect(defineLibraryTest({ root, coverage: { branches: 90 } }).test!.coverage).toMatchObject({
      thresholds: { statements: 100, branches: 90 },
    });
  });

  test("gives browser-like tests the animation setup (cancelled animations handled, as in browsers)", () => {
    const [setup] = defineLibraryTest({ root, environment: "happy-dom" }).test!.setupFiles as string[];
    expect(setup).toMatch(/browser-animation\/index\.(ts|js)$/);
    expect(existsSync(setup!)).toBe(true);
    expect(defineLibraryTest({ root }).test).not.toHaveProperty("setupFiles");
  });

  test("adds React, readable CSS module names and Sass imports from source/", () => {
    const configuration = defineLibraryTest({ root, environment: "happy-dom", react: true });
    expect(configuration.plugins!.length).toBeGreaterThan(0);
    expect(configuration.test).toMatchObject({
      environment: "happy-dom",
      css: { modules: { classNameStrategy: "non-scoped" } },
    });
    expect(configuration.css).toEqual({
      preprocessorOptions: {
        scss: {
          loadPaths: [source, fileURLToPath(new URL("node_modules/@sharadox/style-web-library/distribution/", root))],
        },
      },
    });
  });

  test("sizes its workers to the memory available, unless VITEST_MAX_WORKERS says how many", () => {
    vi.stubEnv("VITEST_MAX_WORKERS", "");
    const workers = defineLibraryTest({ root }).test!.maxWorkers;
    expect(workers).toBeGreaterThanOrEqual(1);
    vi.stubEnv("VITEST_MAX_WORKERS", "3");
    expect(defineLibraryTest({ root }).test).not.toHaveProperty("maxWorkers");
    vi.unstubAllEnvs();
  });
});
