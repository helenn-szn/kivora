import { PICS, type PicName } from "@/lib/pics.ts";

export type { PicName };
/** One of our own small drawings. Safe: they're picked by name, never written by anyone else. */
export const Pic = ({ name }: { name: PicName }) => <svg className="pc" viewBox="0 0 48 48" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PICS[name] ?? "" }} />;
