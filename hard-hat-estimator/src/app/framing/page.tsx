import Calculator from "@/components/Calculator";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("framing/", "Framing Calculator: Studs, Plates & Headers | Hard Hat Estimator", "How many studs for a wall? Get studs, plates and boards for wall framing at 16 or 24 inch on center, with a cost total.");

export default function Page() {
  return <Calculator id="framing" />;
}
