import { describe, expect, it } from "vitest";
import { nativeToScVal } from "@stellar/stellar-sdk";
import { fromScVal, toNumber, toStringValue } from "./convert";

describe("convert", () => {
  it("decodes an ScVal into its native value", () => {
    expect(fromScVal(nativeToScVal(42, { type: "u32" }))).toBe(42);
  });

  it("returns undefined for a missing ScVal", () => {
    expect(fromScVal(undefined)).toBeUndefined();
  });

  it("reads numeric contract values", () => {
    expect(toNumber(7)).toBe(7);
    expect(toNumber("12")).toBe(12);
    expect(toNumber(undefined)).toBe(0);
  });

  it("reads string contract values", () => {
    expect(toStringValue("NovaPaws")).toBe("NovaPaws");
    expect(toStringValue(5)).toBe("");
  });
});
