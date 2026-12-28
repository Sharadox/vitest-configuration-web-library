import { expect, test } from "vitest";
import {
  countWorkers,
  readAvailableMemory,
  testWorkers,
} from "@sharadox/vitest-configuration-web-library/worker-count";

const GIBIBYTE = 1024 ** 3;
const MEMORY_INFORMATION =
  "MemTotal:       23068672 kB\nMemFree:         6291456 kB\nMemAvailable:   15728640 kB\nBuffers:  1 kB\n";

test("gives one worker per 1.5 GB of memory available beyond 4 GB, at least 1 and at most half the cores", () => {
  expect(countWorkers({ availableBytes: 15 * GIBIBYTE, cores: 8 })).toBe(4); // floor(11 / 1.5) = 7, half the cores 4
  expect(countWorkers({ availableBytes: 10 * GIBIBYTE, cores: 8 })).toBe(4); // floor(6 / 1.5) = 4
  expect(countWorkers({ availableBytes: 8.4 * GIBIBYTE, cores: 8 })).toBe(2); // floor(4.4 / 1.5) = 2
  expect(countWorkers({ availableBytes: 7 * GIBIBYTE, cores: 32 })).toBe(2);
  expect(countWorkers({ availableBytes: 5 * GIBIBYTE, cores: 8 })).toBe(1); // floor(1 / 1.5) = 0
  expect(countWorkers({ availableBytes: 2 * GIBIBYTE, cores: 8 })).toBe(1); // below 4 GB
  expect(countWorkers({ availableBytes: 64 * GIBIBYTE, cores: 1 })).toBe(1); // half of one core
  expect(countWorkers({ availableBytes: 64 * GIBIBYTE, cores: 32 })).toBe(16);
});

test("reads the memory available from /proc/meminfo on Linux, else from os.freemem()", () => {
  const freeMemory = () => 3 * GIBIBYTE;
  expect(readAvailableMemory({ platform: "linux", readMemoryInformation: () => MEMORY_INFORMATION, freeMemory })).toBe(
    15 * GIBIBYTE,
  );
  expect(readAvailableMemory({ platform: "darwin", readMemoryInformation: () => MEMORY_INFORMATION, freeMemory })).toBe(
    3 * GIBIBYTE,
  );
  const unreadable = () => {
    throw new Error("ENOENT");
  };
  expect(readAvailableMemory({ platform: "linux", readMemoryInformation: unreadable, freeMemory })).toBe(3 * GIBIBYTE);
  expect(readAvailableMemory({ platform: "linux", readMemoryInformation: () => "MemFree: 1 kB\n", freeMemory })).toBe(
    3 * GIBIBYTE,
  );
});

test("reads this machine when nothing is given", () => {
  expect(readAvailableMemory()).toBeGreaterThan(0);
  const workers = countWorkers();
  expect(workers).toBeGreaterThanOrEqual(1);
  expect(Number.isInteger(workers)).toBe(true);
});

test("sets Vitest's maxWorkers from the machine, unless VITEST_MAX_WORKERS already says how many", () => {
  expect(testWorkers({ environment: {}, availableBytes: 10 * GIBIBYTE, cores: 8 })).toEqual({ maxWorkers: 4 });
  expect(testWorkers({ environment: { VITEST_MAX_WORKERS: "2" }, availableBytes: 10 * GIBIBYTE, cores: 8 })).toEqual(
    {},
  );
  expect(testWorkers().maxWorkers ?? Number(process.env.VITEST_MAX_WORKERS)).toBeGreaterThanOrEqual(1);
});
