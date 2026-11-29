import { Alert, Button } from "@mantine/core";
import { signTransaction } from "@stellar/freighter-api";
import { useRef, useState } from "react";
import {
  Account,
  Contract,
  TimeoutInfinite,
  TransactionBuilder,
} from "soroban-client";
import { useWalletContext } from "../../hooks/useWalletContext";
import { addFootprint } from "../../utils/addFootprint";
import { DELAY, MAX_POLL } from "../../utils/constants";

export interface MintButtonProps {
  className: string;
  contractId: string;
  handleMinted(): void;
}

function mintErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/declin|reject|cancel|denied/i.test(message)) {
    return "Signature request was rejected. Nothing was minted.";
  }
  return message || "Minting failed. Please try again.";
}

export function MintButton({
  contractId,
  className,
  handleMinted,
}: MintButtonProps) {
  const { address, server, networkDetails } = useWalletContext();
  const [minting, setMinting] = useState(false);
  const [error, setError] = useState<string>();
  const inFlight = useRef(false);

  const mint = async () => {
    // The ref closes the gap between the click and the next render's disabled state.
    if (inFlight.current) return;
    if (!address || !server || !networkDetails) {
      setError("Connect your wallet before minting.");
      return;
    }

    inFlight.current = true;
    setMinting(true);
    setError(undefined);

    try {
      const account = await server.getAccount(address);

      let tx = new TransactionBuilder(
        new Account(account.id, account.sequence),
        {
          fee: "100",
          networkPassphrase: networkDetails.networkPassphrase,
        }
      )
        .addOperation(new Contract(contractId).call("mint_next"))
        .setTimeout(TimeoutInfinite)
        .build();

      let simulation;
      try {
        simulation = await server.simulateTransaction(tx);
      } catch (e) {
        throw new Error(
          `Simulation failed: ${e instanceof Error ? e.message : String(e)}`
        );
      }
      if (!simulation.footprint) {
        throw new Error("Simulation failed: no footprint returned.");
      }
      tx = addFootprint(tx, networkDetails.networkPassphrase, simulation.footprint);

      const signed = await signTransaction(tx.toXDR(), {
        networkPassphrase: networkDetails.networkPassphrase,
      });

      const toSubmit = TransactionBuilder.fromXDR(
        signed,
        networkDetails.networkPassphrase
      );

      const { id } = await server.sendTransaction(toSubmit);

      for (let i = 0; i < MAX_POLL; i++) {
        const response = await server.getTransactionStatus(id);

        if (response.status === "error") {
          throw new Error("The transaction failed on the network.");
        }

        if (response.status === "success") {
          handleMinted();
          return;
        }

        await new Promise((resolve) => setTimeout(resolve, DELAY));
      }

      throw new Error(
        "Transaction submitted but not confirmed yet. Check your wallet before trying again."
      );
    } catch (e) {
      setError(mintErrorMessage(e));
    } finally {
      inFlight.current = false;
      setMinting(false);
    }
  };

  return (
    <>
      <Button
        onClick={mint}
        className={className}
        disabled={minting || !address}
      >
        {minting ? "Minting..." : "Mint Now"}
      </Button>
      {error ? (
        <Alert color="red" title="Mint failed">
          {error}
        </Alert>
      ) : null}
    </>
  );
}
