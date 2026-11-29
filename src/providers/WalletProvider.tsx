import { createContext, ReactNode, useState } from "react";
import { getNetworkDetails, getPublicKey } from "@stellar/freighter-api";
import { Server } from "soroban-client";
import { RPC_URL } from "../utils/constants";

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

  const connect = async () => {
    const walletAddress = await getPublicKey();

    if (!walletAddress) return;

    const networkDetails = await getNetworkDetails();
    setWalletContext({
      address: walletAddress,
      networkDetails: networkDetails,
      server: new Server(RPC_URL, {
        allowHttp: RPC_URL.startsWith("http://localhost"),
      }),
      connect,
    });
  };

  return (
    <WalletContext.Provider
      value={{
        address: walletContext.address,
        networkDetails: walletContext.networkDetails,
        server: walletContext.server,
        connect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
