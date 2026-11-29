// Deploys the NovaPaws contract to Stellar testnet and prints the new contract id.
//
//   node scripts/deploy-testnet.mjs
//
// Uses NOVAPAWS_SECRET if set, otherwise generates a throwaway keypair and funds
// it with friendbot. The secret is never written anywhere.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import {
  Address,
  BASE_FEE,
  Contract,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  hash,
  xdr,
} from "@stellar/stellar-sdk";

const RPC_URL =
  process.env.NOVAPAWS_RPC_URL ?? "https://soroban-testnet.stellar.org";
const WASM_PATH =
  "contracts/target/wasm32-unknown-unknown/release/novapaws.wasm";

const server = new rpc.Server(RPC_URL);

async function submit(source, operation) {
  const account = await server.getAccount(source.publicKey());
  let tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(operation)
    .setTimeout(60)
    .build();

  tx = await server.prepareTransaction(tx);
  tx.sign(source);

  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR") {
    throw new Error(`submit failed: ${JSON.stringify(sent.errorResult)}`);
  }

  const final = await server.pollTransaction(sent.hash, { attempts: 20 });
  if (final.status !== rpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`transaction ${sent.hash} finished as ${final.status}`);
  }

  return final;
}

async function main() {
  if (!existsSync(WASM_PATH)) {
    throw new Error(
      `missing ${WASM_PATH} - build it with cargo build --target wasm32-unknown-unknown --release`,
    );
  }

  const secret = process.env.NOVAPAWS_SECRET;
  const source = secret ? Keypair.fromSecret(secret) : Keypair.random();

  if (!secret) {
    const fund = await fetch(
      `https://friendbot.stellar.org/?addr=${source.publicKey()}`,
    );
    if (!fund.ok) throw new Error(`friendbot failed: ${fund.status}`);
    console.log(`funded ${source.publicKey()}`);
  }

  const wasm = readFileSync(WASM_PATH);

  await submit(
    source,
    Operation.invokeHostFunction({
      func: xdr.HostFunction.hostFunctionTypeUploadContractWasm(wasm),
      auth: [],
    }),
  );
  console.log("wasm uploaded");

  const created = await submit(
    source,
    Operation.createCustomContract({
      address: Address.fromString(source.publicKey()),
      wasmHash: hash(wasm),
      salt: Buffer.alloc(32),
    }),
  );

  // Protocol 23 returns the new contract address as the operation's return value.
  const rawReturn = created.returnValue;
  const scVal =
    typeof rawReturn === "string"
      ? xdr.ScVal.fromXDR(rawReturn, "base64")
      : rawReturn;
  const contractId = Address.fromScVal(scVal).toString();
  console.log(`contract ${contractId}`);

  const contract = new Contract(contractId);
  await submit(
    source,
    contract.call(
      "initialize",
      Address.fromString(source.publicKey()).toScVal(),
      nativeToScVal("NovaPaws", { type: "string" }),
      nativeToScVal("PAWS", { type: "string" }),
    ),
  );
  console.log("initialized");

  const env = `VITE_CONTRACT_ID=${contractId}\nVITE_SOROBAN_RPC_URL=${RPC_URL}\nVITE_NETWORK_PASSPHRASE=Test SDF Network ; September 2015\n`;
  writeFileSync(".env.local", env);
  console.log("wrote .env.local");
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exitCode = 1;
});
