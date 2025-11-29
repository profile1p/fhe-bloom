import { Link, useLocation } from "react-router-dom";
import { Sprout, Menu, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/hooks/use-wallet";
import { toast } from "sonner";

export const Navbar = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { account, connectWallet, isConnecting, isCorrectNetwork, error } = useWallet();
  
  const navItems = [
    { path: "/", label: "Home" },
    { path: "/mint", label: "Mint Plant" },
    { path: "/plants", label: "My Plants" },
  ];

  useEffect(() => {
    if (error) {
      toast.error(error, { id: "wallet-error" });
    }
  }, [error]);

  const displayAccount =
    account && account.length > 8 ? `${account.slice(0, 6)}...${account.slice(-4)}` : account;

  return (
    <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Sprout className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold gradient-text">FHE Garden</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary relative py-2",
                  location.pathname === item.path
                    ? "text-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-col items-end gap-1">
              <Button
                className="growth-gradient text-white hover:opacity-90 transition-opacity min-w-[160px]"
                onClick={() => connectWallet()}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sprout className="mr-2 h-4 w-4" />
                )}
                {displayAccount ?? "Connect Wallet"}
              </Button>
              {account && !isCorrectNetwork && (
                <span className="text-xs text-destructive">Switch to Sepolia</span>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-foreground hover:bg-muted rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary px-2 py-1",
                    location.pathname === item.path
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
              >
                {item.label}
              </Link>
            ))}
              <Button
                className="growth-gradient text-white w-full"
                onClick={() => {
                  connectWallet();
                  setMobileMenuOpen(false);
                }}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sprout className="mr-2 h-4 w-4" />
                )}
                {displayAccount ?? "Connect Wallet"}
              </Button>
              {account && !isCorrectNetwork && (
                <span className="text-xs text-destructive text-center">
                  Switch wallet to Sepolia
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
