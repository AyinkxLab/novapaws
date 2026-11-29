import { useEffect, useState } from "react";
import { xdr } from "@stellar/stellar-sdk";
import { readValue } from "../utils/contract";

export interface UseContractValueProps {
  address?: string;
  func?: string;
  params?: xdr.ScVal[];
}

export type UseContractValueType = {
  data?: unknown;
  loading: boolean;
  error?: Error;
};

/** Simulates one read-only contract call and decodes the result. */
export function useContractValue({
  address,
  func,
  params,
}: UseContractValueProps): UseContractValueType {
  const [data, setData] = useState<unknown>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error>();

  useEffect(() => {
    let active = true;

    if (!address || !func) {
      setLoading(false);
      return;
    }

    setLoading(true);

    readValue(func, params)
      .then((value) => {
        if (!active) return;
        setData(value);
        setError(undefined);
      })
      .catch((cause) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause : new Error("Contract read failed")
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [address, func]);

  return { data, loading, error };
}
