import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("leads/", "Open Construction Jobs: Permits Filed, No Contractor Yet | Hard Hat Estimator", "Building permits filed with no permit issued yet in New York City, Los Angeles, San Francisco and Seattle, by trade and area, plus NYC buildings with unsafe facade reports. Updated daily from city records.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
