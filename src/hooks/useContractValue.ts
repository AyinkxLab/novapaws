import { useState, useEffect } from "react";
import {
  Contract,
  SorobanRpc,
  TimeoutInfinite,
  TransactionBuilder,
  xdr,
} from "@stellar/stellar-sdk";

export interface UseContractValueProps {
  address?: string;
  server?: SorobanRpc.Server;
  networkPassphrase?: string;
  contractId: string;
  func?: string;
  params?: xdr.ScVal[] | undefined;
}

export type UseContractValueType = {
  data?: xdr.ScVal;
  loading: boolean;
  error?: Error;
};

export function useContractValue({
  address,
  server,
  networkPassphrase,
  contractId,
  func,
  params,
}: UseContractValueProps): UseContractValueType {
  const [data, setData] = useState<xdr.ScVal | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | undefined>();

  useEffect(() => {
    const contract = new Contract(contractId);

    async function getContractValue() {
      if (!address || !contractId || !server || !func) return;

      let account;

      try {
        account = await server.getAccount(address);
      } catch (error: any) {
        setLoading(false);
        setError(error ? new Error("Account missing.") : error);
      }

      if (!account) {
        return;
      }

      const tx = new TransactionBuilder(
        account,
        {
          fee: "100",
          networkPassphrase,
        }
      )
        .addOperation(contract.call(func, ...(params || [])))
        .setTimeout(TimeoutInfinite)
        .build();
      const simulation = await server.simulateTransaction(tx);
      setLoading(false);

      if (SorobanRpc.Api.isSimulationError(simulation)) {
        setError(new Error(simulation.error));
        return;
      }

      if (!simulation.result) {
        setError(new Error("Failed to get data."));
      }

      setData(simulation.result?.retval);
    }

    getContractValue();
  }, [address]);

  return { data, loading, error };
}
