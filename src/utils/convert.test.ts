import { describe, expect, it } from "vitest";
import BigNumber from "bignumber.js";
import { bigNumberToI128, scValToBigNumber } from "./convert";

describe("scValToBigNumber", () => {
  it("returns zero for undefined", () => {
    expect(scValToBigNumber(undefined).toFixed()).toBe("0");
  });
});

describe("bigNumberToI128", () => {
  it("round-trips a positive i128 value", () => {
    const value = new BigNumber("170141183460469231731687303715884105727");

    expect(scValToBigNumber(bigNumberToI128(value)).toFixed()).toBe(
      value.toFixed()
    );
  });

  it("round-trips a negative i128 value", () => {
    const value = new BigNumber("-12345678901234567890");

    expect(scValToBigNumber(bigNumberToI128(value)).toFixed()).toBe(
      value.toFixed()
    );
  });

  it("rejects values that do not fit in 16 bytes", () => {
    const value = new BigNumber(2).pow(128);

    expect(() => bigNumberToI128(value)).toThrow("BigNumber overflows i128");
  });
});
