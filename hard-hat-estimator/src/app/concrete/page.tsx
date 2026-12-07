import Calculator from "@/components/Calculator";

export const metadata = {
  title: "Concrete Calculator: Bags or Ready-Mix Yards | Hard Hat Estimator",
  description: "Concrete for a slab, footing or post holes: cubic yards of ready-mix or the number of 60 lb and 80 lb bags, with a cost total.",
  alternates: { canonical: "concrete/" },
  openGraph: { title: "Concrete Calculator: Bags or Ready-Mix Yards", description: "Concrete for a slab, footing or post holes: cubic yards of ready-mix or the number of 60 lb and 80 lb bags, with a cost total.", url: "concrete/", images: [{ url: "og.png", width: 1200, height: 630 }] },
};

export default function Page() {
  return <Calculator id="concrete" />;
}
