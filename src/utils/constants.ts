import { Networks } from "@stellar/stellar-sdk";
import { TokenDataType } from "../components/interface/TokenCard";

export const HEADER_HEIGHT = 60;
export const APP_NAME = "NovaPaws";

// Deployment configuration comes from .env so a redeployed contract needs no code change.
export const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID ?? "";
export const RPC_URL =
  import.meta.env.VITE_SOROBAN_RPC_URL ?? "https://soroban-testnet.stellar.org";
export const NETWORK_PASSPHRASE =
  import.meta.env.VITE_NETWORK_PASSPHRASE ?? Networks.TESTNET;

export const SHADOW_LIGHT =
  "1px 1px 1px #919191, 1px 2px 1px #919191, 1px 3px 1px #919191, 1px 4px 1px #919191, 1px 5px 1px #919191, 1px 6px 1px #919191, 1px 7px 1px #919191, 1px 8px 1px #919191, 1px 9px 1px #919191, 1px 10px 1px #919191, 1px 18px 6px rgba(16,16,16,0.4), 1px 22px 10px rgba(16,16,16,0.2), 1px 25px 35px rgba(16,16,16,0.2), 1px 30px 60px rgba(16,16,16,0.4)";
export const SHADOW_DARK =
  "1px 1px 1px #727272, 1px 2px 1px #727272, 1px 3px 1px #727272, 1px 4px 1px #727272, 1px 5px 1px #727272, 1px 6px 1px #727272, 1px 7px 1px #727272, 1px 8px 1px #727272, 1px 9px 1px #727272, 1px 10px 1px #727272, 1px 18px 6px rgba(16,16,16,0.4), 1px 22px 10px rgba(16,16,16,0.2), 1px 25px 35px rgba(16,16,16,0.2), 1px 30px 60px rgba(16,16,16,0.4)";

export const SAMPLE_TOKENS: TokenDataType[] = [
  {
    uri: "images/bacon.png",
    id: "Bacon",
  },
  {
    uri: "images/bailey.png",
    id: "Bailey",
  },
  {
    uri: "images/coco.png",
    id: "Coco",
  },
  {
    uri: "images/frankie.png",
    id: "Frankie",
  },
  {
    uri: "images/marley.png",
    id: "Marley",
  },
  {
    uri: "images/noir.png",
    id: "Noir",
  },
  {
    uri: "images/riley.png",
    id: "Riley",
  },
  {
    uri: "images/scout.png",
    id: "Scout",
  },
  {
    uri: "images/shadow.png",
    id: "Shadow",
  },
];
