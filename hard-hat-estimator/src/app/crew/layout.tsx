import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("crew/", "Crew Timecards & Pay | Hard Hat Estimator", "Your crew's and subs' timecards, daily logs, pay and labor cost, stored on this device.", { noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
