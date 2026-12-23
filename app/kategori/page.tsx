import type { Metadata } from "next";
import { KategoriPage } from "@/internal/components/landing/KategoriPage";

export const metadata: Metadata = {
  title: "Kategori Hidangan | Atlas Makananku",
  description:
    "Jelajahi kategori hidangan Atlas Makananku dan temukan referensi visual porsi makanan Indonesia.",
};

export default function KategoriRoute() {
  return <KategoriPage />;
}
