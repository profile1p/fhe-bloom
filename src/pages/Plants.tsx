import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sprout, Droplets, TrendingUp, Eye } from "lucide-react";
import { Link } from "react-router-dom";

// Mock data for demonstration
const mockPlants = [
  {
    tokenId: 123,
    rarity: 5,
    rarityName: "Legendary",
    color: "bg-yellow-500",
    growth: 42,
    lastWatered: "2 hours ago",
  },
  {
    tokenId: 124,
    rarity: 3,
    rarityName: "Rare",
    color: "bg-blue-500",
    growth: 28,
    lastWatered: "5 hours ago",
  },
  {
    tokenId: 125,
    rarity: 4,
    rarityName: "Epic",
    color: "bg-purple-500",
    growth: 35,
    lastWatered: "1 hour ago",
  },
  {
    tokenId: 126,
    rarity: 2,
    rarityName: "Uncommon",
    color: "bg-green-500",
    growth: 15,
    lastWatered: "8 hours ago",
  },
  {
    tokenId: 127,
    rarity: 3,
    rarityName: "Rare",
    color: "bg-blue-500",
    growth: 22,
    lastWatered: "3 hours ago",
  },
  {
    tokenId: 128,
    rarity: 1,
    rarityName: "Common",
    color: "bg-gray-500",
    growth: 8,
    lastWatered: "12 hours ago",
  },
];

const Plants = () => {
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
            <Button asChild className="growth-gradient text-white hover:opacity-90 transition-opacity">
              <Link to="/mint">
                <Sprout className="mr-2 h-5 w-5" />
                Mint New Plant
              </Link>
            </Button>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4 card-gradient border-border/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Sprout className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{mockPlants.length}</div>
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
                  <div className="text-2xl font-bold">247</div>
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
                  <div className="text-2xl font-bold">28</div>
                  <div className="text-xs text-muted-foreground">Avg Growth</div>
                </div>
              </div>
            </Card>
            <Card className="p-4 card-gradient border-border/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Badge className="bg-yellow-500">Legendary</Badge>
                </div>
                <div>
                  <div className="text-2xl font-bold">1</div>
                  <div className="text-xs text-muted-foreground">Highest Rarity</div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Plants Grid */}
        {mockPlants.length === 0 ? (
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
            {mockPlants.map((plant, index) => (
              <Card
                key={plant.tokenId}
                className="overflow-hidden hover-lift card-gradient group cursor-pointer"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Plant Image Area */}
                <div className="relative h-48 bg-gradient-to-br from-primary/5 to-sky-blue/5 flex items-center justify-center">
                  <Sprout className="h-24 w-24 text-primary/30 group-hover:text-primary/50 transition-colors animate-float" />
                  <Badge className={`absolute top-4 right-4 ${plant.color}`}>
                    {plant.rarityName}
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
                      <span className="font-bold text-primary">{plant.growth}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Watered</span>
                      <span className="font-medium">{plant.lastWatered}</span>
                    </div>
                  </div>

                  {/* Growth Progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>Growth Progress</span>
                      <span>{plant.growth}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full growth-gradient transition-all duration-500"
                        style={{ width: `${plant.growth}%` }}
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Plants;
