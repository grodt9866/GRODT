import Calculator from "@/components/Calculator";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("paint/", "Paint Calculator: Gallons of Paint & Primer | Hard Hat Estimator", "How much paint do you need? Get gallons of wall and ceiling paint plus primer for any room, with a cost total.");

export default function Page() {
  return <Calculator id="paint" />;
}
