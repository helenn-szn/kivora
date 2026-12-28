// Course certificates and contest winners' badges on Sui's practice network. A badge is a certificate with a place where the level goes. The code they come from is in move/.
import { bcs } from "@mysten/sui/bcs";

/** Where our package lives on Testnet. Filled in when it was published. */
export const PACKAGE = "0x7d3534a1f9db1110696cb556cc70efcad7aa9f10521ae9693cad87fba71a1090";
export const BOOK = "0x4f275edf24720b4bb6b2846188e48909c0cb0fc86839df2af230b7054a260341";
/** The object that lets Kivora, and only Kivora, issue. It sits at the issuer's address. */
export const CAP = "0x30ab78a1c6658e38f0baa7841828783e35a6f808afb3c0074e25738e43d4e836";
/** The list inside the book: claim to certificate. */
export const ISSUED = "0x04896514fad00fd5380b2a2b826adaed26dd32c13f7c45ff0a02462cb1a009cd";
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
/** Kivora's own wallet on Testnet. It issues the certificates and pays their fees. */
export const KIVO_WALLET = "0xb706efd81a0547522a3c07969f780a74960212891a51fc3dcf22d1ffe0121ff8";
