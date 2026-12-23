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
/** Kivo's own wallet on Testnet. It issues the certificates and pays their fees. */
export const KIVO_WALLET = "0xb706efd81a0547522a3c07969f780a74960212891a51fc3dcf22d1ffe0121ff8";
