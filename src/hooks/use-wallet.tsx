import { BrowserProvider } from "ethers";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { FHE_CHAIN_ID } from "@/lib/config";

declare global {
  interface Window {
    ethereum?: {
      request?: (args: { method: string }) => Promise<any>;
      on?: (event: string, callback: (...args: any[]) => void) => void;
      removeListener?: (event: string, callback: (...args: any[]) => void) => void;
      selectedAddress?: string;
    };
  }
}

type WalletConnection = {
  account: string;
  provider: BrowserProvider;
};

type WalletContextValue = {
  account: string | null;
  chainId: number | null;
  provider: BrowserProvider | null;
  isConnecting: boolean;
  error: string | null;
  isCorrectNetwork: boolean;
  connectWallet: () => Promise<WalletConnection>;
  disconnectWallet: () => void;
  requireWalletConnection: () => Promise<WalletConnection>;
};

const WalletContext = createContext<WalletContextValue | null>(null);

function useWalletInternal(): WalletContextValue {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setProvider(null);
    setError(null);
  }, []);

  const connectWallet = useCallback(async (): Promise<WalletConnection> => {
    if (typeof window === "undefined" || !window.ethereum) {
      const message = "MetaMask / EIP-1193 provider not found";
      setError(message);
      throw new Error(message);
    }

    setIsConnecting(true);
    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      await browserProvider.send("eth_requestAccounts", []);
      const signer = await browserProvider.getSigner();
      const address = await signer.getAddress();
      const network = await browserProvider.getNetwork();

      setProvider(browserProvider);
      setAccount(address);
      setChainId(Number(network.chainId));
      setError(null);

      return { account: address, provider: browserProvider };
    } catch (err) {
      const message = (err as Error).message ?? "Failed to connect wallet";
      setError(message);
      resetState();
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, [resetState]);

  const disconnectWallet = useCallback(() => {
    resetState();
  }, [resetState]);

  const requireWalletConnection = useCallback(async () => {
    if (account && provider) {
      return { account, provider };
    }
    return connectWallet();
  }, [account, provider, connectWallet]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) {
      return;
    }

    const ethereum = window.ethereum;

    const handleAccountsChanged = (accounts: string[]) => {
      if (!accounts.length) {
        resetState();
        return;
      }
      setAccount(accounts[0]);
    };

    const handleChainChanged = (hexChainId: string) => {
      try {
        setChainId(Number(BigInt(hexChainId)));
      } catch {
        setChainId(null);
      }
    };

    ethereum.request?.({ method: "eth_accounts" }).then(async (accounts: string[]) => {
      if (accounts?.length) {
        setAccount(accounts[0]);
        const browserProvider = new BrowserProvider(ethereum);
        setProvider(browserProvider);
        const network = await browserProvider.getNetwork();
        setChainId(Number(network.chainId));
      }
    });

    ethereum.on?.("accountsChanged", handleAccountsChanged);
    ethereum.on?.("chainChanged", handleChainChanged);

    return () => {
      ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      ethereum.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [resetState]);

  const isCorrectNetwork = useMemo(
    () => (chainId ? chainId === FHE_CHAIN_ID : true),
    [chainId]
  );

  return {
    account,
    chainId,
    provider,
    isConnecting,
    error,
    isCorrectNetwork,
    connectWallet,
    disconnectWallet,
    requireWalletConnection,
  };
}

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const value = useWalletInternal();
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
