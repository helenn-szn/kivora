import { OG_SIZE, ogImage } from "@/components/og.tsx";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Kivora: learn Sui, get roasted, beat your friends";

export default function Image() {
  return ogImage("Think you know Sui?", "Five questions. One rude pufferfish.");
}
