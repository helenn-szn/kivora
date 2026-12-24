import { notFound } from "next/navigation";
import { Publish } from "@/components/Publish.tsx";

export const metadata = { title: "Publish the deposit", robots: "noindex" };
/** Only on test copies. Visitors to the live site have no use for it. */
export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <Publish />;
}
