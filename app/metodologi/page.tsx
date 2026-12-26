import type { Metadata } from "next";
import { MetodologiPage } from "@/internal/components/landing/MetodologiPage";

export const metadata: Metadata = {
  title: "Metodologi | Atlas Makananku",
  description:
    "Metodologi pengembangan Atlas Makananku: penyusunan daftar hidangan, penetapan alat makan dan fiducial marker, pemotretan terstandar, dan validasi konten oleh pakar.",
};

export default function MetodologiRoute() {
  return <MetodologiPage />;
}
