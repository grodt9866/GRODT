import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("leads/", "Open Construction Jobs: Plans Filed, No Contractor Yet | Hard Hat Estimator", "Building permit applications filed with no permit issued yet in New York, Los Angeles, San Francisco, Seattle and Montgomery County, MD, plus newly permitted jobs in Chicago and Austin, by trade and area. Updated daily from city records.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
