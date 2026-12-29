import Calculator from "@/components/Calculator";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("drywall/", "Drywall Calculator: Sheets, Mud, Tape & Screws | Hard Hat Estimator", "How many sheets of drywall do you need? Enter the room size and get sheets, joint compound, tape and screws, with a cost total and a pro quote.");

export default function Page() {
  return <Calculator id="drywall" />;
}
