import { TokenDataType } from "../components/interface/TokenCard";

// Fail at startup rather than silently pointing at a stale deployment.
function requireEnv(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Copy .env.example to .env and fill it in.`
    );
  }
  return value;
}

export const HEADER_HEIGHT = 60;
export const MAX_POLL = 100;
export const DELAY = 1000;
export const APP_NAME = "NovaPaws";
export const CONTRACT_ID = requireEnv("VITE_CONTRACT_ID");
export const RPC_URL = requireEnv("VITE_RPC_URL");
export const NETWORK_PASSPHRASE = requireEnv("VITE_NETWORK_PASSPHRASE");
export const FRIENDBOT_URL = requireEnv("VITE_FRIENDBOT_URL");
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
