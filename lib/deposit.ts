// Course deposits on Sui's practice network. The code that holds the coins is in move-deposit/.
import { bcs } from "@mysten/sui/bcs";
import { Transaction } from "@mysten/sui/transactions";
import { deriveObjectID, normalizeStructTag } from "@mysten/sui/utils";

/** Where the deposit code lives on Testnet. Empty until it's published, and then nobody is offered it. */
export const DEPOSITS = {
  package: process.env.NEXT_PUBLIC_DEPOSIT_PACKAGE ?? "",
  ledger: process.env.NEXT_PUBLIC_DEPOSIT_LEDGER ?? "",
  /** Lets Kivora's server give coins back, and do nothing else with them. */
  cap: process.env.NEXT_PUBLIC_DEPOSIT_CAP ?? "",
};
export const canHold = !!DEPOSITS.package;
/** Practice coins that stand in for the $20, in MIST. */
export const HOLD = 500_000_000n;
export const HOLD_SAID = "0.5 SUI";
/** Sui writes type names out in full, so both sides are before they're compared. */
export const isDeposit = (type: string) => canHold && normalizeStructTag(type) === normalizeStructTag(`${DEPOSITS.package}::deposit::Deposit<0x2::sui::SUI>`);

/** Where one player's deposit for one course is. `back` is the transaction that returned it, or "yes" when that isn't known. */
export type Held = { id: string; back?: string };
/** What the server knows about a deposit. `claim` is what the player signs, so the deposit can be found again. */
export type HeldNow = { state: "none" | "on" | "back"; id: string; claim: string; tx?: string };

const CLAIM = bcs.vector(bcs.u8());
const bytes = (hex: string) => Array.from({ length: hex.length / 2 }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16));
/** Every deposit's ID comes from its claim, so it can be worked out before the deposit exists. */
export const depositFor = (claim: string) => deriveObjectID(DEPOSITS.ledger, "vector<u8>", CLAIM.serialize(bytes(claim)).toBytes());

/** Puts the coins down. The player signs this. */
export function putDown(from: string, course: string, claim: string): Transaction {
  const tx = new Transaction();
  tx.setSender(from);
  const [coins] = tx.splitCoins(tx.gas, [HOLD]);
  tx.moveCall({ target: `${DEPOSITS.package}::deposit::put_down`, typeArguments: ["0x2::sui::SUI"], arguments: [tx.object(DEPOSITS.ledger), coins, tx.pure.string(course), tx.pure(CLAIM.serialize(bytes(claim)))] });
  return tx;
}

const LAYOUT = bcs.struct("Deposit", { id: bcs.Address, player: bcs.Address, course: bcs.string(), claim: CLAIM, coins: bcs.u64() });
export const readDeposit = (content: Uint8Array) => {
  const d = LAYOUT.parse(content);
  return { player: d.player, amount: BigInt(d.coins) };
};
