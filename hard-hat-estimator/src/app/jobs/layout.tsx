import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("jobs/", "My Jobs | Hard Hat Estimator", "Your saved jobs, bids and business profile, stored on this device.", { noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
