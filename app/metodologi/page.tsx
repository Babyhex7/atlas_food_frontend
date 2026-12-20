import type { Metadata } from "next";
import { MetodologiPage } from "@/internal/components/landing/MetodologiPage";

export const metadata: Metadata = {
  title: "Metodologi | Atlas Makananku",
  description:
    "Pedoman penggunaan Atlas Makananku untuk estimasi ukuran porsi makanan berbasis referensi visual.",
};

export default function MetodologiRoute() {
  return <MetodologiPage />;
}
