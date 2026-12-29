import Calculator from "@/components/Calculator";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("concrete/", "Concrete Calculator: Bags or Ready-Mix Yards | Hard Hat Estimator", "Concrete for a slab, footing or post holes: cubic yards of ready-mix or the number of 60 lb and 80 lb bags, with a cost total.");

export default function Page() {
  return <Calculator id="concrete" />;
}
