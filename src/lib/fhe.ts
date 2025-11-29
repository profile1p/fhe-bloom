import {
  createInstance,
  initSDK,
  SepoliaConfig as BaseSepoliaConfig,
  type FhevmInstance,
  type PublicDecryptResults,
} from "@zama-fhe/relayer-sdk/web";
import { getAddress, hexlify } from "ethers";
import { CONTRACT_ADDRESS, FHE_CHAIN_ID, RELAYER_URL, RPC_URL } from "./config";

const resolvedConfig = {
  ...BaseSepoliaConfig,
  chainId: FHE_CHAIN_ID,
  network: RPC_URL,
  relayerUrl: RELAYER_URL,
};

let sdkReady = false;
let fheInstance: FhevmInstance | null = null;
let instancePromise: Promise<FhevmInstance> | null = null;

export async function initializeFheInstance(): Promise<FhevmInstance> {
  if (fheInstance) {
    return fheInstance;
  }

  if (!instancePromise) {
    instancePromise = (async () => {
      if (!sdkReady) {
        await initSDK();
        sdkReady = true;
      }
      const instance = await createInstance(resolvedConfig);
      fheInstance = instance;
      return instance;
    })().catch((error) => {
      instancePromise = null;
      throw error;
    });
  }

  return instancePromise;
}

export type EncryptedInputPayload = {
  handle: `0x${string}`;
  proof: `0x${string}`;
};

export async function encryptGrowthDelta(
  contractAddress: string | null | undefined,
  userAddress: string,
  amount: number
): Promise<EncryptedInputPayload> {
  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS_NOT_CONFIGURED");
  }

  const fhe = await initializeFheInstance();
  const normalizedContract = getAddress(contractAddress);
  const normalizedUser = getAddress(userAddress);

  const input = fhe.createEncryptedInput(normalizedContract, normalizedUser);
  input.add32(amount);

  const { handles, inputProof } = await input.encrypt();
  if (!handles.length) {
    throw new Error("ENCRYPTION_HANDLE_MISSING");
  }

  return {
    handle: hexlify(handles[0]),
    proof: hexlify(inputProof),
  };
}

const normalizeHandleKey = (handle: string) => handle.toLowerCase();

const readValueFromClearValues = (result: PublicDecryptResults, handle: string) => {
  const normalized = normalizeHandleKey(handle);
  const entries = Object.entries(result.clearValues);
  const entry = entries.find(([key]) => key.toLowerCase() === normalized);
  if (!entry) {
    throw new Error("DECRYPT_VALUE_NOT_FOUND");
  }
  const raw = entry[1];
  if (typeof raw === "bigint") {
    return Number(raw);
  }
  if (typeof raw === "boolean") {
    return raw ? 1 : 0;
  }
  return Number(BigInt(raw));
};

export type PublicDecryptionResult = {
  value: number;
  proof: `0x${string}`;
  clearValues: PublicDecryptResults["clearValues"];
};

export async function decryptGrowthHandles(handles: (`0x${string}`)[]) {
  const fhe = await initializeFheInstance();
  if (!handles.length) {
    return {};
  }
  const uniqueHandles = Array.from(new Set(handles));
  const result = await fhe.publicDecrypt(uniqueHandles);
  return uniqueHandles.reduce<Record<string, PublicDecryptionResult>>((acc, handle) => {
    acc[handle] = {
      value: readValueFromClearValues(result, handle),
      proof: result.decryptionProof,
      clearValues: result.clearValues,
    };
    return acc;
  }, {});
}

export async function decryptGrowthHandle(handle: `0x${string}`): Promise<PublicDecryptionResult> {
  const map = await decryptGrowthHandles([handle]);
  const value = map[handle];
  if (!value) {
    throw new Error("DECRYPT_VALUE_NOT_FOUND");
  }
  return value;
}

export function ensureContractConfigured() {
  if (!CONTRACT_ADDRESS) {
    throw new Error("CONTRACT_ADDRESS_NOT_CONFIGURED");
  }
  return CONTRACT_ADDRESS;
}
