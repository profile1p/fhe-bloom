import { getAddress } from "ethers";

const rawAddress = import.meta.env.VITE_CONTRACT_ADDRESS?.trim();

let normalizedAddress: `0x${string}` | null = null;
if (rawAddress) {
  try {
    normalizedAddress = getAddress(rawAddress as `0x${string}`);
  } catch (error) {
    console.warn(
      "[config] Invalid VITE_CONTRACT_ADDRESS provided. Please fix the value in your .env file.",
      error
    );
  }
}

export const CONTRACT_ADDRESS = normalizedAddress;
export const HAS_CONTRACT_ADDRESS = Boolean(normalizedAddress);

export const RPC_URL =
  import.meta.env.VITE_SEPOLIA_RPC_URL ?? "https://ethereum-sepolia-rpc.publicnode.com";
export const FHE_CHAIN_ID = Number(import.meta.env.VITE_SEPOLIA_CHAIN_ID ?? "11155111");
export const DEPLOY_BLOCK = Number(import.meta.env.VITE_DEPLOY_BLOCK ?? "0");
export const RELAYER_URL =
  import.meta.env.VITE_ZAMA_RELAYER_URL ?? "https://relayer.testnet.zama.org";
export const GATEWAY_URL =
  import.meta.env.VITE_ZAMA_GATEWAY ?? "https://gateway.sepolia.zama.ai";
