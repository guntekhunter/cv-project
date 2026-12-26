import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BuatCV.id - Buat CV & Cari Loker",
    short_name: "BuatCV.id",
    description:
      "Buat CV profesional dalam hitungan menit dan temukan lowongan kerja terbaru.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBFBFB",
    theme_color: "#10B981",
    orientation: "portrait",
    icons: [
      {
        src: "/logo.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
