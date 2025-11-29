import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sprout, Droplets, Zap, TrendingUp, ArrowLeft, Clock } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPlantDetail, getRarityByLevel } from "@/lib/plants";
import { useWallet } from "@/hooks/use-wallet";
import { getPlantsContract } from "@/lib/contract";
import { encryptGrowthDelta } from "@/lib/fhe";
import { CONTRACT_ADDRESS } from "@/lib/config";
import { formatEther } from "ethers";

const PlantDetail = () => {
  const { id } = useParams();
  const [isWatering, setIsWatering] = useState(false);
  const [isLevelingUp, setIsLevelingUp] = useState(false);
  const { account, requireWalletConnection, connectWallet, isConnecting } = useWallet();
  const tokenId = Number(id);

  const {
    data: plant,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["plant-detail", tokenId],
    queryFn: () => fetchPlantDetail(tokenId),
    enabled: Number.isFinite(tokenId) && tokenId > 0,
  });

  const { data: prices } = useQuery({
    queryKey: ["plant-prices"],
    queryFn: async () => {
      const contract = getPlantsContract();
      const [waterTenPrice, levelUpPrice] = await Promise.all([
        contract.WATER_TEN_PRICE(),
        contract.LEVEL_UP_PRICE(),
      ]);
      return { waterTenPrice, levelUpPrice };
    },
  });

  const rarityInfo = plant ? getRarityByLevel(plant.rarity) : null;
  const lastWateredTimestamp = plant?.waterLogs.at(-1);
  const lastWatered = lastWateredTimestamp
    ? new Date(lastWateredTimestamp * 1000).toLocaleString()
    : "Never";
  const growthValue = plant?.growth ?? null;
  const isOwner =
    !!account && !!plant?.owner && account.toLowerCase() === plant.owner.toLowerCase();

  const handleWater = async () => {
    if (!Number.isFinite(tokenId) || tokenId <= 0) return;
    if (!CONTRACT_ADDRESS) {
      toast.error("Contract address is not configured.");
      return;
    }
    setIsWatering(true);
    toast.loading("Preparing to water your plant...", { id: "water" });
    
    try {
      const { provider, account: userAccount } = await requireWalletConnection();
      const signer = await provider.getSigner();
      const contract = getPlantsContract(signer);
      const encrypted = await encryptGrowthDelta(CONTRACT_ADDRESS, userAccount, 1);

      const tx = await contract.water(tokenId, encrypted.handle, encrypted.proof);
      await tx.wait();
      toast.success("Plant watered successfully! +1 growth", { id: "water" });
      refetch();
    } catch (error) {
      console.error(error);
      toast.error("Watering failed. Please try again.", { id: "water" });
    } finally {
      setIsWatering(false);
    }
  };

  const handleWaterTen = async () => {
    if (!Number.isFinite(tokenId) || tokenId <= 0 || !prices) return;
    setIsWatering(true);
    toast.loading("Processing batch watering...", { id: "water-ten" });
    
    try {
      const { provider } = await requireWalletConnection();
      const signer = await provider.getSigner();
      const contract = getPlantsContract(signer);
      const tx = await contract.waterTen(tokenId, {
        value: prices.waterTenPrice,
      });
      await tx.wait();
      toast.success("Plant watered 10 times! +10 growth", { id: "water-ten" });
      refetch();
    } catch (error) {
      console.error(error);
      toast.error("Batch watering failed.", { id: "water-ten" });
    } finally {
      setIsWatering(false);
    }
  };

  const handleLevelUp = async () => {
    if (!Number.isFinite(tokenId) || tokenId <= 0 || !prices) return;
    setIsLevelingUp(true);
    toast.loading("Processing level up...", { id: "levelup" });
    
    try {
      const { provider } = await requireWalletConnection();
      const signer = await provider.getSigner();
      const contract = getPlantsContract(signer);
      const tx = await contract.levelUp(tokenId, {
        value: prices.levelUpPrice,
      });
      await tx.wait();
      toast.success("Plant leveled up! +10 growth", { id: "levelup" });
      refetch();
    } catch (error) {
      console.error(error);
      toast.error("Level up failed.", { id: "levelup" });
    } finally {
      setIsLevelingUp(false);
    }
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link to="/plants">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Plants
          </Link>
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Plant Display */}
          <div className="lg:col-span-2 space-y-6">
            {isLoading || !plant ? (
              <Card className="p-12 text-center card-gradient">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                  <p className="text-muted-foreground">Loading plant data...</p>
                  {!account && (
                    <Button onClick={() => connectWallet()} disabled={isConnecting}>
                      {isConnecting ? "Connecting..." : "Connect Wallet"}
                    </Button>
                  )}
                </div>
              </Card>
            ) : (
              <>
            {/* Plant Card */}
            <Card className="overflow-hidden card-gradient animate-fade-in-up">
              <div className="relative h-80 bg-gradient-to-br from-primary/10 to-sky-blue/10 flex items-center justify-center">
                <Sprout className="h-48 w-48 text-primary/40 animate-float" />
                <Badge
                  className={`absolute top-6 right-6 ${
                    rarityInfo?.colorClass ?? "bg-muted text-muted-foreground"
                  } text-lg px-4 py-2`}
                >
                  {rarityInfo?.name ?? "Unknown"}
                </Badge>
              </div>
              
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">Plant #{plant.tokenId}</h1>
                    <p className="text-muted-foreground">Rarity Level {plant.rarity}</p>
                  </div>
                  <Badge variant="outline" className="text-sm">
                    Token ID: {plant.tokenId}
                  </Badge>
                </div>

                {/* Growth Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <Card className="p-4 bg-primary/5 border-primary/20">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-8 w-8 text-primary" />
                      <div>
                        <div className="text-2xl font-bold text-primary">
                          {growthValue == null ? "Decrypting..." : growthValue}
                        </div>
                        <div className="text-sm text-muted-foreground">Growth Value</div>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4 bg-sky-blue/5 border-sky-blue/20">
                    <div className="flex items-center gap-3">
                      <Clock className="h-8 w-8 text-sky-blue" />
                      <div>
                        <div className="text-lg font-bold">{lastWatered}</div>
                        <div className="text-sm text-muted-foreground">Last Watered</div>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Growth Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                    <span className="font-medium">Growth Progress</span>
                    <span>{growthValue ?? 0}%</span>
                  </div>
                  <div className="h-4 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full growth-gradient transition-all duration-500"
                      style={{ width: `${Math.min(growthValue ?? 0, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Water Logs */}
            <Card className="p-8 card-gradient">
              <h2 className="text-2xl font-bold mb-6">Watering History</h2>
              <div className="space-y-4">
                {plant.waterLogs.map((log, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="p-3 rounded-lg bg-primary/20">
                      <Droplets className="h-5 w-5 text-sky-blue" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">Watered</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(log * 1000).toLocaleString()}
                      </div>
                    </div>
                    <Badge variant="outline">+1</Badge>
                  </div>
                ))}
                {plant.waterLogs.length === 0 && (
                  <div className="text-muted-foreground text-sm">No watering activity yet.</div>
                )}
              </div>
            </Card>
              </>
            )}
          </div>

          {/* Actions Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 card-gradient sticky top-24">
              <h2 className="text-2xl font-bold mb-6">Actions</h2>

              <div className="space-y-4">
                {/* Single Water */}
                <div className="p-4 rounded-lg border border-border bg-card">
                  <div className="flex items-start gap-3 mb-4">
                    <Droplets className="h-5 w-5 text-sky-blue mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Water Plant</h3>
                      <p className="text-sm text-muted-foreground">
                        Add +1 to growth value
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleWater}
                    disabled={
                      isWatering || isLevelingUp || !isOwner || isLoading || plant == null
                    }
                    className="w-full bg-sky-blue hover:bg-sky-blue/90 text-white"
                  >
                    {isWatering ? "Watering..." : "Water (+1)"}
                  </Button>
                  {!isOwner && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Connect as the owner to water this plant.
                    </p>
                  )}
                </div>

                <Separator />

                {/* Batch Water */}
                <div className="p-4 rounded-lg border border-border bg-card">
                  <div className="flex items-start gap-3 mb-4">
                    <Droplets className="h-5 w-5 text-primary mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Water 10 Times</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        Batch watering for efficiency
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {prices ? `${formatEther(prices.waterTenPrice)} ETH` : "Loading..."}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    onClick={handleWaterTen}
                    disabled={
                      isWatering ||
                      isLevelingUp ||
                      !isOwner ||
                      !prices ||
                      isLoading ||
                      plant == null
                    }
                    className="w-full growth-gradient text-white hover:opacity-90"
                  >
                    Water 10x (+10)
                  </Button>
                </div>

                <Separator />

                {/* Level Up */}
                <div className="p-4 rounded-lg border border-border bg-card">
                  <div className="flex items-start gap-3 mb-4">
                    <Zap className="h-5 w-5 text-secondary mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">Quick Level Up</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        Instant +10 growth boost
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {prices ? `${formatEther(prices.levelUpPrice)} ETH` : "Loading..."}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    onClick={handleLevelUp}
                    disabled={
                      isWatering ||
                      isLevelingUp ||
                      !isOwner ||
                      !prices ||
                      isLoading ||
                      plant == null
                    }
                    variant="secondary"
                    className="w-full"
                  >
                    Level Up (+10)
                  </Button>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground text-center">
                  All growth values are encrypted with FHE and stored securely on-chain
                </p>
                <p className="text-xs text-center text-muted-foreground mt-2">
                  {isOwner
                    ? "Actions available because you own this plant."
                    : "Only the owner can perform watering actions."}
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlantDetail;
