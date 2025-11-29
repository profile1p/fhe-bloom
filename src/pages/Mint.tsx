import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sprout, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getPlantsContract } from "@/lib/contract";
import { useWallet } from "@/hooks/use-wallet";
import { RARITY_LEVELS } from "@/lib/plants";

const Mint = () => {
  const [selectedRarity, setSelectedRarity] = useState<number>(3);
  const [isMinting, setIsMinting] = useState(false);
  const { requireWalletConnection } = useWallet();

  const handleMint = async () => {
    setIsMinting(true);
    
    toast.loading("Preparing transaction...", { id: "mint" });
    try {
      const { provider } = await requireWalletConnection();
      const signer = await provider.getSigner();
      const contract = getPlantsContract(signer);

      const tx = await contract.mintPlant(selectedRarity);
      const receipt = await tx.wait();

      let mintedTokenId: number | null = null;
      for (const log of receipt?.logs ?? []) {
        try {
          const parsed = contract.interface.parseLog(log);
          if (parsed && parsed.name === "PlantMinted") {
            mintedTokenId = Number(parsed.args?.tokenId ?? null);
            break;
          }
        } catch (err) {
          console.warn("Failed to parse log", err);
        }
      }

      toast.success(
        mintedTokenId
          ? `Plant minted successfully! Token ID: #${mintedTokenId}`
          : "Plant minted successfully!",
        { id: "mint" }
      );
    } catch (error) {
      console.error(error);
      toast.error("Mint failed. Please try again.", { id: "mint" });
    } finally {
      setIsMinting(false);
    }
  };

  const rarities = RARITY_LEVELS;

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <Sparkles className="h-4 w-4" />
              Mint Your Plant
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Choose Your Plant's <span className="gradient-text">Rarity</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Select the rarity level for your plant. Higher rarities have better growth efficiency and unique appearances.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Rarity Selection */}
            <div className="lg:col-span-2 space-y-4">
              {rarities.map((rarity, index) => (
                <Card
                  key={rarity.level}
                  className={`p-6 cursor-pointer transition-all hover-lift ${
                    selectedRarity === rarity.level
                      ? "border-primary shadow-lg shadow-primary/20"
                      : "hover:border-primary/50"
                  }`}
                  onClick={() => setSelectedRarity(rarity.level)}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                    <div className={`p-3 rounded-xl ${rarity.colorClass}/20`}>
                      {rarity.level === 5 ? (
                          <Star className={`h-8 w-8 ${rarity.colorClass.replace("bg-", "text-")}`} />
                        ) : (
                          <Sprout className={`h-8 w-8 ${rarity.colorClass.replace("bg-", "text-")}`} />
                        )}
                    </div>
                  </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{rarity.name}</h3>
                        <Badge className={rarity.colorClass}>
                          Level {rarity.level}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mb-3">{rarity.description}</p>
                      <div className="flex items-center gap-2 text-sm">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span className="font-medium">{rarity.efficiency}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <div
                        className={`w-6 h-6 rounded-full border-2 transition-all ${
                          selectedRarity === rarity.level
                            ? "border-primary bg-primary"
                            : "border-muted-foreground/30"
                        }`}
                      >
                        {selectedRarity === rarity.level && (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Summary Card */}
            <div className="lg:col-span-1">
              <Card className="p-8 sticky top-24 card-gradient border-primary/20">
                <h3 className="text-2xl font-bold mb-6">Mint Summary</h3>
                
                <div className="space-y-6 mb-8">
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Selected Rarity</div>
                  <div className="flex items-center gap-2">
                      <Badge className={rarities[selectedRarity - 1].colorClass}>
                        {rarities[selectedRarity - 1].name}
                      </Badge>
                      <span className="text-sm">Level {selectedRarity}</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Growth Speed</div>
                    <div className="font-semibold">{rarities[selectedRarity - 1].efficiency}</div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="text-sm text-muted-foreground mb-2">Network</div>
                    <div className="font-semibold">Sepolia + FHEVM</div>
                  </div>

                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Mint Price</div>
                    <div className="font-semibold text-2xl">FREE</div>
                  </div>
                </div>

                <Button
                  onClick={handleMint}
                  disabled={isMinting}
                  className="w-full growth-gradient text-white hover:opacity-90 transition-opacity"
                  size="lg"
                >
                  {isMinting ? (
                    <>
                      <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Minting...
                    </>
                  ) : (
                    <>
                      <Sprout className="mr-2 h-5 w-5" />
                      Mint Plant
                    </>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  By minting, you agree to the terms and conditions of FHE Garden
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Mint;
