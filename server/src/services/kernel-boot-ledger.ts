import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readlinkSync, renameSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import path from "node:path";
import { resolvePaperclipInstanceRoot } from "../home-paths.js";

/**
 * Kernel boot ledger.
 *
 * The PID-space hash (`currentProcessSpaceHash`) mixes the host, the kernel
 * boot and the PID namespace. After a machine reboots, every record stamped in
 * the previous boot therefore reads as `different_process_space`, which is
 * unprovable, and each interrupted run waits for an operator Stop.
 *
 * A kernel reboot ends every process of the earlier boot on that machine. This
 * ledger records, at each server start, the parts this machine's PID-space hash
 * is made of. A stamped space is proven ended only when a ledger entry
 * recomputes to exactly that hash and names this machine id, this host and this
 * PID namespace, with a kernel boot other than the current one. Anything else
 * (another machine, container or namespace, an unreadable or edited ledger)
 * proves nothing, so the previous fail-closed verdict stands.
 */

export type KernelBootIdentity = {
  processSpace: string;
  machineId: string;
  host: string;
  kernelBootId: string;
  pidNamespace: string;
};

export type KernelBootEntry = KernelBootIdentity & { recordedAt: string };

const LEDGER_VERSION = 1;
const MAX_ENTRIES = 200;
const ENTRY_KEYS = ["processSpace", "machineId", "host", "kernelBootId", "pidNamespace", "recordedAt"] as const;

/** The Linux PID-space hash, computed exactly as `processSpaceHash` in controller-process-identity.ts. */
export function processSpaceHashOf(host: string, kernelBootId: string, pidNamespace: string): string {
  return createHash("sha256").update([host, kernelBootId, pidNamespace].join("\0")).digest("hex").slice(0, 32);
}

/** This process's kernel boot identity, or null when any part cannot be read (non-Linux included). */
export function readCurrentKernelBootIdentity(): KernelBootIdentity | null {
  if (process.platform !== "linux") return null;
  try {
    const host = hostname();
    const kernelBootId = readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim();
    const pidNamespace = readlinkSync("/proc/self/ns/pid");
    const machineId = readFileSync("/etc/machine-id", "utf8").trim();
    if (!host || !kernelBootId || !pidNamespace || !machineId) return null;
    return { processSpace: processSpaceHashOf(host, kernelBootId, pidNamespace), machineId, host, kernelBootId, pidNamespace };
  } catch {
    return null;
  }
}

export function defaultKernelBootLedgerPath(): string {
  return path.resolve(resolvePaperclipInstanceRoot(), "data", "kernel-boots.json");
}

function isEntry(value: unknown): value is KernelBootEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return ENTRY_KEYS.every(key => typeof entry[key] === "string" && (entry[key] as string).length > 0);
}

/** The ledger entries, or none when the file is missing, unreadable or of another version. */
export function readKernelBootLedger(file: string): KernelBootEntry[] {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as { version?: unknown; entries?: unknown };
    if (parsed?.version !== LEDGER_VERSION || !Array.isArray(parsed.entries)) return [];
    return parsed.entries.filter(isEntry);
  } catch {
    return [];
  }
}

/** Appends an identity once (keyed by its PID space), keeping the newest entries. Returns whether it wrote. */
export function recordKernelBoot(file: string, identity: KernelBootIdentity, now: Date = new Date()): boolean {
  const entries = readKernelBootLedger(file);
  if (entries.some(entry => entry.processSpace === identity.processSpace)) return false;
  const next = [...entries, { ...identity, recordedAt: now.toISOString() }].slice(-MAX_ENTRIES);
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify({ version: LEDGER_VERSION, entries: next }, null, 2)}\n`, { mode: 0o600 });
  renameSync(tmp, file);
  return true;
}

/** Whether `stampedSpace` belongs to an ended kernel boot of the machine, host and PID namespace in `current`. */
export function processSpaceEndedByReboot(
  entries: readonly KernelBootEntry[],
  current: KernelBootIdentity | null,
  stampedSpace: string | null | undefined,
): boolean {
  if (!current || !stampedSpace || stampedSpace === current.processSpace) return false;
  return entries.some(entry => entry.processSpace === stampedSpace
    && processSpaceHashOf(entry.host, entry.kernelBootId, entry.pidNamespace) === entry.processSpace
    && entry.machineId === current.machineId
    && entry.host === current.host
    && entry.pidNamespace === current.pidNamespace
    && entry.kernelBootId !== current.kernelBootId);
}

/** Records this server's kernel boot in the default ledger. Never throws: without an entry nothing is proven. */
export function recordCurrentKernelBoot(file: string = defaultKernelBootLedgerPath()): KernelBootIdentity | null {
  const identity = readCurrentKernelBootIdentity();
  if (!identity) return null;
  try {
    recordKernelBoot(file, identity);
  } catch {
    return null;
  }
  return identity;
}

/** Whether a stamped PID space belongs to an ended kernel boot of this machine (default ledger). */
export function endedByKernelReboot(stampedSpace: string | null | undefined): boolean {
  return processSpaceEndedByReboot(readKernelBootLedger(defaultKernelBootLedgerPath()), readCurrentKernelBootIdentity(), stampedSpace);
}
