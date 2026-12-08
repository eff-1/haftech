import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HafTech — Software Engineering Studio",
    short_name: "HafTech",
    description:
      "HafTech is a software development company in Nigeria (Lagos) engineering custom software, SaaS platforms, web applications, and APIs worldwide.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F8F6",
    theme_color: "#283949",
    icons: [
      {
        src: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

