import type { NextConfig } from "next";

const config: NextConfig = {
  // Lofi's pictures are used on every page, so browsers keep them for a day instead of asking again each time.
  headers: async () => [{ source: "/teacher/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }, { source: "/voice/:file*.mp3", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] }],
};
export default config;
