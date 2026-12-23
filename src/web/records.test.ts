import { describe, expect, it } from "vitest";

import { keepRecord, readRecords, recordsKey } from "./records.ts";

/** The device's storage, as a map from key to text. */
function deviceStorage(held: Record<string, string> = {}) {
  const items = new Map(Object.entries(held));
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

const refusing = () => {
  throw new Error("SecurityError: storage is disabled");
};

describe("keep the best fervour of each contract", () => {
  it("REQ-74 AC-65 keeps 15 for a perfect « Premier soir », read back after the page is loaded again", () => {
    const storage = deviceStorage();
    expect(keepRecord(() => storage, "Premier soir", 15)).toEqual({ "Premier soir": 15 });
    expect(readRecords(() => storage)).toEqual({ "Premier soir": 15 });
  });

  it("REQ-74 AC-65 keeps 15 after a match fulfilled with 13", () => {
    const storage = deviceStorage();
    keepRecord(() => storage, "Premier soir", 15);
    expect(keepRecord(() => storage, "Premier soir", 13)).toEqual({ "Premier soir": 15 });
    expect(readRecords(() => storage)).toEqual({ "Premier soir": 15 });
  });

  it("REQ-74 keeps a higher fervour, and each contract its own", () => {
    const storage = deviceStorage();
    keepRecord(() => storage, "Premier soir", 13);
    keepRecord(() => storage, "Le comeback", 20);
    expect(keepRecord(() => storage, "Premier soir", 15)).toEqual({ "Premier soir": 15, "Le comeback": 20 });
  });

  it("REQ-74 has no record on a device that never kept one", () => {
    expect(readRecords(() => deviceStorage())).toEqual({});
  });
});

describe("play without records when the device fails", () => {
  it("REQ-75 AC-66 reads no record and raises nothing when the storage throws", () => {
    expect(readRecords(refusing)).toEqual({});
    expect(readRecords(() => ({ getItem: refusing, setItem: () => undefined }))).toEqual({});
  });

  it("REQ-75 AC-66 still gives the new record for the page when the storage throws on writing", () => {
    const storage = { getItem: () => null, setItem: refusing };
    expect(keepRecord(() => storage, "Premier soir", 15)).toEqual({ "Premier soir": 15 });
    expect(keepRecord(refusing, "Premier soir", 15)).toEqual({ "Premier soir": 15 });
  });

  it.each([
    ["abc"],
    ["null"],
    ["[15]"],
    ['{"Premier soir":"15"}'],
    ['{"Premier soir":-1}'],
    ['{"Premier soir":1.5}'],
  ])("REQ-75 AC-66 reads no record from %s", (held) => {
    expect(readRecords(() => deviceStorage({ [recordsKey]: held }))).toEqual({});
  });

  it("REQ-75 replaces what it cannot read when a record is kept", () => {
    const storage = deviceStorage({ [recordsKey]: "abc" });
    expect(keepRecord(() => storage, "Premier soir", 15)).toEqual({ "Premier soir": 15 });
    expect(readRecords(() => storage)).toEqual({ "Premier soir": 15 });
  });
});
