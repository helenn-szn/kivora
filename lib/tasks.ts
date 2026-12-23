// Things to do for real, on Sui's practice network. Kivora checks each one on the network itself, not by asking.
import { COURSES, type Course } from "./courses.ts";
import type { Save } from "./save.ts";

export type TaskId = "send" | "store" | "seal";
export type Task = { id: TaskId; stage: number; icon: "bolt" | "wallet" | "lock"; title: string; about: string; learns: string };
export const TASKS: Task[] = [
  { id: "send", stage: 1, icon: "wallet", title: "Send your first SUI", about: "Sign a real transaction with your own wallet, then read its receipt.", learns: "You'll see the fee you really paid, and what it was for." },
  { id: "store", stage: 2, icon: "bolt", title: "Put a note on Walrus", about: "Write something, store it on Walrus, and read it back the way a stranger would.", learns: "You'll see for yourself that everything on Walrus is public." },
  { id: "seal", stage: 3, icon: "lock", title: "Lock a note with Seal", about: "Lock a secret to your wallet, look at it scrambled, then open it again.", learns: "You'll see what everyone else sees, and what only you can." },
];
export const TASK_XP = 40;
export const taskIn = (stage: number) => TASKS.find((t) => t.stage === stage);
export const tasksIn = (c: Course) => TASKS.filter((t) => c.stages.includes(t.stage));
export const courseFor = (t: Task) => COURSES.find((c) => c.stages.includes(t.stage))!;

/** Writes down that it's done, with the proof: a transaction or a file. The XP comes once. */
export const didTask = (s: Save, id: TaskId, proof: string): Save => ({ ...s, xp: s.xp + (s.did[id] ? 0 : TASK_XP), did: { ...s.did, [id]: proof } });

/** What a payment on Sui really did. Amounts are in MIST. */
export type Receipt = { digest: string; sent: number; fee: number; computation: number; storage: number; back: number };
type Paid = {
  digest: string;
  status: { success: boolean };
  balanceChanges: { coinType: string; address: string; amount: string }[];
  effects: { gasUsed: { computationCost: string; storageCost: string; storageRebate: string } };
  transaction: { sender?: string | null };
};
/** Reads a transaction from Sui, and only accepts it if this wallet really sent the money there. */
export function receiptFor(t: Paid, from: string, to: string): Receipt | null {
  const got = t.balanceChanges.find((b) => b.address === to && /^0x0*2::sui::SUI$/.test(b.coinType));
  if (!t.status.success || t.transaction.sender !== from || !got || BigInt(got.amount) <= 0n) return null;
  const { computationCost: c, storageCost: s, storageRebate: r } = t.effects.gasUsed;
  return { digest: t.digest, sent: Number(got.amount), computation: Number(c), storage: Number(s), back: Number(r), fee: Number(c) + Number(s) - Number(r) };
}
