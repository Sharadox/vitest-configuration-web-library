export interface TestOptions {
  /** The project folder: pass `new URL("./", import.meta.url)` from vitest.config.ts. */
  root: URL | string;
  /** Where tests run: "node" (default) or "happy-dom" (browser APIs for components). */
  environment?: "node" | "happy-dom";
  /** Compile JSX with React and give CSS modules readable class names. */
  react?: boolean;
  /** Required coverage per measure; 100 by default. */
  coverage?: Partial<Record<"statements" | "branches" | "functions" | "lines", number>>;
  /**
   * Globs, from the project folder, of presentational pieces (components that only draw what they are given): they
   * are held to `presentationalCoverage`, and every other measured file (the logic) to `coverage`. For example
   * `["source/icon/**", "source/badge/index.tsx"]`.
   */
  presentationalPaths?: readonly string[];
  /** Required coverage per measure of the presentational paths; 80 by default. */
  presentationalCoverage?: Partial<Record<"statements" | "branches" | "functions" | "lines", number>>;
}
