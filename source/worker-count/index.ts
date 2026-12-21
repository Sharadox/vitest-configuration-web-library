import { readFileSync } from "node:fs";
import { availableParallelism, freemem } from "node:os";
import type {
  MachineSize,
  MemorySource,
  TestWorkerOptions,
} from "@sharadox/vitest-configuration-web-library/worker-count/type";

const GIBIBYTE = 1024 ** 3;
/** Memory left for everything else on the machine (the system, servers, other agents), in GB. */
const MEMORY_KEPT = 4;
/** Memory one test worker may take, in GB. */
const MEMORY_PER_WORKER = 1.5;

/**
 * The memory available at this moment, in bytes: `MemAvailable` from `/proc/meminfo` on Linux (what can be used
 * without swapping, page cache included), else `os.freemem()`.
 *
 * @example
 * readAvailableMemory(); // 16106127360 on a machine with 15 GB available
 */
export function readAvailableMemory({
  platform = process.platform,
  readMemoryInformation = () => readFileSync("/proc/meminfo", "utf8"),
  freeMemory = freemem,
}: MemorySource = {}): number {
  if (platform === "linux") {
    try {
      const kibibytes = /^MemAvailable:\s+(\d+)\s+kB$/m.exec(readMemoryInformation())?.[1];
      if (kibibytes) return Number(kibibytes) * 1024;
    } catch {
      // No /proc (a container without it): fall back below.
    }
  }
  return freeMemory();
}

/**
 * How many test workers this machine can run now: one per 1.5 GB available beyond 4 GB kept for everything else, at
 * least 1 and at most half the cores, so several test runs at once never run the machine out of memory.
 *
 * @example
 * countWorkers({ availableBytes: 10 * 1024 ** 3, cores: 8 }); // 4
 */
export function countWorkers({
  availableBytes = readAvailableMemory(),
  cores = availableParallelism(),
}: MachineSize = {}): number {
  const byMemory = Math.floor((availableBytes / GIBIBYTE - MEMORY_KEPT) / MEMORY_PER_WORKER);
  return Math.max(1, Math.min(Math.floor(cores / 2), byMemory));
}

/**
 * Vitest's worker option sized to the machine (`countWorkers`), or nothing when `VITEST_MAX_WORKERS` is set (Vitest
 * reads it itself). `--maxWorkers` on the command line wins over both.
 *
 * @example
 * export default defineConfig({ test: { ...testWorkers() } });
 */
export function testWorkers({ environment = process.env, ...machine }: TestWorkerOptions = {}): {
  maxWorkers?: number;
} {
  if (environment.VITEST_MAX_WORKERS) return {};
  return { maxWorkers: countWorkers(machine) };
}
