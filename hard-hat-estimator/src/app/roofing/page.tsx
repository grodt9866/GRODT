import Calculator from "@/components/Calculator";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("roofing/", "Roofing Calculator: Squares, Bundles & Underlayment | Hard Hat Estimator", "Roof squares from the footprint and pitch: shingle bundles, underlayment, starter, ridge cap and drip edge, with a cost total.");

export default function Page() {
  return <Calculator id="roofing" />;
}
