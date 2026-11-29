import {
  Address,
  nativeToScVal,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import BigNumber from "bignumber.js";

const I128_MIN = -(2n ** 127n);
const I128_MAX = 2n ** 127n - 1n;

export function scValToBigNumber(scval: xdr.ScVal | undefined): BigNumber {
  if (!scval) {
    return new BigNumber(0);
  }

  const native = scValToNative(scval);

  if (
    typeof native === "bigint" ||
    typeof native === "number" ||
    typeof native === "string"
  ) {
    return new BigNumber(native.toString());
  }

  throw new Error(
    `Invalid type for scValToBigNumber: ${scval.switch().name}`
  );
}

export function bigNumberToI128(value: BigNumber): xdr.ScVal {
  const b = BigInt(value.toFixed(0));
  if (b < I128_MIN || b > I128_MAX) {
    throw new Error("BigNumber overflows i128");
  }

  return nativeToScVal(b, { type: "i128" });
}

export function scValToString(value: xdr.ScVal): string | undefined {
  const native = scValToNative(value);
  return native instanceof Uint8Array ? Buffer.from(native).toString() : undefined;
}

export function scValToAccountString(value: xdr.ScVal): string | undefined {
  const native = scValToNative(value);
  return typeof native === "string" ? native : undefined;
}

export function stringToAccountIdentifier(address: string): xdr.ScVal {
  return new Address(address).toScVal();
}
