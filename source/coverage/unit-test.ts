import { expect, test } from "vitest";
import { FULL_COVERAGE, NOT_MEASURED, PRESENTATIONAL_COVERAGE } from "@sharadox/vitest-configuration-web-library/coverage";

test("requires full coverage and skips tests, types, fixtures and entry points", () => {
  expect(FULL_COVERAGE).toEqual({ statements: 100, branches: 100, functions: 100, lines: 100 });
  expect(NOT_MEASURED).toEqual(expect.arrayContaining(["**/type.ts", "**/test-fixture/**", "**/entry/**"]));
});

test("holds presentational pieces to 80% on every measure", () => {
  expect(PRESENTATIONAL_COVERAGE).toEqual({ statements: 80, branches: 80, functions: 80, lines: 80 });
});
