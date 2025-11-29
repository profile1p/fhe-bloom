import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sprout, Shield, Zap, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/use-wallet";

const Index = () => {
  const { connectWallet, isConnecting, account } = useWallet();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-garden-green/5 via-background to-sky-blue/5" />
        <div className="container mx-auto px-4 py-20 relative">
          <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Shield className="h-4 w-4" />
              Powered by FHE Encryption
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Grow Your Digital Garden
              <span className="block gradient-text mt-2">On-Chain</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              FHE Garden is an on-chain plant growing game where your plant's growth is protected by Fully Homomorphic Encryption. Mint, water, and watch your plants thrive on the blockchain.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {account ? (
                <Button
                  size="lg"
                  className="growth-gradient text-white px-8 hover:opacity-90 transition-opacity hover-lift"
                  asChild
                >
                  <Link to="/plants">
                    <Shield className="mr-2 h-5 w-5" />
                    View My Plants
                  </Link>
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="growth-gradient text-white px-8 hover:opacity-90 transition-opacity hover-lift"
                  onClick={() => connectWallet()}
                  disabled={isConnecting}
                >
                  {isConnecting ? "Connecting..." : "Connect Wallet to Start"}
                </Button>
              )}
              <Button size="lg" variant="outline" asChild className="hover-lift">
                <Link to="/mint">
                  <Sprout className="mr-2 h-5 w-5" />
                  Mint Your First Plant
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
              <Card className="p-6 hover-lift card-gradient border-border/50">
                <div className="text-4xl font-bold gradient-text mb-2">1,234</div>
                <div className="text-sm text-muted-foreground">Plants Minted</div>
              </Card>
              <Card className="p-6 hover-lift card-gradient border-border/50">
                <div className="text-4xl font-bold gradient-text mb-2">5,678</div>
                <div className="text-sm text-muted-foreground">Times Watered</div>
              </Card>
              <Card className="p-6 hover-lift card-gradient border-border/50">
                <div className="text-4xl font-bold gradient-text mb-2">892</div>
                <div className="text-sm text-muted-foreground">Active Gardeners</div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">How It Works</h2>
              <p className="text-lg text-muted-foreground">
                Three simple steps to start your on-chain gardening journey
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="p-8 hover-lift card-gradient border-border/50">
                <div className="mb-6 p-4 rounded-2xl bg-primary/10 w-fit">
                  <Sprout className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">1. Mint Your Plant</h3>
                <p className="text-muted-foreground">
                  Choose from 5 different rarity levels. Each rarity affects your plant's appearance and growth potential.
                </p>
              </Card>

              <Card className="p-8 hover-lift card-gradient border-border/50">
                <div className="mb-6 p-4 rounded-2xl bg-sky-blue/10 w-fit">
                  <Zap className="h-8 w-8 text-sky-blue" />
                </div>
                <h3 className="text-2xl font-bold mb-3">2. Water & Nurture</h3>
                <p className="text-muted-foreground">
                  Water your plant to increase its growth value. Use batch watering or instant level-ups for faster growth.
                </p>
              </Card>

              <Card className="p-8 hover-lift card-gradient border-border/50">
                <div className="mb-6 p-4 rounded-2xl bg-secondary/10 w-fit">
                  <Shield className="h-8 w-8 text-secondary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">3. Watch It Grow</h3>
                <p className="text-muted-foreground">
                  Your plant's growth value is encrypted with FHE, ensuring privacy while remaining verifiable on-chain.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FHE Info Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="p-12 card-gradient border-primary/20 hover-glow">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0">
                  <div className="p-6 rounded-3xl bg-primary/10">
                    <Leaf className="h-16 w-16 text-primary animate-float" />
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-3xl font-bold mb-4">Protected by FHE Technology</h2>
                  <p className="text-muted-foreground mb-6">
                    Fully Homomorphic Encryption keeps your plant's growth data private while allowing on-chain interactions. 
                    Experience true privacy in a transparent blockchain environment.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button variant="outline" className="hover-lift">
                      Learn About FHE
                    </Button>
                    <Button variant="outline" className="hover-lift">
                      View on Sepolia
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-sky-blue/5">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-4xl font-bold">Ready to Start Growing?</h2>
            <p className="text-lg text-muted-foreground">
              Connect your wallet to the Sepolia + FHEVM network and mint your first plant today.
            </p>
            {account ? (
              <Button
                size="lg"
                className="growth-gradient text-white px-8 hover:opacity-90 transition-opacity hover-lift"
                asChild
              >
                <Link to="/plants">Open My Garden</Link>
              </Button>
            ) : (
              <Button
                size="lg"
                className="growth-gradient text-white px-8 hover:opacity-90 transition-opacity hover-lift"
                onClick={() => connectWallet()}
                disabled={isConnecting}
              >
                {isConnecting ? "Connecting..." : "Connect Wallet Now"}
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
