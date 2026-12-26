/**
 * Retry policy for READ-ONLY AppleScript.
 *
 * The whole safety argument for retrying at all is that only reads are
 * idempotent — `runOsa` also carries focus/close/move, and replaying one of
 * those would act twice. These tests pin the predicate that decides what is
 * worth a second attempt.
 */

import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  OsaPermissionError,
  OsaTimeoutError,
  probeProcess,
  shouldRetryOsaRead,
} from "./osascript.js";

describe("shouldRetryOsaRead", () => {
  it("retries the generic osascript failure (browser mid-launch / mid-quit)", () => {
    // AppleEvent -600 "Application isn't running" and friends arrive as a plain
    // Error and currently poison an otherwise fine snapshot.
    expect(shouldRetryOsaRead(new Error('osascript failed for "Google Chrome": -600'))).toBe(true);
  });

  it("does NOT retry a permission error — it is permanent until the user acts", () => {
    // Retrying only delays an actionable "grant Automation permission" message.
    expect(shouldRetryOsaRead(new OsaPermissionError("Google Chrome"))).toBe(false);
  });

  it("does NOT retry a timeout — it already burned the full budget", () => {
    // The first-contact case allows 60s; stacking those would wedge the poll loop.
    expect(shouldRetryOsaRead(new OsaTimeoutError("Safari", 5_000))).toBe(false);
  });
});

// Shell scripts stand in for pgrep; the probe itself is macOS-only.
describe.skipIf(process.platform === "win32")("probeProcess", () => {
  const dir = mkdtempSync(join(tmpdir(), "bt-pgrep-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const fake = (name: string, body: string) => {
    const bin = join(dir, name);
    writeFileSync(bin, `#!/bin/sh\n${body}\n`);
    chmodSync(bin, 0o755);
    return bin;
  };
  const found = fake("found", `echo ${process.pid}`);
  const absent = fake("absent", "exit 1");
  const broken = fake("broken", "exit 3");
  const slow = fake("slow", "exec sleep 5");

  it("keeps the last live pid when the probe times out or breaks", async () => {
    const here = { running: true, pid: process.pid };
    expect(await probeProcess("A", undefined, { bin: found })).toEqual(here);
    expect(await probeProcess("A", undefined, { bin: slow, timeout: 50 })).toEqual(here);
    expect(await probeProcess("A", undefined, { bin: broken })).toEqual(here);
  });

  it("takes its timeout from BROWSER_TAB_PROBE_TIMEOUT_MS", async () => {
    vi.stubEnv("BROWSER_TAB_PROBE_TIMEOUT_MS", "50");
    const started = Date.now();
    expect((await probeProcess("D", undefined, { bin: slow })).running).toBe(false);
    expect(Date.now() - started).toBeLessThan(4_000);
    vi.unstubAllEnvs();
  });

  it("believes a plain no, and forgets the pid", async () => {
    const gone = { running: false, pid: null };
    await probeProcess("B", undefined, { bin: found });
    expect(await probeProcess("B", undefined, { bin: absent })).toEqual(gone);
    expect(await probeProcess("B", undefined, { bin: broken })).toEqual(gone);
  });

  it("does not keep a pid whose process has ended", async () => {
    const dead = fake("dead", "echo 2147483000");
    await probeProcess("C", undefined, { bin: dead });
    expect((await probeProcess("C", undefined, { bin: broken })).running).toBe(false);
  });
});
