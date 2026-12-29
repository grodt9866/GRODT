import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("estimator/", "Construction Estimator: Price, Materials & Timeline | Hard Hat Estimator", "Answer a few questions about the job, add photos and pick materials. Get a suggested price, a material list and a day-by-day timeline.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
