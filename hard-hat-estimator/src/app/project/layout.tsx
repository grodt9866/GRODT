import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("project/", "Project | Hard Hat Estimator", "Drawings, RFIs, submittals, daily logs, punch list and team for one job, stored on this device.", { noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
