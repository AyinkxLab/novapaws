import { createContext, ReactNode, useState } from "react";
import { getNetworkDetails, getPublicKey } from "@stellar/freighter-api";
import { rpc } from "@stellar/stellar-sdk";
import { server } from "../utils/contract";

export interface NetworkDetailsType {
  network: string;
  networkUrl: string;
  networkPassphrase: string;
}

export interface WalletContextType {
  address?: string;
  networkDetails?: NetworkDetailsType;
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

  const connect = async () => {
    const walletAddress = await getPublicKey();

    if (!walletAddress) return;

    setAddress(walletAddress);
    setNetworkDetails(await getNetworkDetails());
  };

  return (
    <WalletContext.Provider
      value={{ address, networkDetails, server, connect }}
    >
      {children}
    </WalletContext.Provider>
  );
}
