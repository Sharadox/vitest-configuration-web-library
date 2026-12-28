/** Where `readAvailableMemory` looks; each part can be injected (tests, other machines). */
export interface MemorySource {
  /** The operating system, as `process.platform` names it. */
  platform?: NodeJS.Platform;
  /** The text of `/proc/meminfo` (read only on Linux). */
  readMemoryInformation?: () => string;
  /** Free memory in bytes, used where `/proc/meminfo` isn't there or has no `MemAvailable`. */
  freeMemory?: () => number;
}

/** What `countWorkers` sizes against: by default, this machine at the moment it is called. */
export interface MachineSize {
  /** Memory available, in bytes. */
  availableBytes?: number;
  /** Cores the process may use. */
  cores?: number;
}

/** `countWorkers`' inputs plus the environment whose `VITEST_MAX_WORKERS` wins. */
export interface TestWorkerOptions extends MachineSize {
  environment?: Record<string, string | undefined>;
}
