import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("plans/", "Plans | Hard Hat Estimator", "Keep each job's plan sheets in one place, measure them to scale and send the numbers to the calculators.", { noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
