import type { ContractRunner } from "ethers";
import { DEPLOY_BLOCK } from "./config";
import { getPlantsContract } from "./contract";
import { decryptGrowthHandles } from "./fhe";

export type RarityTier = {
  level: number;
  name: string;
  description: string;
  colorClass: string;
  efficiency: string;
};

export const RARITY_LEVELS: RarityTier[] = [
  {
    level: 1,
    name: "Common",
    description: "A humble seedling, perfect for beginners",
    colorClass: "bg-gray-500",
    efficiency: "1x growth speed",
  },
  {
    level: 2,
    name: "Uncommon",
    description: "A promising sprout with good potential",
    colorClass: "bg-green-500",
    efficiency: "1.2x growth speed",
  },
  {
    level: 3,
    name: "Rare",
    description: "A vibrant plant with enhanced growth",
    colorClass: "bg-blue-500",
    efficiency: "1.5x growth speed",
  },
  {
    level: 4,
    name: "Epic",
    description: "An extraordinary specimen with powerful growth",
    colorClass: "bg-purple-500",
    efficiency: "2x growth speed",
  },
  {
    level: 5,
    name: "Legendary",
    description: "The ultimate plant, unmatched in its majesty",
    colorClass: "bg-yellow-500",
    efficiency: "3x growth speed",
  },
];

const rarityLookup = new Map(RARITY_LEVELS.map((tier) => [tier.level, tier]));

export const getRarityByLevel = (level: number) =>
  rarityLookup.get(level) ?? RARITY_LEVELS[0];

export type PlantOverview = {
  tokenId: number;
  rarity: number;
  growthHandle: `0x${string}` | null;
  growth?: number | null;
  waterLogs: number[];
};

export type PlantDetail = PlantOverview & {
  owner: string;
};

const getFromBlock = () => (DEPLOY_BLOCK > 0 ? DEPLOY_BLOCK : undefined);

export async function fetchOwnedPlants(
  ownerAddress: string,
  runner?: ContractRunner
): Promise<PlantOverview[]> {
  if (!ownerAddress) {
    return [];
  }
  const contract = getPlantsContract(runner);
  const filter = contract.filters.PlantMinted(ownerAddress);
  const events = await contract.queryFilter(filter, getFromBlock());
  const tokenIds = Array.from(
    new Set(events.map((event) => Number(event.args?.tokenId ?? 0)))
  ).filter((tokenId) => tokenId > 0);

  if (!tokenIds.length) {
    return [];
  }

  const details = await Promise.all(
    tokenIds.map(async (tokenId) => {
      const [rarity, handle, logs] = await Promise.all([
        contract.getRarity(tokenId),
        contract.getGrowthHandle(tokenId),
        contract.getWaterLogs(tokenId),
      ]);
      return {
        tokenId,
        rarity: Number(rarity),
        growthHandle: handle as `0x${string}`,
        waterLogs: (logs as bigint[]).map((log) => Number(log)),
      };
    })
  );

  const decryptMap = await decryptGrowthHandles(
    details
      .map((detail) => detail.growthHandle)
      .filter((handle): handle is `0x${string}` => Boolean(handle))
  );

  return details.map((detail) => ({
    ...detail,
    growth: detail.growthHandle ? decryptMap[detail.growthHandle]?.value ?? null : null,
  }));
}

export async function fetchPlantDetail(
  tokenId: number,
  runner?: ContractRunner
): Promise<PlantDetail> {
  const contract = getPlantsContract(runner);
  const [rarity, handle, logs, owner] = await Promise.all([
    contract.getRarity(tokenId),
    contract.getGrowthHandle(tokenId),
    contract.getWaterLogs(tokenId),
    contract.ownerOf(tokenId),
  ]);

  const handleHex = handle as `0x${string}`;
  const decryptMap = handleHex ? await decryptGrowthHandles([handleHex]) : {};

  return {
    tokenId,
    rarity: Number(rarity),
    growthHandle: handleHex,
    growth: handleHex ? decryptMap[handleHex]?.value ?? null : null,
    waterLogs: (logs as bigint[]).map((log) => Number(log)),
    owner,
  };
}
