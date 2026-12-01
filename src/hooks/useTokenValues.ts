import { useEffect, useState } from "react";
import { readValue, u32ScVal } from "../utils/contract";
import { toStringValue } from "../utils/convert";
import { resolveTokenUri } from "../utils/assets";

export type TokenValuesType = {
  owner: string;
  id: number;
  uri: string;
  name: string;
};

export type UseTokenValuesType = {
  data?: TokenValuesType[];
  loading: boolean;
  error?: Error;
};

const MAX_TOKENS = 500;

const getNameFromUri = (uri: string) => {
  const name = uri.replace("images/", "").replace(".png", "");
  return name.charAt(0).toUpperCase() + name.slice(1);
};

/** Walks the token ids until the contract stops returning an owner. */
export function useTokenValues(address?: string): UseTokenValuesType {
  const [data, setData] = useState<TokenValuesType[]>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error>();

  useEffect(() => {
    let active = true;

    async function load() {
      const tokens: TokenValuesType[] = [];

      for (let id = 1; id <= MAX_TOKENS; id++) {
        const owner = await readValue("owner", [u32ScVal(id)]);

        if (typeof owner !== "string") {
          break;
        }

        const uri = resolveTokenUri(
          toStringValue(await readValue("token_uri", [u32ScVal(id)]))
        );

        tokens.push({ owner, uri, id, name: getNameFromUri(uri) });
      }

      return tokens;
    }

    setLoading(true);

    load()
      .then((tokens) => {
        if (!active) return;
        setData(tokens);
        setError(undefined);
      })
      .catch((cause) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause : new Error("Could not read tokens")
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [address]);

  return { data, loading, error };
}
