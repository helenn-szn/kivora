// Moving SUI out of someone's own wallet. Amounts are whole MIST, so nothing is lost to rounding.
import { Transaction } from "@mysten/sui/transactions";
import { isValidSuiAddress } from "@mysten/sui/utils";

/** Kept back to pay the network fee, which usually costs far less. */
export const FEE_ROOM = 10_000_000n; // 0.01 SUI
export const mostOut = (balance: bigint) => (balance > FEE_ROOM ? balance - FEE_ROOM : 0n);
/** An amount as people type it, or null when it isn't one. */
export function toMist(text: string): bigint | null {
  const m = /^(\d{0,10})(?:[.,](\d{0,9}))?$/.exec(text.trim());
  if (!m || !(m[1] || m[2])) return null;
  return BigInt(m[1] || 0) * 1_000_000_000n + BigInt((m[2] ?? "").padEnd(9, "0"));
}
/** The exact amount, without extra zeros. */
export const fromMist = (mist: bigint) => `${mist / 1_000_000_000n}.${String(mist % 1_000_000_000n).padStart(9, "0")}`.replace(/\.?0+$/, "");
/** What's wrong with sending this, or "" when it's fine. */
export function cantSend(to: string, amount: bigint | null, me: string, balance: bigint): string {
  const a = to.trim().toLowerCase();
  if (/\.sui$|^@/.test(a)) return "Names don't work here yet. Paste the full address, starting with 0x.";
  if (!isValidSuiAddress(a)) return "That isn't a full Sui address. It starts with 0x and has 64 letters and numbers after it.";
  if (a === me.toLowerCase()) return "That's this wallet's own address. Paste the one you're sending to.";
  if (!amount) return "Type how much SUI to send.";
  if (amount > mostOut(balance)) return mostOut(balance) ? `The most you can send is ${fromMist(mostOut(balance))} SUI. A little stays for the network fee.` : "There isn't enough SUI here to send any and pay the network fee.";
  return "";
}
export function sending(me: string, to: string, amount: bigint): Transaction {
  const tx = new Transaction();
  tx.setSender(me);
  tx.transferObjects([tx.splitCoins(tx.gas, [amount])[0]], to.trim().toLowerCase());
  return tx;
}
