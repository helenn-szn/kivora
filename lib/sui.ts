"use client";
import { createDAppKit } from "@mysten/dapp-kit-react";
import { enokiWalletsInitializer, isGoogleWallet } from "@mysten/enoki";
import { SuiGrpcClient } from "@mysten/sui/grpc";
import { googleWorksOn } from "./home.ts";

// Signing in with Google makes a Sui wallet through zkLogin, and Enoki does the maths. Both of these are public: they name the app, and open nothing.
const ENOKI = "enoki_public_b4c559a468cf0fe9b5249cc3c7db8be5";
const GOOGLE = "241812490561-l6gg91c9tjr8l7a7u3iuc75fbfifl31q.apps.googleusercontent.com";
const google = typeof window !== "undefined" && googleWorksOn(location.origin);

// Testnet only for now. Mainnet joins this list when there's something of ours on it.
export const kit = createDAppKit({
  networks: ["testnet"],
  createClient: (network) => new SuiGrpcClient({ network, baseUrl: "https://fullnode.testnet.sui.io:443" }),
  slushWalletConfig: { appName: "Kivora" },
  walletInitializers: google ? [enokiWalletsInitializer({ apiKey: ENOKI, providers: { google: { clientId: GOOGLE, redirectUrl: `${location.origin}/google` } } })] : [],
});
declare module "@mysten/dapp-kit-react" {
  interface Register {
    dAppKit: typeof kit;
  }
}
export { isGoogleWallet };

/** Logging out also lets go of a Google wallet. It signs without asking, so the next person on this device mustn't find it open. */
export async function forgetGoogle() {
  for (let i = 0; i < 20; i++) {
    const { wallet, isConnected } = kit.stores.$connection.get();
    if (isConnected) return isGoogleWallet(wallet) ? kit.disconnectWallet() : undefined;
    await new Promise((r) => setTimeout(r, 100));
  }
}
export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
export { KIVO_WALLET } from "./certificate.ts";
