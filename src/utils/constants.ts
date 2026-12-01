import { Networks } from "@stellar/stellar-sdk";
import { TokenDataType } from "../components/interface/TokenCard";
import { asset } from "./assets";

export const HEADER_HEIGHT = 64;
export const APP_NAME = "NovaPaws";

// Deployment configuration comes from .env so a redeployed contract needs no code change.
export const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID ?? "";
export const RPC_URL =
  import.meta.env.VITE_SOROBAN_RPC_URL ?? "https://soroban-testnet.stellar.org";
export const NETWORK_PASSPHRASE =
  import.meta.env.VITE_NETWORK_PASSPHRASE ?? Networks.TESTNET;
export const REPO_URL = "https://github.com/AyinkxLab/novapaws";

export const SAMPLE_TOKENS: TokenDataType[] = [
  { uri: asset("bacon.png"), id: "Bacon", name: "Bacon" },
  { uri: asset("bailey.png"), id: "Bailey", name: "Bailey" },
  { uri: asset("coco.png"), id: "Coco", name: "Coco" },
  { uri: asset("frankie.png"), id: "Frankie", name: "Frankie" },
  { uri: asset("marley.png"), id: "Marley", name: "Marley" },
  { uri: asset("noir.png"), id: "Noir", name: "Noir" },
  { uri: asset("riley.png"), id: "Riley", name: "Riley" },
  { uri: asset("scout.png"), id: "Scout", name: "Scout" },
  { uri: asset("shadow.png"), id: "Shadow", name: "Shadow" },
];
