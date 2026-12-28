import { certImage } from "@/components/certimage.tsx";
import { OG_SIZE, ogImage } from "@/components/og.tsx";
import { find } from "@/lib/issuer.ts";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A Kivora certificate or winner's badge";

/** The picture wallets and X show for a certificate. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const c = await find((await params).id).catch(() => null);
  return c ? certImage(c) : ogImage("Kivora certificate", "Learn Sui from a grumpy yeti");
}
