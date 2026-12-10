import Calculator from "@/components/Calculator";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("tile/", "Tile & Flooring Calculator: Tile, Thinset, Grout & Planks | Hard Hat Estimator", "How much tile do you need? Enter the room size and tile size to get square feet and boxes, thinset bags and grout, or laminate and vinyl plank flooring, with a cost total.");

export default function Page() {
  return <Calculator id="tile" />;
}
