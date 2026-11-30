import {
  Account,
  Address,
  BASE_FEE,
  Contract,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import { CONTRACT_ID, NETWORK_PASSPHRASE, RPC_URL } from "./constants";

export const server = new rpc.Server(RPC_URL, { allowHttp: true });

// Simulation only needs a syntactically valid source account.
const READ_SOURCE = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export const addressScVal = (value: string) =>
  new Address(value).toScVal();

export const u32ScVal = (value: number) =>
  nativeToScVal(value, { type: "u32" });

/**
 * Calls a read-only contract function by simulating it and decoding the
 * returned value. Returns undefined when simulation fails.
 */
export async function readValue(
  func: string,
  params: xdr.ScVal[] = []
): Promise<unknown> {
  if (!CONTRACT_ID) {
    return undefined;
  }

  const contract = new Contract(CONTRACT_ID);
  const tx = new TransactionBuilder(new Account(READ_SOURCE, "0"), {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(func, ...params))
    .setTimeout(30)
    .build();

  const simulation = await server.simulateTransaction(tx);

  if (!rpc.Api.isSimulationSuccess(simulation)) {
    return undefined;
  }

  const retval = simulation.result?.retval;

  return retval === undefined ? undefined : scValToNative(retval);
}
