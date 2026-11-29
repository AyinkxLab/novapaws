import { Button } from "@mantine/core";
import { signTransaction } from "@stellar/freighter-api";
import { useState } from "react";
import {
  Account,
  BASE_FEE,
  Contract,
  TransactionBuilder,
  rpc,
} from "@stellar/stellar-sdk";
import { useWalletContext } from "../../hooks/useWalletContext";
import { addressScVal } from "../../utils/contract";
import { CONTRACT_ID, NETWORK_PASSPHRASE } from "../../utils/constants";

export interface MintButtonProps {
  className: string;
  contractId?: string;
  handleMinted(): void;
}

export function MintButton({
  contractId = CONTRACT_ID,
  className,
  handleMinted,
}: MintButtonProps) {
  const { address, server } = useWalletContext();
  const [minting, setMinting] = useState(false);
  const [error, setError] = useState<string>();

  const mint = async () => {
    if (!address) {
      setError("Connect a wallet first.");
      return;
    }

    if (!contractId) {
      setError("No contract configured. Set VITE_CONTRACT_ID.");
      return;
    }

    setMinting(true);
    setError(undefined);

    try {
      const account = await server.getAccount(address);
      const tx = new TransactionBuilder(account, {
        fee: BASE_FEE,
        networkPassphrase: NETWORK_PASSPHRASE,
      })
        .addOperation(
          new Contract(contractId).call("mint_next", addressScVal(address))
        )
        .setTimeout(60)
        .build();

      // prepareTransaction adds the footprint and resource fees.
      const prepared = await server.prepareTransaction(tx);
      const signed = await signTransaction(prepared.toXDR(), {
        networkPassphrase: NETWORK_PASSPHRASE,
      });

      const sent = await server.sendTransaction(
        TransactionBuilder.fromXDR(signed, NETWORK_PASSPHRASE)
      );

      if (sent.status === "ERROR") {
        throw new Error("Transaction was rejected.");
      }

      const result = await server.pollTransaction(sent.hash);

      if (result.status === rpc.Api.GetTransactionStatus.SUCCESS) {
        handleMinted();
      } else {
        setError("Mint did not complete. Try again.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Mint failed.");
    } finally {
      setMinting(false);
    }
  };

  return (
    <>
      <Button onClick={mint} className={className} disabled={minting}>
        {minting ? "Minting..." : "Mint Now"}
      </Button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
