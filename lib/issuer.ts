// Kivora's own Sui address, which issues certificates and pays the fee for them. Only the server uses this.
// Its key is worked out from a secret the server already has, so it's never written down or sent anywhere.
import { hkdfSync } from "node:crypto";
import { SuiGrpcClient } from "@mysten/sui/grpc";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";

export const chain = new SuiGrpcClient({ network: "testnet", baseUrl: "https://fullnode.testnet.sui.io:443" });

export function issuer(): Ed25519Keypair {
  const secret = process.env.CHALLENGE_SECRET;
  if (!secret) throw new Error("CHALLENGE_SECRET is not set");
  return Ed25519Keypair.fromSecretKey(new Uint8Array(hkdfSync("sha256", secret, "kivora", "sui-issuer-v1", 32)));
}
