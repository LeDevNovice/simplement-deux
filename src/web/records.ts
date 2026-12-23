/** The best fervour of each fulfilled contract, by name (REQ-74). */
export type Records = Readonly<Record<string, number>>;

/** What the page needs of the device's storage; getting it may throw too, when the device refuses it. */
type DeviceStorage = Pick<Storage, "getItem" | "setItem">;

/** One key for every record; a new shape of what it holds gets a new version. */
export const recordsKey = "simplement-deux.records.v1";

/** The records kept on this device; none when the device refuses, or holds something else (REQ-75). */
export function readRecords(storage: () => DeviceStorage): Records {
  try {
    const held: unknown = JSON.parse(storage().getItem(recordsKey) ?? "{}");
    return isRecords(held) ? held : {};
  } catch {
    return {};
  }
}

/** Keeps the fervour of a fulfilled contract when it beats its record; the records to show, even when the device
 * refuses to store them (REQ-75). */
export function keepRecord(storage: () => DeviceStorage, name: string, fervour: number): Records {
  const records = readRecords(storage);
  if (fervour <= (records[name] ?? -1)) return records;
  const kept = { ...records, [name]: fervour };
  try {
    storage().setItem(recordsKey, JSON.stringify(kept));
  } catch {
    // Played without records (REQ-75).
  }
  return kept;
}

const isRecords = (held: unknown): held is Records =>
  typeof held === "object" &&
  held !== null &&
  !Array.isArray(held) &&
  Object.values(held).every((fervour) => Number.isInteger(fervour) && fervour >= 0);
