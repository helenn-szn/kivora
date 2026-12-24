"use client";
import { createDAppKit } from "@mysten/dapp-kit-react";
import { SuiGrpcClient } from "@mysten/sui/grpc";

// Testnet only for now. Mainnet joins this list when there's something of ours on it.
export const kit = createDAppKit({
  networks: ["testnet"],
  createClient: (network) => new SuiGrpcClient({ network, baseUrl: "https://fullnode.testnet.sui.io:443" }),
  slushWalletConfig: { appName: "Kivora" },
});
declare module "@mysten/dapp-kit-react" {
  interface Register {
    dAppKit: typeof kit;
  }
}
export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
export { KIVO_WALLET } from "./certificate.ts";
