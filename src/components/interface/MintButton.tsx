import { Button } from "@mantine/core";
import { signTransaction } from "@stellar/freighter-api";
import { useState } from "react";
import {
  Contract,
  SorobanRpc,
  TimeoutInfinite,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import { useWalletContext } from "../../hooks/useWalletContext";
import { DELAY, MAX_POLL } from "../../utils/constants";

export interface MintButtonProps {
  className: string;
  contractId: string;
  handleMinted(): void;
}

export function MintButton({
  contractId,
  className,
  handleMinted,
}: MintButtonProps) {
  const { address, server, networkDetails } = useWalletContext();
  const [minting, setMinting] = useState(false);

  const mint = async () => {
    if (!address || !server || !networkDetails)
      throw new Error("No account or server");

    setMinting(true);

    const account = await server.getAccount(address);

    const tx = new TransactionBuilder(account, {
      fee: "100",
      networkPassphrase: networkDetails.networkPassphrase,
    })
      .addOperation(new Contract(contractId).call("mint_next"))
      .setTimeout(TimeoutInfinite)
      .build();

    const prepared = await server.prepareTransaction(tx);

    const signed = await signTransaction(prepared.toXDR(), {
      networkPassphrase: networkDetails.networkPassphrase,
    });

    const toSubmit = TransactionBuilder.fromXDR(
      signed,
      networkDetails.networkPassphrase
    );

    const { hash } = await server.sendTransaction(toSubmit);

    for (let i = 0; i < MAX_POLL; i++) {
      const response = await server.getTransaction(hash);

      if (response.status === SorobanRpc.Api.GetTransactionStatus.FAILED) {
        return;
      }

      if (response.status === SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
        handleMinted();
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, DELAY));
    }
  };

  return (
    <Button onClick={mint} className={className} disabled={minting}>
      {minting ? "Minting..." : "Mint Now"}
    </Button>
  );
}
