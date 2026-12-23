// Course certificates on Sui's practice network. The code they come from is in move/.
import { bcs } from "@mysten/sui/bcs";

/** Where our package lives on Testnet. Filled in when it was published. */
export const PACKAGE = "0x7d3534a1f9db1110696cb556cc70efcad7aa9f10521ae9693cad87fba71a1090";
export const BOOK = "0x4f275edf24720b4bb6b2846188e48909c0cb0fc86839df2af230b7054a260341";
/** The list inside the book: claim to certificate. */
export const ISSUED = "0xISSUED";
export const TYPE = `${PACKAGE}::certificate::Certificate`;

export type Certificate = { id: string; number: string; course: string; player: string; level: string; finished: number };
const LAYOUT = bcs.struct("Certificate", { id: bcs.Address, number: bcs.u64(), course: bcs.string(), player: bcs.string(), level: bcs.string(), finished_ms: bcs.u64() });
export const readCertificate = (content: Uint8Array): Certificate => {
  const { finished_ms, ...c } = LAYOUT.parse(content);
  return { ...c, finished: Number(finished_ms) };
};

export const isAddress = (a: unknown): a is string => typeof a === "string" && /^0x[0-9a-f]{64}$/.test(a);
export const onSui = (id: string) => `https://suiscan.xyz/testnet/object/${id}`;
export const dayOn = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
