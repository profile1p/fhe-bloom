import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sprout, Droplets, TrendingUp, Eye, RefreshCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/use-wallet";
import { useQuery } from "@tanstack/react-query";
import { fetchOwnedPlants, getRarityByLevel } from "@/lib/plants";
import { Button } from "@/components/ui/button";

const Plants = () => {
  const { account, connectWallet, isConnecting } = useWallet();
  const {
    data: plants = [],
    isLoading,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["plants", account],
    queryFn: () => fetchOwnedPlants(account!),
    enabled: Boolean(account),
    staleTime: 30_000,
  });

  const totalWaters = plants.reduce((sum, plant) => sum + plant.waterLogs.length, 0);
  const averageGrowth =
    plants.length > 0
      ? Math.round(
          plants.reduce((sum, plant) => sum + (plant.growth ?? 0), 0) / plants.length
        )
      : 0;
  const highestRarity = plants.reduce((max, plant) => Math.max(max, plant.rarity), 0);
  const topRarityTier = highestRarity ? getRarityByLevel(highestRarity) : null;

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 animate-fade-in-up">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2">
                My <span className="gradient-text">Plants</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Manage and nurture your digital garden
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => refetch()}
                disabled={!account || isFetching}
                className="flex items-center gap-2"
              >
                <RefreshCcw className="h-4 w-4" />
                Refresh
              </Button>
              <Button asChild className="growth-gradient text-white hover:opacity-90 transition-opacity">
                <Link to="/mint">
                  <Sprout className="mr-2 h-5 w-5" />
                  Mint New Plant
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4 card-gradient border-border/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Sprout className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{plants.length}</div>
                  <div className="text-xs text-muted-foreground">Total Plants</div>
                </div>
              </div>
            </Card>
            <Card className="p-4 card-gradient border-border/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-sky-blue/10">
                  <Droplets className="h-5 w-5 text-sky-blue" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{totalWaters}</div>
                  <div className="text-xs text-muted-foreground">Times Watered</div>
                </div>
              </div>
            </Card>
            <Card className="p-4 card-gradient border-border/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-secondary/10">
                  <TrendingUp className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{averageGrowth}</div>
                  <div className="text-xs text-muted-foreground">Avg Growth</div>
                </div>
              </div>
            </Card>
            <Card className="p-4 card-gradient border-border/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Badge
                    className={
                      topRarityTier ? topRarityTier.colorClass : "bg-muted text-muted-foreground"
                    }
                  >
                    {topRarityTier ? topRarityTier.name : "N/A"}
                  </Badge>
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {topRarityTier ? highestRarity : "-"}
                  </div>
                  <div className="text-xs text-muted-foreground">Highest Rarity</div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Content States */}
        {!account ? (
          <Card className="p-12 text-center card-gradient">
            <div className="max-w-md mx-auto space-y-4">
              <div className="p-6 rounded-full bg-muted w-fit mx-auto">
                <Sprout className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold">Connect Your Wallet</h3>
              <p className="text-muted-foreground">
                Please connect your wallet to view and manage your on-chain garden.
              </p>
              <Button
                className="growth-gradient text-white"
                onClick={() => connectWallet()}
                disabled={isConnecting}
              >
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </Button>
            </div>
          </Card>
        ) : isLoading ? (
          <Card className="p-12 text-center card-gradient">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-muted-foreground">Loading your plants...</p>
            </div>
          </Card>
        ) : plants.length === 0 ? (
          <Card className="p-12 text-center card-gradient">
            <div className="max-w-md mx-auto space-y-4">
              <div className="p-6 rounded-full bg-muted w-fit mx-auto">
                <Sprout className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold">No Plants Yet</h3>
              <p className="text-muted-foreground">
                Start your garden by minting your first plant!
              </p>
              <Button asChild className="growth-gradient text-white">
                <Link to="/mint">
                  <Sprout className="mr-2 h-5 w-5" />
                  Mint Your First Plant
                </Link>
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plants.map((plant, index) => {
              const rarity = getRarityByLevel(plant.rarity);
              const lastWateredTimestamp = plant.waterLogs.at(-1);
              const lastWatered = lastWateredTimestamp
                ? new Date(lastWateredTimestamp * 1000).toLocaleString()
                : "Never";
              const rawGrowthValue = plant.growth;
              const growthValue = rawGrowthValue ?? 0;

              return (
              <Card
                key={plant.tokenId}
                className="overflow-hidden hover-lift card-gradient group cursor-pointer"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Plant Image Area */}
                <div className="relative h-48 bg-gradient-to-br from-primary/5 to-sky-blue/5 flex items-center justify-center">
                  <Sprout className="h-24 w-24 text-primary/30 group-hover:text-primary/50 transition-colors animate-float" />
                  <Badge className={`absolute top-4 right-4 ${rarity.colorClass}`}>
                    {rarity.name}
                  </Badge>
                </div>

                {/* Plant Info */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">Plant #{plant.tokenId}</h3>
                    <Badge variant="outline" className="text-xs">
                      ID: {plant.tokenId}
                    </Badge>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Growth Value</span>
                      <span className="font-bold text-primary">
                        {rawGrowthValue == null ? "Decrypting..." : growthValue}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Watered</span>
                      <span className="font-medium">{lastWatered}</span>
                    </div>
                  </div>

                  {/* Growth Progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>Growth Progress</span>
                      <span>{growthValue}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full growth-gradient transition-all duration-500"
                        style={{ width: `${Math.min(growthValue, 100)}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    asChild
                    className="w-full"
                    variant="outline"
                  >
                    <Link to={`/plant/${plant.tokenId}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </Button>
                </div>
              </Card>
            );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Plants;
