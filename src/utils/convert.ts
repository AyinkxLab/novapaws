import { scValToNative, xdr } from "@stellar/stellar-sdk";

/** Decodes an ScVal into its native JavaScript value. */
export function fromScVal(value: xdr.ScVal | undefined): unknown {
  return value === undefined ? undefined : scValToNative(value);
}

/** Reads a numeric contract value as a number, defaulting to 0. */
export function toNumber(value: unknown): number {
  return typeof value === "number" ? value : Number(value ?? 0);
}

/** Reads a string contract value, defaulting to an empty string. */
export function toStringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}
