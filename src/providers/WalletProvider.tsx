import { createContext, ReactNode, useState } from "react";
import {
  getNetworkDetails,
  getPublicKey,
  isConnected,
} from "@stellar/freighter-api";
import { Server } from "soroban-client";
import { FUTURENET_PASSPHRASE } from "../utils/constants";

export interface NetworkDetailsType {
  network: string;
  networkUrl: string;
  networkPassphrase: string;
}

export interface WalletContextType {
  address?: string;
  networkDetails?: NetworkDetailsType;
  server?: Server;
  connect(): Promise<void>;
  /** Human-readable failure from the most recent connect attempt. */
  error?: string;
}

export interface WalletProviderProps {
  children: ReactNode;
}

export const WalletContext = createContext<WalletContextType | undefined>(
  undefined
);

export function WalletProvider({ children }: WalletProviderProps) {
  const [walletContext, setWalletContext] = useState<WalletContextType>({
    connect: async () => {},
  });
  const [error, setError] = useState<string>();

  const connect = async () => {
    setError(undefined);

    try {
      if (!(await isConnected())) {
        setError(
          "Freighter wallet not found. Install the extension and try again."
        );
        return;
      }

      const walletAddress = await getPublicKey();

      if (!walletAddress) {
        setError("Freighter did not return an account. Unlock it and retry.");
        return;
      }

      const networkDetails = await getNetworkDetails();

      if (networkDetails.networkPassphrase !== FUTURENET_PASSPHRASE) {
        setError(
          `Wrong network: switch Freighter to Futurenet. Expected "${FUTURENET_PASSPHRASE}", got "${networkDetails.networkPassphrase}".`
        );
        return;
      }

      setWalletContext({
        address: walletAddress,
        networkDetails: networkDetails,
        server: new Server(
          // "http://localhost:8000/soroban/rpc",
          "https://kalepail-futurenet.stellar.quest/soroban/rpc",
          { allowHttp: true }
        ), // Thanks kalepail!
        connect,
      });
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : String(caught ?? "");
      setError(
        /declin|denied|reject/i.test(message)
          ? "Connection request was rejected in Freighter."
          : message || "Could not connect to Freighter."
      );
    }
  };

  return (
    <WalletContext.Provider
      value={{
        address: walletContext.address,
        networkDetails: walletContext.networkDetails,
        server: walletContext.server,
        connect,
        error,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
