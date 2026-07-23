import { createFileRoute } from "@tanstack/react-router";
import BathQuoteLander from "@/components/BathQuoteLander";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bath Remodel Quote Check — See Your Real Price" },
      {
        name: "description",
        content:
          "See what a modern bath remodel actually costs in your area. Free, no-obligation quote in about 60 seconds.",
      },
      { property: "og:title", content: "Bath Remodel Quote Check — See Your Real Price" },
      {
        property: "og:description",
        content:
          "See what a modern bath remodel actually costs in your area. Free, no-obligation quote in about 60 seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BathQuoteLander,
});
