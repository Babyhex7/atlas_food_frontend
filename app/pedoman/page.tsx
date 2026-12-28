import type { Metadata } from "next";
import { PedomanPage } from "@/internal/components/landing/PedomanPage";

export const metadata: Metadata = {
  title: "Pedoman Penggunaan | Atlas Makananku",
  description:
    "Pedoman penggunaan Atlas Makananku untuk membantu estimasi porsi makanan melalui foto series, range, guide, dan pendekatan alat ukur rumah tangga (URT).",
};

export default function PedomanRoute() {
  return <PedomanPage />;
}
