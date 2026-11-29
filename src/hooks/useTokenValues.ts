import { useState, useEffect } from "react";
import {
  Account,
  Contract,
  Server,
  TimeoutInfinite,
  TransactionBuilder,
  xdr,
} from "soroban-client";
import {
  bigNumberToI128,
  scValToAccountString,
  scValToString,
} from "../utils/convert";
import BigNumber from "bignumber.js";

export type TokenValuesType = {
  owner: string;
  id: number;
  uri: string;
  name: string;
};

export interface UseTokenValueProps {
  address?: string;
  server?: Server;
  networkPassphrase?: string;
  contractId: string;
}

export type UseTokenValuesType = {
  data?: TokenValuesType[];
  loading: boolean;
  error?: Error;
};

type AccountSnapshot = Awaited<ReturnType<Server["getAccount"]>>;

// The app advertises nine dogs, so the scan is capped instead of probing ids
// until a call fails.
const MAX_TOKENS = 9;
const TOKEN_BATCH_SIZE = 3;

const getNameFromUri = (uri: string) => {
  const name = uri.replace("images/", "").replace(".png", "");
  return name.charAt(0).toUpperCase() + name.slice(1);
};

export function useTokenValues({
  address,
  server,
  networkPassphrase,
  contractId,
}: UseTokenValueProps): UseTokenValuesType {
  const [data, setData] = useState<TokenValuesType[] | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | undefined>();

  useEffect(() => {
    const contract = new Contract(contractId);

    async function getTokenData(
      tokenId: number,
      account: AccountSnapshot,
      rpc: Server
    ): Promise<TokenValuesType | Error> {
      let tx = new TransactionBuilder(
        new Account(account.id, account.sequence),
        {
          fee: "100",
          networkPassphrase,
        }
      )
        .addOperation(
          contract.call("token_uri", bigNumberToI128(new BigNumber(tokenId)))
        )
        .setTimeout(TimeoutInfinite)
        .build();

      const uriResponse = await rpc.simulateTransaction(tx);

      if (!uriResponse.results || uriResponse.results.length !== 1) {
        return new Error("Failed to get URI data.");
      }

      const uri = scValToString(
        xdr.ScVal.fromXDR(Buffer.from(uriResponse.results[0].xdr, "base64"))
      );

      if (!uri) {
        return new Error("Failed to convert URI data.");
      }

      tx = new TransactionBuilder(new Account(account.id, account.sequence), {
        fee: "100",
        networkPassphrase,
      })
        .addOperation(
          contract.call("owner", bigNumberToI128(new BigNumber(tokenId)))
        )
        .setTimeout(TimeoutInfinite)
        .build();

      const ownerResponse = await rpc.simulateTransaction(tx);

      if (!ownerResponse.results || ownerResponse.results.length !== 1) {
        return new Error("Failed to get owner data.");
      }

      const owner = scValToAccountString(
        xdr.ScVal.fromXDR(Buffer.from(ownerResponse.results[0].xdr, "base64"))
      );

      if (!owner) {
        return new Error("Failed to convert owner data.");
      }

      return { owner, uri, id: tokenId, name: getNameFromUri(uri) };
    }

    async function getAllTokens() {
      if (!address || !contractId || !server) {
        setLoading(false);
        return;
      }

      const results: TokenValuesType[] = [];

      try {
        // One account snapshot per refresh instead of one per token.
        const account = await server.getAccount(address);

        tokenScan: for (
          let start = 1;
          start <= MAX_TOKENS;
          start += TOKEN_BATCH_SIZE
        ) {
          const ids: number[] = [];
          for (
            let id = start;
            id < start + TOKEN_BATCH_SIZE && id <= MAX_TOKENS;
            id++
          ) {
            ids.push(id);
          }

          const batch = await Promise.all(
            ids.map(async (id) => {
              try {
                return await getTokenData(id, account, server);
              } catch (error) {
                return error instanceof Error
                  ? error
                  : new Error("Could not retrieve token data.");
              }
            })
          );

          for (const result of batch) {
            if (result instanceof Error) {
              // A missing id marks the end of the collection. Only report an
              // error when nothing could be loaded at all.
              if (results.length === 0) {
                setError(new Error("Could not retrieve token data."));
              }
              break tokenScan;
            }

            results.push(result);
          }
        }

        setData(results);
      } catch (error) {
        setError(
          error instanceof Error
            ? error
            : new Error("Could not retrieve token data.")
        );
      } finally {
        setLoading(false);
      }
    }

    getAllTokens();
  }, [address]);

  return { data, loading, error };
}
