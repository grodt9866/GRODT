import Calculator from "@/components/Calculator";

export const metadata = {
  title: "Roofing Calculator: Squares, Bundles & Underlayment | Hard Hat Estimator",
  description: "Roof squares from the footprint and pitch: shingle bundles, underlayment, starter, ridge cap and drip edge, with a cost total.",
  alternates: { canonical: "roofing/" },
  openGraph: { title: "Roofing Calculator: Squares, Bundles & Underlayment", description: "Roof squares from the footprint and pitch: shingle bundles, underlayment, starter, ridge cap and drip edge, with a cost total.", url: "roofing/", images: [{ url: "og.png", width: 1200, height: 630 }] },
};

export default function Page() {
  return <Calculator id="roofing" />;
}
