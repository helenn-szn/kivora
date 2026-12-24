// Publishes the deposit code. Used once, from the team's own wallet.
import { Transaction } from "@mysten/sui/transactions";
import code from "./deposit-code.json" with { type: "json" };

export function publishDeposit(from: string, what: { modules: string[]; dependencies: string[] } = code): Transaction {
  const tx = new Transaction();
  tx.setSender(from);
  tx.setGasBudget(1_150_000_000);
  const cap = tx.publish(what);
  // Gives up the right to ever change it, in the same transaction.
  tx.moveCall({ target: "0x2::package::make_immutable", arguments: [cap] });
  return tx;
}

/** Finds the three things the app needs to know in what publishing made. */
export function published(types: Record<string, string>, changed: { objectId: string; outputState: string }[]) {
  const of = (end: string) => Object.entries(types).find(([, t]) => t.endsWith(end))?.[0] ?? "";
  return { package: changed.find((c) => c.outputState === "PackageWrite")?.objectId ?? "", ledger: of("::deposit::Ledger"), cap: of("::deposit::ReleaseCap") };
}
