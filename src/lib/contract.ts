import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import type { ContractRunner } from "ethers";
import { CONTRACT_ADDRESS, FHE_CHAIN_ID, HAS_CONTRACT_ADDRESS, RPC_URL } from "./config";

export const PLANTS_CONTRACT_ABI = [
  {
    inputs: [
      {
        internalType: "uint8",
        name: "rarity",
        type: "uint8",
      },
    ],
    name: "mintPlant",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "tokenId", type: "uint256" },
      { internalType: "bytes", name: "inputEuint32", type: "bytes" },
      { internalType: "bytes", name: "proof", type: "bytes" },
    ],
    name: "water",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "waterTen",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "levelUp",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "getGrowth",
    outputs: [{ internalType: "bytes", name: "", type: "bytes" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "getGrowthHandle",
    outputs: [{ internalType: "bytes32", name: "", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "getRarity",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "getWaterLogs",
    outputs: [{ internalType: "uint64[]", name: "", type: "uint64[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "ownerOf",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "WATER_TEN_PRICE",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "LEVEL_UP_PRICE",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "owner", type: "address" },
      { indexed: true, internalType: "uint256", name: "tokenId", type: "uint256" },
      { indexed: false, internalType: "uint8", name: "rarity", type: "uint8" },
    ],
    name: "PlantMinted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "tokenId", type: "uint256" },
      { indexed: false, internalType: "bytes32", name: "growthHandle", type: "bytes32" },
    ],
    name: "GrowthHandleUpdated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "owner", type: "address" },
      { indexed: true, internalType: "uint256", name: "tokenId", type: "uint256" },
      { indexed: false, internalType: "uint64", name: "timestamp", type: "uint64" },
    ],
    name: "Watered",
    type: "event",
  },
] as const;

export const getReadProvider = () => new JsonRpcProvider(RPC_URL, FHE_CHAIN_ID);

export const getBrowserProvider = () =>
  typeof window !== "undefined" && (window as any).ethereum
    ? new BrowserProvider((window as any).ethereum)
    : null;

export const isContractConfigured = HAS_CONTRACT_ADDRESS;

export const getPlantsContract = (runner?: ContractRunner) => {
  if (!CONTRACT_ADDRESS) {
    throw new Error("CONTRACT_ADDRESS_NOT_CONFIGURED");
  }
  const contractRunner: ContractRunner = runner ?? getReadProvider();
  return new Contract(CONTRACT_ADDRESS, PLANTS_CONTRACT_ABI, contractRunner);
};
