import { createContext, ReactNode, useState } from "react";
import {
  getNetworkDetails,
  getPublicKey,
  isConnected,
} from "@stellar/freighter-api";
import { rpc } from "@stellar/stellar-sdk";
import { NETWORK_PASSPHRASE } from "../utils/constants";
import { server } from "../utils/contract";

export interface NetworkDetailsType {
  network: string;
  networkUrl: string;
  networkPassphrase: string;
}

export interface WalletContextType {
  address?: string;
  networkDetails?: NetworkDetailsType;
  error?: string;
  server: rpc.Server;
  connect(): Promise<void>;
}

export interface WalletProviderProps {
  children: ReactNode;
}

export const WalletContext = createContext<WalletContextType | undefined>(
  undefined
);

export function WalletProvider({ children }: WalletProviderProps) {
  const [address, setAddress] = useState<string>();
  const [networkDetails, setNetworkDetails] = useState<NetworkDetailsType>();
  const [error, setError] = useState<string>();

  const connect = async () => {
    setError(undefined);

    try {
      const connected = await isConnected();

      if (!connected) {
        setError(
          "Freighter is not installed or is locked. Install the extension and unlock it, then try again."
        );
        return;
      }

      const walletAddress = await getPublicKey();

      if (!walletAddress) {
        setError("Freighter did not return an address.");
        return;
      }

      const details = await getNetworkDetails();

      if (details.networkPassphrase !== NETWORK_PASSPHRASE) {
        setError(
          `Wrong network: this app expects ${NETWORK_PASSPHRASE}. Switch networks in Freighter and try again.`
        );
        return;
      }

      setAddress(walletAddress);
      setNetworkDetails(details);
    } catch (cause) {
      setError(
        cause instanceof Error && /reject|denied/i.test(cause.message)
          ? "Connection request was rejected in Freighter."
          : "Could not connect to Freighter. Check the extension and try again."
      );
    }
  };

  return (
    <WalletContext.Provider
      value={{ address, networkDetails, error, server, connect }}
    >
      {children}
    </WalletContext.Provider>
  );
}
