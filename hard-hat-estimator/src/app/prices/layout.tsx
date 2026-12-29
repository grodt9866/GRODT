import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("prices/", "My Material Prices | Hard Hat Estimator", "Set your supplier's prices so every estimate shows your real cost.", { noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
