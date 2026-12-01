import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { currentProcessSpaceHash } from "./controller-process-identity.js";
import {
  processSpaceEndedByReboot,
  processSpaceHashOf,
  readCurrentKernelBootIdentity,
  readKernelBootLedger,
  recordKernelBoot,
  type KernelBootIdentity,
} from "./kernel-boot-ledger.js";

const dirs: string[] = [];

function ledgerFile(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "kernel-boots-"));
  dirs.push(dir);
  return path.join(dir, "data", "kernel-boots.json");
}

function identity(overrides: Partial<Omit<KernelBootIdentity, "processSpace">> = {}): KernelBootIdentity {
  const parts = { machineId: "machine-1", host: "host-a", kernelBootId: "boot-1", pidNamespace: "pid:[4026531836]", ...overrides };
  return { ...parts, processSpace: processSpaceHashOf(parts.host, parts.kernelBootId, parts.pidNamespace) };
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("kernel boot ledger", () => {
  it.runIf(process.platform === "linux")("hashes the PID space exactly like the controller identity", () => {
    const current = readCurrentKernelBootIdentity();
    if (!current) return; // no /etc/machine-id in this environment
    expect(current.processSpace).toBe(currentProcessSpaceHash());
  });

  it("proves a space ended only for an earlier kernel boot of the same machine, host and PID namespace", () => {
    const file = ledgerFile();
    const old = identity();
    recordKernelBoot(file, old);
    const entries = readKernelBootLedger(file);
    expect(processSpaceEndedByReboot(entries, identity({ kernelBootId: "boot-2" }), old.processSpace)).toBe(true);
    expect(processSpaceEndedByReboot(entries, old, old.processSpace)).toBe(false);
    expect(processSpaceEndedByReboot(entries, identity({ kernelBootId: "boot-2", machineId: "machine-2" }), old.processSpace)).toBe(false);
    expect(processSpaceEndedByReboot(entries, identity({ kernelBootId: "boot-2", host: "host-b" }), old.processSpace)).toBe(false);
    expect(processSpaceEndedByReboot(entries, identity({ kernelBootId: "boot-2", pidNamespace: "pid:[4026532000]" }), old.processSpace)).toBe(false);
    expect(processSpaceEndedByReboot(entries, identity({ kernelBootId: "boot-2" }), "unrecorded-space")).toBe(false);
    expect(processSpaceEndedByReboot(entries, identity({ kernelBootId: "boot-2" }), null)).toBe(false);
    expect(processSpaceEndedByReboot(entries, null, old.processSpace)).toBe(false);
  });

  it("ignores entries whose parts do not recompute to their hash, and unreadable ledgers", () => {
    const file = ledgerFile();
    const old = identity();
    recordKernelBoot(file, { ...old, kernelBootId: "boot-0" });
    expect(processSpaceEndedByReboot(readKernelBootLedger(file), identity({ kernelBootId: "boot-2" }), old.processSpace)).toBe(false);
    writeFileSync(file, "{not json");
    expect(readKernelBootLedger(file)).toEqual([]);
    writeFileSync(file, JSON.stringify({ version: 2, entries: [{ ...old, recordedAt: "2026-12-01T00:00:00.000Z" }] }));
    expect(readKernelBootLedger(file)).toEqual([]);
  });

  it("records each space once, keeps the newest entries and writes the file privately", () => {
    const file = ledgerFile();
    expect(recordKernelBoot(file, identity())).toBe(true);
    expect(recordKernelBoot(file, identity())).toBe(false);
    for (let i = 0; i < 205; i += 1) recordKernelBoot(file, identity({ kernelBootId: `boot-${i + 10}` }));
    const entries = readKernelBootLedger(file);
    expect(entries).toHaveLength(200);
    expect(entries.at(-1)?.kernelBootId).toBe("boot-214");
    if (process.platform !== "win32") expect(statSync(file).mode & 0o777).toBe(0o600);
  });
});
