import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EtherTickets Validator",
    short_name: "Validator",
    description: "Validador PWA para eventos con QR",
    start_url: "/validator",
    display: "standalone",
    background_color: "#fffaf2",
    theme_color: "#111827",
    icons: []
  };
}
